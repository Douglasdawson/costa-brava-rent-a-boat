/**
 * Instagram usernames: 1-30 chars of letters, digits, periods and underscores. Accepts "@user" and
 * a pasted profile URL; returns the bare handle or null when it is not a valid one.
 */
export function normalizeInstagramHandle(input: string): string | null {
  const handle = input
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@+/, "")
    .replace(/[/?#].*$/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) && !handle.endsWith(".") ? handle : null;
}
