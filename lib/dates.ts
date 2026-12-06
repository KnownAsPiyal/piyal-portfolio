// Month ranges for experience and projects. Stored as dates (first of the month); end null = ongoing.

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** "2024-03-01" → "2024-03", the value an <input type="month"> expects. */
export function toMonthInput(date: string | null | undefined) {
  return date ? date.slice(0, 7) : "";
}

/** "2024-03" → "Mar 2024". */
function label(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1)).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * Reads From/To/Ongoing from the admin form.
 * Returns the columns to save, null when no dates were given (keep the old free-text period), or an error message.
 */
export function readRange(start: string, end: string, ongoing: boolean) {
  if (!start && !end && !ongoing) return null;
  if (!MONTH.test(start)) return { error: "Pick a start month (YYYY-MM)." };
  if (!ongoing && !MONTH.test(end)) return { error: "Pick an end month, or tick Ongoing." };
  if (!ongoing && end < start) return { error: "The end month is before the start month." };
  const period = ongoing ? `${label(start)} – Present` : start === end ? label(start) : `${label(start)} – ${label(end)}`;
  return { start_date: `${start}-01`, end_date: ongoing ? null : `${end}-01`, period };
}
