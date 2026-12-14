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

export function QuarterGrid({
  year,
  quarters,
  tasksByDate,
  activeCategories,
  selectedDate,
  onSelectDate,
}: QuarterGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 2xl:h-full 2xl:grid-cols-2 2xl:grid-rows-2 2xl:gap-x-5 2xl:gap-y-2.5">
      {quarters.map((quarter) => {
        const rangeLabel = QUARTER_RANGE_LABELS[quarter.quarter] ?? '';
        const headerLabel = rangeLabel
          ? `${quarter.label} · ${rangeLabel}`
          : quarter.label;
        const quarterDaysLabel = getQuarterDaysInfo(
          year,
          quarter.quarter as 1 | 2 | 3 | 4
        );

        return (
          <section
            key={quarter.quarter}
            className="flex min-h-0 flex-col rounded-md border border-zinc-200 bg-zinc-50/50 px-3 py-2.5 2xl:py-2 dark:border-zinc-800/70 dark:bg-zinc-950/40"
          >
            <header className="mb-2.5 flex items-center justify-between border-b border-zinc-200/80 pb-1.5 2xl:mb-2 2xl:pb-1 dark:border-zinc-800/70">
              <h2 className="text-xs font-semibold tracking-tight text-zinc-700 2xl:text-[11px] dark:text-zinc-300">
                {headerLabel}
              </h2>
              <span className="text-[11px] tabular-nums text-zinc-500 2xl:text-[10px] dark:text-zinc-400">
                {quarterDaysLabel}
              </span>
            </header>

            <div className="flex flex-1 flex-col justify-center gap-2.5 2xl:gap-2">
              {quarter.months.map((month) => (
                <div
                  key={month.monthIndex}
                  className="flex items-start gap-2 md:items-center"
                >
                  <h3 className="w-7 shrink-0 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 md:pt-0 dark:text-zinc-400">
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
