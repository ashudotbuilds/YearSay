import { motion } from 'framer-motion';
import { Category, DayTask } from '../../../shared/types';
import { WeekRow } from '../utils/calendar';
import { CATEGORY_THEME } from '../utils/categories';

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
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] sketch-shadow-sm'
          : 'border-[var(--rule-strong)] bg-[var(--bg-elevated)]'
      }`}
    >
      <div className="relative z-10 mb-1.5 flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          <span className="font-hand shrink-0 text-[10px] font-semibold leading-none tracking-tight text-[var(--ink-primary)]">
            {week.label}
          </span>
          {isCurrentWeek && (
            <span className="font-hand sketch-radius-1 -rotate-2 shrink-0 bg-[var(--accent)] px-1 py-[1px] text-[8px] font-bold uppercase leading-none tracking-wider text-[#111318]">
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
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold'
                    : day.isCurrentMonth
                      ? 'bg-[var(--bg-cell)] border-[var(--rule-subtle)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
                      : 'bg-transparent border-transparent opacity-30'
              }`}
            >
              <span
                className={`font-mono-tabular relative z-10 text-[9px] leading-none ${
                  day.isToday
                    ? 'font-bold text-[var(--accent)]'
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
