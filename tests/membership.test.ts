import { describe, expect, it } from "vitest";
import { addOneCalendarMonth, isMembershipActive } from "../lib/membership";

describe("addOneCalendarMonth", () => {
  it("adds one month", () => {
    expect(addOneCalendarMonth(new Date("2026-12-20T10:00:00Z")).toISOString()).toBe(
      "2027-01-20T10:00:00.000Z",
    );
  });
  it("clamps 31 Jan to 28 Feb", () => {
    expect(addOneCalendarMonth(new Date("2026-01-31T10:00:00Z")).toISOString()).toBe(
      "2026-02-28T10:00:00.000Z",
    );
  });
});

describe("isMembershipActive (the video lock)", () => {
  const now = new Date("2026-12-20T10:00:00Z");
  it("allows an active, unexpired member", () => {
    expect(isMembershipActive({ status: "active", expires_at: "2027-01-20T10:00:00Z" }, now)).toBe(true);
  });
  it("locks automatically once the month has ended", () => {
    expect(isMembershipActive({ status: "active", expires_at: "2026-12-20T09:59:59Z" }, now)).toBe(false);
  });
  it("locks revoked, pending and missing memberships", () => {
    expect(isMembershipActive({ status: "revoked", expires_at: "2027-01-20T10:00:00Z" }, now)).toBe(false);
    expect(isMembershipActive({ status: "pending", expires_at: null }, now)).toBe(false);
    expect(isMembershipActive(null, now)).toBe(false);
  });
});
