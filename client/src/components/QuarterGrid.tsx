import { Category, DayTask } from '../../../shared/types';
import { getQuarterDaysInfo, QuarterData } from '../utils/calendar';
import { WeekCard } from './WeekCard';

export interface QuarterGridProps {
  year: number;
  quarters: QuarterData[];
  tasksByDate: Record<string, DayTask[]>;
  activeCategories: Set<Category> | Category[];
  selectedDate?: string | null;
  onSelectDate: (date: string) => void;
}

const QUARTER_RANGE_LABELS: Record<number, string> = {
  1: 'Jan to Mar',
  2: 'Apr to Jun',
  3: 'Jul to Sep',
  4: 'Oct to Dec',
};

const QUARTER_DOT_CLASSES: Record<number, string> = {
  1: 'bg-blue-500',
  2: 'bg-emerald-500',
  3: 'bg-amber-500',
  4: 'bg-rose-500',
};

export function QuarterGrid({
  year,
  quarters,
  tasksByDate,
  activeCategories,
  selectedDate,
  onSelectDate,
}: QuarterGridProps) {
  return (
    <div
      data-tour="quarter-grid"
      className="grid grid-cols-1 gap-4 2xl:h-full 2xl:grid-cols-2 2xl:grid-rows-2 2xl:gap-x-5 2xl:gap-y-2.5"
    >
      {quarters.map((quarter) => {
        const rangeLabel = QUARTER_RANGE_LABELS[quarter.quarter] ?? '';
        const headerLabel = rangeLabel
          ? `${quarter.label} · ${rangeLabel}`
          : quarter.label;
        const quarterDaysLabel = getQuarterDaysInfo(
          year,
          quarter.quarter as 1 | 2 | 3 | 4
        );
        const dotClass = QUARTER_DOT_CLASSES[quarter.quarter] ?? 'bg-blue-500';

        return (
          <section
            key={quarter.quarter}
            className="relative flex min-h-0 flex-col border-[1.5px] border-[var(--rule-strong)] bg-[var(--bg-surface)]/95 sketch-radius-lg sketch-shadow-sm px-3 py-2.5 2xl:py-2"
          >
            <header className="relative z-10 mb-2.5 flex items-center justify-between border-b border-dashed border-[var(--rule-subtle)] pb-1.5 2xl:mb-2 2xl:pb-1">
              <h2 className="font-hand flex items-center gap-1.5 text-xs font-semibold tracking-tight text-[var(--ink-primary)] 2xl:text-[11px]">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                />
                <span>{headerLabel}</span>
              </h2>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)] 2xl:text-[10px]">
                {quarterDaysLabel}
              </span>
            </header>

            <div className="relative z-10 flex flex-1 flex-col justify-center gap-2.5 2xl:gap-2">
              {quarter.months.map((month) => (
                <div
                  key={month.monthIndex}
                  className="flex items-start gap-2 md:items-center"
                >
                  <h3 className="font-hand w-7 shrink-0 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] md:pt-0">
                    {month.name.slice(0, 3)}
                  </h3>
                  <div
                    className={`grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 md:gap-1.5 ${
                      month.weeks.length > 5 ? 'md:grid-cols-6' : 'md:grid-cols-5'
                    }`}
                  >
                    {month.weeks.map((week) => (
                      <WeekCard
                        key={`${month.monthIndex}-${week.weekNumber}`}
                        week={week}
                        tasksByDate={tasksByDate}
                        activeCategories={activeCategories}
                        selectedDate={selectedDate}
                        onSelectDate={onSelectDate}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
