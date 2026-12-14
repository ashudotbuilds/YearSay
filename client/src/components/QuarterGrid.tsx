import { Category, DayTask } from '../../../shared/types';
import { QuarterData } from '../utils/calendar';
import { WeekCard } from './WeekCard';

export interface QuarterGridProps {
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
  quarters,
  tasksByDate,
  activeCategories,
  selectedDate,
  onSelectDate,
}: QuarterGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      {quarters.map((quarter) => {
        const rangeLabel = QUARTER_RANGE_LABELS[quarter.quarter] ?? '';
        const headerLabel = rangeLabel
          ? `${quarter.label} · ${rangeLabel}`
          : quarter.label;

        return (
          <section
            key={quarter.quarter}
            className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4 shadow-sm"
          >
            <header className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
                {headerLabel}
              </h2>
            </header>

            <div className="space-y-4">
              {quarter.months.map((month) => (
                <div key={month.monthIndex} className="space-y-2">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    {month.name}
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
