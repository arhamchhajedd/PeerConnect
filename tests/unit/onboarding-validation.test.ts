import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  MAX_ID_CARD_BYTES,
  validateCollegeDetails,
  validateIdCardFile,
  validatePersonalDetails,
  validateSkillInput,
} from "../../lib/validation/onboarding.ts";

describe("onboarding validation", () => {
  it("validates personal details including gender, DOB, and structured address", () => {
    const valid = validatePersonalDetails({
      firstName: "Aarav",
      lastName: "Sharma",
      gender: "male",
      dateOfBirth: "2004-05-12",
      phone: "+91 98765 43210",
      streetAddress: "Hostel B, Room 204",
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411001",
    });

    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(
        valid.data.formattedAddress,
        "Hostel B, Room 204, Pune, Maharashtra 411001"
      );
    }
  });

  it("rejects underage DOB and missing gender", () => {
    const res = validatePersonalDetails({
      firstName: "Young",
      lastName: "User",
      gender: "invalid",
      dateOfBirth: "2024-01-01",
      phone: "123",
      streetAddress: "A",
      city: "P",
      state: "",
      postalCode: "1",
    });

    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.fieldErrors.gender);
      assert.ok(res.fieldErrors.dateOfBirth);
      assert.ok(res.fieldErrors.phone);
      assert.ok(res.fieldErrors.streetAddress);
      assert.ok(res.fieldErrors.city);
      assert.ok(res.fieldErrors.state);
      assert.ok(res.fieldErrors.postalCode);
    }
  });

  it("validates college details and year bounds", () => {
    const ok = validateCollegeDetails({
      campusName: "RMDIOT",
      department: "Computer Science",
      yearOfStudy: "3",
      studentId: "CS2024",
      bio: "Happy to trade Python for Calculus.",
    });
    assert.equal(ok.success, true);

    const badYear = validateCollegeDetails({
      campusName: "RMDIOT",
      department: "CS",
      yearOfStudy: "9",
      studentId: "",
      bio: "",
    });
    assert.equal(badYear.success, false);
    if (!badYear.success) {
      assert.ok(badYear.fieldErrors.yearOfStudy);
    }
  });

  it("enforces ID card MIME type and 5MB file size limit", () => {
    const missing = validateIdCardFile(null, false);
    assert.equal(missing.valid, false);

    const existingOk = validateIdCardFile(null, true);
    assert.equal(existingOk.valid, true);

    const pdfFile = new File(["%PDF"], "id.pdf", { type: "application/pdf" });
    const badMime = validateIdCardFile(pdfFile, false);
    assert.equal(badMime.valid, false);

    const hugeFile = new File([new Uint8Array(MAX_ID_CARD_BYTES + 1)], "big.png", {
      type: "image/png",
    });
    const tooBig = validateIdCardFile(hugeFile, false);
    assert.equal(tooBig.valid, false);

    const goodFile = new File([new Uint8Array(1024)], "id.webp", {
      type: "image/webp",
    });
    const okFile = validateIdCardFile(goodFile, false);
    assert.equal(okFile.valid, true);
    if (okFile.valid) {
      assert.equal(okFile.extension, "webp");
    }
  });

  it("validates skill input cleanly", () => {
    const res = validateSkillInput({
      skillName: "Python",
      skillType: "teach",
      proficiency: "advanced",
    });
    assert.equal(res.success, true);
  });
});
