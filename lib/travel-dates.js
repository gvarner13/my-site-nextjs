const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parse(value) {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month: MONTHS[month - 1], day: day || null };
}

/**
 * "2024-05"                     -> "May 2024"
 * "2024-05-12"                  -> "May 12, 2024"
 * "2024-05-12" .. "2024-05-19"  -> "May 12–19, 2024"
 * "2024-05-28" .. "2024-06-02"  -> "May 28 – Jun 2, 2024"
 * "2023-12-28" .. "2024-01-03"  -> "Dec 28, 2023 – Jan 3, 2024"
 */
export function formatTripDates(startDate, endDate) {
  const start = parse(startDate);
  const one = (d) => (d.day ? `${d.month} ${d.day}, ${d.year}` : `${d.month} ${d.year}`);

  if (!endDate || endDate === startDate) return one(start);

  const end = parse(endDate);
  if (!start.day || !end.day) return `${one(start)} – ${one(end)}`;
  if (start.year !== end.year) return `${one(start)} – ${one(end)}`;
  if (start.month !== end.month) {
    return `${start.month} ${start.day} – ${end.month} ${end.day}, ${end.year}`;
  }
  return `${start.month} ${start.day}–${end.day}, ${end.year}`;
}

export function formatPlace(place) {
  return [place.name, place.region].filter(Boolean).join(", ");
}
