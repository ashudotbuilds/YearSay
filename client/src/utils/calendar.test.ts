import { describe, it, expect } from 'vitest';
import {
  getYearQuarters,
  getYearProgress,
  getQuarterDaysInfo,
  getISOWeekNumber,
  getISOWeeksInYear,
} from './calendar';

describe('calendar date engine', () => {
  describe('getISOWeeksInYear', () => {
    it('returns 53 weeks for 2026', () => {
      expect(getISOWeeksInYear(2026)).toBe(53);
    });

    it('returns 52 weeks for 2025', () => {
      expect(getISOWeeksInYear(2025)).toBe(52);
    });
  });

  describe('getYearQuarters for 2026', () => {
    const quarters = getYearQuarters(2026, new Date(2026, 0, 15));

    it('returns 4 quarters with 3 months each', () => {
      expect(quarters).toHaveLength(4);
      expect(quarters.map((q) => q.label)).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
      quarters.forEach((q) => {
        expect(q.months).toHaveLength(3);
      });
    });

    it('has W1 starting on Dec 29, 2025 and ending Jan 4, 2026 in January 2026', () => {
      const jan = quarters[0].months[0];
      expect(jan.name).toBe('January');
      const w1 = jan.weeks[0];

      expect(w1.weekNumber).toBe(1);
      expect(w1.label).toBe('W1');
      expect(w1.dateRange).toBe('Dec 29 to Jan 4');
      expect(w1.days).toHaveLength(7);

      expect(w1.days[0]).toEqual({
        date: '2025-12-29',
        dayOfMonth: 29,
        isCurrentMonth: false,
        isToday: false,
      });
      expect(w1.days[3]).toEqual({
        date: '2026-01-01',
        dayOfMonth: 1,
        isCurrentMonth: true,
        isToday: false,
      });
      expect(w1.days[6]).toEqual({
        date: '2026-01-04',
        dayOfMonth: 4,
        isCurrentMonth: true,
        isToday: false,
      });
    });

    it('formats same-month date ranges with an en-dash', () => {
      const jan = quarters[0].months[0];
      const w2 = jan.weeks[1];
      expect(w2.weekNumber).toBe(2);
      expect(w2.label).toBe('W2');
      expect(w2.dateRange).toBe('Jan 5–11');
    });

    it('marks isToday accurately', () => {
      const jan = quarters[0].months[0];
      const allDays = jan.weeks.flatMap((w) => w.days);
      const todayCells = allDays.filter((d) => d.isToday);
      expect(todayCells).toHaveLength(1);
      expect(todayCells[0].date).toBe('2026-01-15');
    });

    it('has W53 in December 2026 (Dec 28 to Jan 3)', () => {
      const dec = quarters[3].months[2];
      expect(dec.name).toBe('December');
      const lastWeek = dec.weeks[dec.weeks.length - 1];

      expect(lastWeek.weekNumber).toBe(53);
      expect(lastWeek.label).toBe('W53');
      expect(lastWeek.dateRange).toBe('Dec 28 to Jan 3');
      expect(lastWeek.days[0].date).toBe('2026-12-28');
      expect(lastWeek.days[0].isCurrentMonth).toBe(true);
      expect(lastWeek.days[3].date).toBe('2026-12-31');
      expect(lastWeek.days[3].isCurrentMonth).toBe(true);
      expect(lastWeek.days[6].date).toBe('2027-01-03');
      expect(lastWeek.days[6].isCurrentMonth).toBe(false);
    });
  });

  describe('getYearProgress', () => {
    it('calculates progress for 2026-01-01', () => {
      const progress = getYearProgress(2026, new Date(2026, 0, 1));
      expect(progress).toEqual({
        currentWeek: 1,
        totalWeeks: 53,
        daysLeft: 364,
        percentGone: 0,
      });
    });

    it('calculates progress for 2026-12-31 (W53)', () => {
      const progress = getYearProgress(2026, new Date(2026, 11, 31));
      expect(progress).toEqual({
        currentWeek: 53,
        totalWeeks: 53,
        daysLeft: 0,
        percentGone: 100,
      });
    });

    it('handles dates before and after the target year', () => {
      const before = getYearProgress(2026, new Date(2025, 11, 15));
      expect(before).toEqual({
        currentWeek: 0,
        totalWeeks: 53,
        daysLeft: 365,
        percentGone: 0,
      });

      const after = getYearProgress(2026, new Date(2027, 0, 10));
      expect(after).toEqual({
        currentWeek: 53,
        totalWeeks: 53,
        daysLeft: 0,
        percentGone: 100,
      });
    });

    it('computes ISO week number for mid-year date', () => {
      expect(getISOWeekNumber(new Date(2026, 6, 1))).toBe(27);
    });
  });

  describe('getQuarterDaysInfo', () => {
    it('reports Completed, days left, and Starts in for past, current, and future quarters', () => {
      const dec15 = new Date(2026, 11, 15);
      expect(getQuarterDaysInfo(2026, 1, dec15)).toBe('Completed');
      expect(getQuarterDaysInfo(2026, 4, dec15)).toBe('16 days left');

      const jan1 = new Date(2026, 0, 1);
      expect(getQuarterDaysInfo(2026, 2, jan1)).toBe('Starts in 90d');
    });
  });
});
