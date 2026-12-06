import { toMonthInput } from "@/lib/dates";

type Props = { start?: string | null; end?: string | null; period?: string };

/** From / To month pickers plus an Ongoing tick. Saving builds the display text ("Jan 2024 – Present"). */
export default function DateRange({ start, end, period }: Props) {
  return (
    <>
      {/* Kept so rows without dates don't lose their old free-text period on save */}
      <input type="hidden" name="period" value={period ?? ""} />
      <label className="field">
        <span>From</span>
        <input type="month" name="start_month" defaultValue={toMonthInput(start)} placeholder="YYYY-MM" pattern="\d{4}-\d{2}" />
      </label>
      <label className="field">
        <span>To</span>
        <input type="month" name="end_month" defaultValue={toMonthInput(end)} placeholder="YYYY-MM" pattern="\d{4}-\d{2}" />
      </label>
      <label className="check full">
        <input type="checkbox" name="ongoing" defaultChecked={Boolean(start && !end)} />
        <span>Ongoing (no end date; shows as “Present”)</span>
      </label>
      {period && !start ? (
        <p className="hint full" style={{ margin: 0 }}>
          Currently shown as “{period}”. Pick months to replace it.
        </p>
      ) : null}
    </>
  );
}
