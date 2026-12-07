import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  sanitizeRedirectPath,
  validateLoginInput,
  validateSignupInput,
} from "../../lib/validation/auth.ts";

describe("auth validation", () => {
  it("accepts valid login credentials and normalizes email", () => {
    const res = validateLoginInput({
      email: "  Student@University.EDU ",
      password: "Password1",
    });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.email, "student@university.edu");
    }
  });

  it("rejects invalid login email and empty password", () => {
    const res = validateLoginInput({ email: "not-an-email", password: "" });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.fieldErrors.email);
      assert.ok(res.fieldErrors.password);
    }
  });

  it("enforces strong password and matching confirmation on signup", () => {
    const weak = validateSignupInput({
      email: "a@campus.edu",
      password: "onlyletters",
      confirmPassword: "onlyletters",
    });
    assert.equal(weak.success, false);
    if (!weak.success) {
      assert.ok(weak.fieldErrors.password);
    }

    const mismatch = validateSignupInput({
      email: "a@campus.edu",
      password: "Password1",
      confirmPassword: "Password2",
    });
    assert.equal(mismatch.success, false);
    if (!mismatch.success) {
      assert.ok(mismatch.fieldErrors.confirmPassword);
    }
  });

  it("enforces allowed campus domains when configured", () => {
    const blocked = validateSignupInput(
      {
        email: "user@gmail.com",
        password: "Password1",
        confirmPassword: "Password1",
      },
      ["mit.edu", "iitb.ac.in"]
    );
    assert.equal(blocked.success, false);
    if (!blocked.success) {
      assert.ok(blocked.fieldErrors.email);
    }

    const allowed = validateSignupInput(
      {
        email: "user@cs.mit.edu",
        password: "Password1",
        confirmPassword: "Password1",
      },
      ["mit.edu"]
    );
    assert.equal(allowed.success, true);
  });

  it("blocks open-redirect payloads in sanitizeRedirectPath", () => {
    assert.equal(sanitizeRedirectPath("/dashboard"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/swaps?tab=incoming"), "/swaps?tab=incoming");
    assert.equal(sanitizeRedirectPath("//evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath("https://evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath("/\\evil.com"), "/dashboard");
    assert.equal(sanitizeRedirectPath(null, "/onboarding"), "/onboarding");
  });
});
