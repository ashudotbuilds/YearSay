export interface DayCell {
  date: string; // YYYY-MM-DD
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export interface WeekRow {
  weekNumber: number;
  label: string;
  dateRange: string;
  days: DayCell[];
}

export interface MonthData {
  monthIndex: number; // 0..11
  name: string;
  weeks: WeekRow[];
}

export interface QuarterData {
  quarter: number; // 1..4
  label: string; // Q1..Q4
  months: MonthData[];
}

export interface YearProgress {
  currentWeek: number;
  totalWeeks: number;
  daysLeft: number;
  percentGone: number;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

/**
 * Returns the Monday of the week containing `date` (local time).
 */
function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Returns the ISO week number (1..53) for the given local date.
 * W1 is the week containing the year's first Thursday.
 */
export function getISOWeekNumber(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // Set to nearest Thursday: current date + 4 - current day number (with Sunday = 7)
  const dayNum = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - dayNum);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const diffDays = Math.round((d.getTime() - yearStart.getTime()) / 86400000);
  return Math.ceil((diffDays + 1) / 7);
}

/**
 * Returns the total number of ISO weeks (52 or 53) in `year`.
 */
export function getISOWeeksInYear(year: number): number {
  // Dec 28 is always in the last ISO week of `year`.
  return getISOWeekNumber(new Date(year, 11, 28));
}

function formatWeekDateRange(monday: Date, sunday: Date): string {
  const startMonth = SHORT_MONTH_NAMES[monday.getMonth()];
  const endMonth = SHORT_MONTH_NAMES[sunday.getMonth()];
  if (monday.getMonth() === sunday.getMonth()) {
    return `${startMonth} ${monday.getDate()}–${sunday.getDate()}`;
  }
  return `${startMonth} ${monday.getDate()} to ${endMonth} ${sunday.getDate()}`;
}

function buildMonthWeeks(year: number, monthIndex: number, todayStr: string): WeekRow[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);

  const startMonday = getMondayOfWeek(firstOfMonth);
  const weeks: WeekRow[] = [];

  const cursor = new Date(startMonday);
  while (cursor <= lastOfMonth) {
    const monday = new Date(cursor);
    const days: DayCell[] = [];

    for (let i = 0; i < 7; i++) {
      const cellDate = new Date(monday);
      cellDate.setDate(monday.getDate() + i);
      const dateStr = formatISODate(cellDate);
      days.push({
        date: dateStr,
        dayOfMonth: cellDate.getDate(),
        isCurrentMonth: cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex,
        isToday: dateStr === todayStr,
      });
    }

    const thursday = new Date(monday);
    thursday.setDate(monday.getDate() + 3);
    const weekNumber = getISOWeekNumber(thursday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    weeks.push({
      weekNumber,
      label: `W${weekNumber}`,
      dateRange: formatWeekDateRange(monday, sunday),
      days,
    });

    cursor.setDate(cursor.getDate() + 7);
  }

  return weeks;
}

/**
 * Returns 4 quarters (Q1: Jan-Mar, Q2: Apr-Jun, Q3: Jul-Sep, Q4: Oct-Dec),
 * each with its 3 months, and each month with its Monday-to-Sunday weeks.
 */
export function getYearQuarters(year: number, now: Date = new Date()): QuarterData[] {
  const todayStr = formatISODate(now);
  const quarters: QuarterData[] = [];

  for (let q = 0; q < 4; q++) {
    const months: MonthData[] = [];
    for (let m = 0; m < 3; m++) {
      const monthIndex = q * 3 + m;
      months.push({
        monthIndex,
        name: MONTH_NAMES[monthIndex],
        weeks: buildMonthWeeks(year, monthIndex, todayStr),
      });
    }
    quarters.push({
      quarter: q + 1,
      label: `Q${q + 1}`,
      months,
    });
  }

  return quarters;
}

/**
 * Returns progress metrics for `year` relative to `now` (defaults to current date).
 */
export function getYearProgress(year: number, now: Date = new Date()): YearProgress {
  const totalWeeks = getISOWeeksInYear(year);
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);
  const totalDays = Math.round((yearEnd.getTime() - yearStart.getTime()) / 86400000) + 1;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (today < yearStart) {
    return {
      currentWeek: 0,
      totalWeeks,
      daysLeft: totalDays,
      percentGone: 0,
    };
  }

  if (today > yearEnd) {
    return {
      currentWeek: totalWeeks,
      totalWeeks,
      daysLeft: 0,
      percentGone: 100,
    };
  }

  const daysElapsed = Math.round((today.getTime() - yearStart.getTime()) / 86400000) + 1;
  const daysLeft = totalDays - daysElapsed;
  const percentGone = Math.round((daysElapsed / totalDays) * 100);

  // Determine ISO week within `year`
  const thursday = new Date(getMondayOfWeek(today));
  thursday.setDate(thursday.getDate() + 3);
  let currentWeek = getISOWeekNumber(today);
  if (thursday.getFullYear() < year) {
    currentWeek = 1;
  } else if (thursday.getFullYear() > year) {
    currentWeek = totalWeeks;
  }

  return {
    currentWeek,
    totalWeeks,
    daysLeft,
    percentGone,
  };
}

/**
 * Returns a human-readable remaining-days label for a quarter relative to `now`.
 */
export function getQuarterDaysInfo(
  year: number,
  quarter: 1 | 2 | 3 | 4,
  now: Date = new Date()
): string {
  const startMonth = (quarter - 1) * 3;
  const qStart = new Date(year, startMonth, 1);
  const qEnd = new Date(year, startMonth + 3, 0);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (today > qEnd) return 'Completed';
  if (today < qStart) {
    const daysUntil = Math.round((qStart.getTime() - today.getTime()) / 86400000);
    return `Starts in ${daysUntil}d`;
  }

  const daysLeft = Math.round((qEnd.getTime() - today.getTime()) / 86400000);
  return `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
}
