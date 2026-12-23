import { Weekday } from "@aniweek/shared";

// Rótulos usados pelo board (CalendarView), pelo seletor de dia do modal de
// trazer (BringForwardModal) e pelo form de editar card (EditEntryModal) —
// única fonte pra não repetir os 8 dias em 3 lugares.
export const WEEKDAY_META: Record<
  Weekday,
  { short: string; isExtra?: boolean }
> = {
  [Weekday.MON]: { short: "SEG" },
  [Weekday.TUE]: { short: "TER" },
  [Weekday.WED]: { short: "QUA" },
  [Weekday.THU]: { short: "QUI" },
  [Weekday.FRI]: { short: "SEX" },
  [Weekday.SAT]: { short: "SÁB" },
  [Weekday.SUN]: { short: "DOM" },
  [Weekday.BACKLOG]: { short: "🗂 Extra", isExtra: true },
};

export const WEEKDAY_ORDER: Weekday[] = [
  Weekday.SUN,
  Weekday.MON,
  Weekday.TUE,
  Weekday.WED,
  Weekday.THU,
  Weekday.FRI,
  Weekday.SAT,
  Weekday.BACKLOG,
];

const weekdayNumber: Partial<Record<Weekday, number>> = {
  [Weekday.MON]: 1,
  [Weekday.TUE]: 2,
  [Weekday.WED]: 3,
  [Weekday.THU]: 4,
  [Weekday.FRI]: 5,
  [Weekday.SAT]: 6,
  [Weekday.SUN]: 7,
}

export function weekdayShort(key: Weekday, locale: string): string {
  const day = weekdayNumber[key]
  if (!day) return WEEKDAY_META[key].short
  return new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2024, 0, day)),
  )
}

export function weekdayDateIndex(key: Weekday): number {
  const day = weekdayNumber[key]
  return day === 7 ? 6 : (day ?? 1) - 1
}
