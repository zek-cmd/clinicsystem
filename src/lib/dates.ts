// The PHP app set date_default_timezone_set('Asia/Manila'), so every date it
// printed was Manila time. This keeps the same clock no matter where the
// server runs.
const TIME_ZONE = "Asia/Manila";

export function getWeekDateRange(yearWeek: string) {
  const year = Number(yearWeek.slice(0, 4));
  const week = Number(yearWeek.slice(4, 6));

  // Same calculation the PHP report did with setISODate(): Monday to Sunday.
  // Jan 4 always falls in ISO week 1, so its Monday is the start of week 1.
  const jan4 = new Date(year, 0, 4);
  const jan4Dow = jan4.getDay() || 7;
  const start = new Date(year, 0, 4 - (jan4Dow - 1) + (week - 1) * 7);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const format = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;

  return { start: format(start), end: format(end) };
}

function manilaParts(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);

  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    month: pick("month"),
    day: pick("day"),
    year: pick("year"),
    hour: pick("hour"),
    minute: pick("minute"),
    period: pick("dayPeriod"),
  };
}

export function formatDateTime(value: string | Date) {
  const p = manilaParts(value);
  return `${p.month}/${p.day}/${p.year} ${p.hour}:${p.minute} ${p.period}`;
}

export function manilaDateStamp(value: string | Date = new Date()) {
  const p = manilaParts(value);
  return `${p.year}${p.month}${p.day}`;
}
