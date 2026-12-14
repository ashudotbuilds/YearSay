import { motion } from 'framer-motion';
import { Category, DayTask } from '../../../shared/types';
import { WeekRow } from '../utils/calendar';
import { CATEGORY_THEME } from '../utils/categories';
import { SketchFrame } from './SketchFrame';

const SKETCH_RADIUS_CLASSES = [
  'sketch-radius-0',
  'sketch-radius-1',
  'sketch-radius-2',
  'sketch-radius-3',
] as const;

export interface WeekCardProps {
  week: WeekRow;
  tasksByDate: Record<string, DayTask[]>;
  activeCategories: Set<Category> | Category[];
  selectedDate?: string | null;
  onSelectDate: (date: string) => void;
}

export function WeekCard({
  week,
  tasksByDate,
  activeCategories,
  selectedDate,
  onSelectDate,
}: WeekCardProps) {
  const isCurrentWeek = week.days.some((day) => day.isToday);
  const categorySet =
    activeCategories instanceof Set ? activeCategories : new Set(activeCategories);
  const radiusClass = SKETCH_RADIUS_CLASSES[Math.abs(week.weekNumber) % 4];

  return (
    <div
      className={`relative flex flex-col justify-between border px-1.5 py-1 transition-colors ${radiusClass} ${
        isCurrentWeek
          ? 'border-transparent bg-[var(--bg-elevated)] sketch-shadow-sm'
          : 'border-[var(--rule-subtle)] bg-[var(--bg-elevated)]/85'
      }`}
    >
      {isCurrentWeek && (
        <SketchFrame
          seed={week.weekNumber * 31}
          strokeWidth={1.6}
          className="text-[var(--ink-primary)]"
        />
      )}

      <div className="relative z-10 mb-1.5 flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          <span className="font-hand shrink-0 text-[10px] font-semibold leading-none tracking-tight text-[var(--ink-primary)]">
            {week.label}
          </span>
          {isCurrentWeek && (
            <span className="font-hand sketch-radius-1 -rotate-2 shrink-0 border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-1 py-[1px] text-[8px] font-bold uppercase leading-none tracking-wider text-[var(--bg-elevated)]">
              NOW
            </span>
          )}
        </div>
        <span className="font-mono-tabular truncate text-[9px] leading-none text-[var(--ink-muted)]">
          {week.dateRange}
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-7 gap-[3px]">
        {week.days.map((day) => {
          const dayTasks = (tasksByDate[day.date] ?? [])
            .filter((task) => categorySet.has(task.category))
            .slice(0, 2);
          const isSelected = selectedDate === day.date;

          return (
            <motion.button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.1 }}
              title={`${day.date}${dayTasks.length ? `: ${dayTasks.map((t) => t.title).join(', ')}` : ''}`}
              className={`group relative flex h-6 sm:h-7 2xl:h-6 flex-col items-center justify-between border px-[1px] py-[2px] transition-colors ${
                day.isToday ? 'sketch-radius-1' : 'rounded-[3px]'
              } ${
                isSelected
                  ? 'border-[var(--ink-primary)] bg-[var(--bg-hover)]'
                  : day.isToday
                    ? 'border-[var(--ink-primary)] bg-[var(--bg-surface)]'
                    : day.isCurrentMonth
                      ? 'border-[var(--rule-subtle)] bg-[var(--bg-canvas)]/70 hover:border-[var(--rule-strong)] hover:bg-[var(--bg-hover)]/60'
                      : 'border-transparent bg-[var(--bg-surface)]/40 opacity-35 hover:opacity-75'
              }`}
            >
              {day.isToday && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 32 32"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -inset-[2px] h-[calc(100%+4px)] w-[calc(100%+4px)] overflow-visible text-[var(--ink-primary)]"
                >
                  <path
                    d="M 16 2 C 24 1.5, 30.5 7, 30 16 C 29.5 24.5, 23 30.5, 15.5 30 C 7.5 29.5, 1.5 23.5, 2 15.5 C 2.5 7.5, 8.5 2.5, 17 2.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}

              <span
                className={`font-mono-tabular relative z-10 text-[9px] leading-none ${
                  day.isToday
                    ? 'font-bold text-[var(--ink-primary)]'
                    : day.isCurrentMonth
                      ? 'text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)]'
                }`}
              >
                {day.dayOfMonth}
              </span>

              {dayTasks.length > 0 && (
                <div className="relative z-10 flex w-full flex-col gap-[1px]">
                  {dayTasks.map((task) => {
                    const theme = CATEGORY_THEME[task.category];
                    return (
                      <span
                        key={task.id}
                        className={`h-[3px] w-full rounded-[1px] ${theme.dot} ${
                          task.completed ? 'opacity-35' : 'opacity-95'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
