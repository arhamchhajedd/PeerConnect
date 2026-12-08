import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatShortDate } from "../../lib/format/date.ts";
import {
  clampAvatarZoom,
  clampCropOffset,
  computeDisplayedDimensions,
} from "../../lib/profile/avatar-crop.ts";
import { getRandomOtherBannerTheme } from "../../lib/profile/banners.ts";
import {
  getCampusName,
  getDisplayName,
  getInitialsFromName,
  getProfileInitials,
} from "../../lib/profile/identity.ts";
import {
  inferSkillCategory,
  isValidSkillCategory,
} from "../../lib/skills/categories.ts";
import {
  cleanMultiline,
  cleanSingleLine,
  getImageExtension,
  isValidUuid,
} from "../../lib/validation/common.ts";

describe("shared validation & identity utilities", () => {
  it("validates UUIDs and normalizes single-line and multi-line text", () => {
    assert.equal(isValidUuid("11111111-1111-4111-8111-111111111111"), true);
    assert.equal(isValidUuid("not-a-uuid"), false);
    assert.equal(cleanSingleLine("  Hello   World  "), "Hello World");
    assert.equal(cleanSingleLine(null), "");
    assert.equal(cleanMultiline("Line 1\r\nLine 2  "), "Line 1\nLine 2");
    assert.equal(cleanMultiline(undefined), "");
    assert.equal(getImageExtension("image/png"), "png");
    assert.equal(getImageExtension("image/jpeg"), "jpg");
    assert.equal(getImageExtension("image/webp"), "webp");
    assert.equal(getImageExtension("application/pdf"), null);
  });

  it("formats student display names, initials, and campus names safely", () => {
    assert.equal(
      getDisplayName({ full_name: "Aarav Sharma", first_name: "Aarav" }),
      "Aarav Sharma"
    );
    assert.equal(
      getDisplayName({ first_name: "Meera", last_name: "Patel" }),
      "Meera Patel"
    );
    assert.equal(getDisplayName(null), "Student");
    assert.equal(getInitialsFromName("Aarav Sharma"), "AS");
    assert.equal(getInitialsFromName("Aarav"), "AA");
    assert.equal(getInitialsFromName("   "), "PC");
    assert.equal(
      getProfileInitials({ first_name: "Meera", last_name: "Patel" }),
      "MP"
    );
    assert.equal(getProfileInitials(null, "Riya"), "RI");
    assert.equal(getCampusName("MIT"), "MIT");
    assert.equal(getCampusName(null), "Your Campus");
  });

  it("handles skill category checks, banner cycling, and invalid dates", () => {
    assert.equal(isValidSkillCategory("Coding"), true);
    assert.equal(isValidSkillCategory("Unknown"), false);
    assert.equal(inferSkillCategory("Public Speaking"), "Communication");
    assert.equal(inferSkillCategory("Quantum Physics"), "Science");
    assert.equal(inferSkillCategory("Financial Accounting"), "Business");
    assert.equal(inferSkillCategory("Conversational Spanish"), "Languages");
    assert.equal(inferSkillCategory("Origami"), "Other");
    assert.notEqual(getRandomOtherBannerTheme("sky"), "sky");
    assert.equal(formatShortDate("invalid-date"), "");
  });

  it("computes avatar crop dimensions, zoom bounds, and pan clamping accurately", () => {
    assert.deepEqual(computeDisplayedDimensions(null, 1), {
      width: 240,
      height: 240,
    });
    assert.deepEqual(
      computeDisplayedDimensions({ width: 480, height: 240 }, 1),
      { width: 480, height: 240 }
    );
    assert.equal(clampAvatarZoom(0.2), 1);
    assert.equal(clampAvatarZoom(5), 3);
    assert.equal(clampAvatarZoom(1.556), 1.56);
    assert.deepEqual(
      clampCropOffset({ x: 500, y: -500 }, { width: 480, height: 240 }, 1),
      { x: 120, y: 0 }
    );
  });
});
