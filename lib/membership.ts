export type MembershipLike = {
  status: string;
  expires_at: string | null;
} | null;

/** Add one calendar month, clamping to the last day of a shorter month. */
export function addOneCalendarMonth(from: Date): Date {
  const result = new Date(from.getTime());
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + 1);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

/** The single source of truth for the lock: checked on every video request. */
export function isMembershipActive(
  membership: MembershipLike,
  now: Date = new Date(),
): boolean {
  if (!membership || membership.status !== "active" || !membership.expires_at) {
    return false;
  }
  return new Date(membership.expires_at).getTime() > now.getTime();
}

export function formatDateIN(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}
