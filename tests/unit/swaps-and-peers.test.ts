import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatShortDate } from "../../lib/format/date.ts";
import { getDefaultBannerTheme, isValidBannerTheme } from "../../lib/profile/banners.ts";
import { inferSkillCategory } from "../../lib/skills/categories.ts";
import { normalizeCampusPeers } from "../../lib/skills/normalize-peers.ts";
import { filterAndRankPeers, mergeUniquePeers } from "../../lib/skills/peer-feed.ts";
import {
  computeSwapLimits,
  mapSwapRpcError,
  SWAP_LIMITS,
  validateSwapRequestInput,
} from "../../lib/validation/swaps.ts";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";

describe("swaps validation, limits, and peer normalization", () => {
  it("validates swap request input and cover letter length", () => {
    const valid = validateSwapRequestInput({
      recipientId: USER_B,
      offeredSkill: "English",
      requestedSkill: "Maths",
      coverLetter: "Hey! Free Tuesdays at the library.",
    });
    assert.equal(valid.success, true);

    const tooLong = validateSwapRequestInput({
      recipientId: USER_B,
      offeredSkill: "English",
      requestedSkill: "Maths",
      coverLetter: "a".repeat(SWAP_LIMITS.coverLetterMax + 1),
    });
    assert.equal(tooLong.success, false);
    if (!tooLong.success) {
      assert.ok(tooLong.fieldErrors.coverLetter);
    }

    const badUuid = validateSwapRequestInput({
      recipientId: "not-a-uuid",
      offeredSkill: "English",
      requestedSkill: "Maths",
      coverLetter: "",
    });
    assert.equal(badUuid.success, false);
  });

  it("maps RPC error codes cleanly without leaking internals", () => {
    assert.match(mapSwapRpcError("DAILY_LIMIT_REACHED: raw detail"), /daily limit of 5/i);
    assert.match(mapSwapRpcError("COOLDOWN_ACTIVE: raw"), /24 hours/i);
    assert.doesNotMatch(
      mapSwapRpcError("ERROR: relation secret_table does not exist"),
      /secret_table/i
    );
  });

  it("computes daily (24h), pending, and active swap limits accurately", () => {
    const nowIso = new Date().toISOString();
    const oldIso = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

    const limits = computeSwapLimits(
      [
        {
          id: "s1",
          requester_id: USER_A,
          recipient_id: USER_B,
          offered_skill: "English",
          requested_skill: "Maths",
          cover_letter: null,
          status: "pending",
          created_at: nowIso,
          responded_at: null,
          peer_id: USER_B,
          peer_name: "Student B",
          peer_campus: "RMDIOT",
          peer_department: "CS",
          peer_year: 2,
          peer_avatar_url: null,
          peer_has_id_card: true,
        },
        {
          id: "s2",
          requester_id: USER_A,
          recipient_id: USER_B,
          offered_skill: "English",
          requested_skill: "Physics",
          cover_letter: null,
          status: "accepted",
          created_at: oldIso,
          responded_at: nowIso,
          peer_id: USER_B,
          peer_name: "Student B",
          peer_campus: "RMDIOT",
          peer_department: "CS",
          peer_year: 2,
          peer_avatar_url: null,
          peer_has_id_card: true,
        },
      ],
      USER_A
    );

    assert.equal(limits.dailyUsed, 1);
    assert.equal(limits.dailyLimit, 5);
    assert.equal(limits.pendingUsed, 1);
    assert.equal(limits.activeUsed, 1);
  });

  it("deduplicates students by user_id and excludes self", () => {
    const result = normalizeCampusPeers(
      [
        {
          skill_id: "k1",
          user_id: USER_A,
          display_name: "Me",
          campus_name: "RMDIOT",
          department: "CS",
          year_of_study: 3,
          bio: null,
          has_id_card: true,
          skill_type: "teach",
          skill_name: "Python",
          category: "Coding",
          proficiency: "advanced",
        },
        {
          skill_id: "k2",
          user_id: USER_B,
          display_name: "Peer B",
          campus_name: "RMDIOT",
          department: "CS",
          year_of_study: 2,
          bio: null,
          has_id_card: true,
          skill_type: "teach",
          skill_name: "Calculus",
          category: "Maths",
          proficiency: "advanced",
        },
        {
          skill_id: "k3",
          user_id: USER_B,
          display_name: "Peer B",
          campus_name: "RMDIOT",
          department: "CS",
          year_of_study: 2,
          bio: null,
          has_id_card: true,
          skill_type: "teach",
          skill_name: "Linear Algebra",
          category: "Maths",
          proficiency: "intermediate",
        },
      ],
      USER_A
    );

    assert.equal(result.length, 1);
    const firstPeer = result[0];
    assert.ok(firstPeer);
    assert.equal(firstPeer.user_id, USER_B);
    assert.equal(firstPeer.skills.length, 2);
  });

  it("infers skill categories, validates banners, and formats dates deterministically", () => {
    assert.equal(inferSkillCategory("React & TypeScript"), "Coding");
    assert.equal(inferSkillCategory("Linear Algebra"), "Maths");
    assert.equal(inferSkillCategory("UI Design"), "Design");
    assert.equal(isValidBannerTheme(getDefaultBannerTheme(USER_A)), true);
    assert.equal(isValidBannerTheme("invalid"), false);
    assert.equal(formatShortDate("2026-12-07T18:00:00Z"), "Dec 7, 2026");
  });

  it("merges unique peers and ranks smart skill matches ahead of non-matches", () => {
    const peerA = {
      user_id: USER_A,
      display_name: "Aarav",
      campus_name: "MIT",
      department: "CS",
      year_of_study: 3,
      bio: null,
      has_id_card: true,
      skill_type: "teach" as const,
      skills: [
        {
          id: "s1",
          skill_name: "History",
          category: "Other" as const,
          proficiency: "advanced" as const,
        },
      ],
      latest_skill_at: "",
    };
    const peerB = {
      ...peerA,
      user_id: USER_B,
      display_name: "Meera",
      skills: [
        {
          id: "s2",
          skill_name: "Python",
          category: "Coding" as const,
          proficiency: "advanced" as const,
        },
      ],
    };

    const merged = mergeUniquePeers([peerA], [peerA, peerB]);
    assert.equal(merged.length, 2);

    const ranked = filterAndRankPeers(merged, "", new Set(["python"]));
    assert.equal(ranked[0]?.user_id, USER_B);

    const filtered = filterAndRankPeers(merged, "aarav", new Set(["python"]));
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.user_id, USER_A);
  });
});
