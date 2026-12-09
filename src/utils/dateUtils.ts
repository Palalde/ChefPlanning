import type { DateTimeString, ISODateString } from "@/types";

// current instant as a UTC ISO timestamp ("2026-12-09T00:47:12.345Z")
export const nowDateTime = (): DateTimeString =>
  new Date().toISOString() as DateTimeString;

// format a Date object as a local ISO date string (YYYY-MM-DD)
export function formatLocalIso(date: Date): ISODateString {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}` as ISODateString;
}

// calculate the ISO string of the Monday of the week for a given date
export function getMondayISO(date: Date): ISODateString {
  const dayOfWeek = date.getDay();
  const monday = new Date(date);
  monday.setDate(date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));
  return formatLocalIso(monday);
}

// parse a local ISO date string (YYYY-MM-DD) into a Date object
export function parseLocalIso(isoString: ISODateString): Date {
  const [year, month, day] = isoString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// add a number of days to an ISO date string and return the new ISO date string
export function addDays(iso: ISODateString, days: number): ISODateString {
  const date = parseLocalIso(iso);
  date.setDate(date.getDate() + days);
  return formatLocalIso(date);
}

// add a number of weeks to an ISO date string and return the new ISO date string
export function addWeeks(
  isoString: ISODateString,
  weeks: number,
): ISODateString {
  return addDays(isoString, weeks * 7);
}

// check if an ISO date string represents today's date
export function isToday(iso: ISODateString): boolean {
  const today = formatLocalIso(new Date());
  return iso === today;
}

// check if an ISO date string represents a past date
export function isPast(iso: ISODateString): boolean {
  const today = formatLocalIso(new Date());
  return iso < today;
}

// get the ISO week number for a given ISO date string
export function getISOWeekNumber(iso: ISODateString): number {
  const date = parseLocalIso(iso);
  const thursday = new Date(date);
  thursday.setDate(date.getDate() + (4 - (date.getDay() || 7)));
  const yearStart = new Date(thursday.getFullYear(), 0, 1);

  // Rounded: a DST change between Jan 1 and the Thursday makes the gap ±1h off whole days
  const MS_PER_DAY = 86400000;
  const daysSinceYearStart = Math.round(
    (thursday.getTime() - yearStart.getTime()) / MS_PER_DAY,
  );
  return Math.floor(daysSinceYearStart / 7) + 1;
}

// format a week label for a given ISO date string representing the start of the week
export function formatWeekLabel(weekOf: ISODateString): string {
  const startDate = parseLocalIso(weekOf);
  const endDate = parseLocalIso(addDays(weekOf, 6));
  const sameMonth = startDate.getMonth() === endDate.getMonth();

  const weekNumber = getISOWeekNumber(weekOf);
  const formatter = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  });

  const startLabel = sameMonth
    ? startDate.getDate().toString()
    : formatter.format(startDate);
  const endLabel = formatter.format(endDate);

  return `Sem. ${weekNumber} · ${startLabel}–${endLabel}`;
}
