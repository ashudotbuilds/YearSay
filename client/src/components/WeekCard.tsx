import { motion } from 'framer-motion';
import { Category, DayTask } from '../../../shared/types';
import { WeekRow } from '../utils/calendar';
import { CATEGORY_THEME } from '../utils/categories';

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

  return (
    <div
      className={`flex flex-col justify-between rounded border px-1.5 py-1 transition-colors ${
        isCurrentWeek
          ? 'border-zinc-900 bg-zinc-100/90 dark:border-zinc-200 dark:bg-zinc-900/90'
          : 'border-zinc-200 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-950/70'
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          <span className="shrink-0 text-[10px] font-semibold leading-none tracking-tight text-zinc-800 dark:text-zinc-100">
            {week.label}
          </span>
          {isCurrentWeek && (
            <span className="shrink-0 rounded bg-zinc-900 px-1 py-[1px] text-[8px] font-bold leading-none uppercase tracking-wider text-white dark:bg-zinc-100 dark:text-zinc-950">
              NOW
            </span>
          )}
        </div>
        <span className="truncate text-[9px] leading-none tabular-nums text-zinc-500 dark:text-zinc-400">
          {week.dateRange}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-[3px]">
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
              className={`group relative flex h-6 sm:h-7 2xl:h-6 flex-col items-center justify-between rounded-[2px] border px-[1px] py-[2px] transition-colors ${
                isSelected
                  ? 'border-zinc-900 bg-zinc-200 dark:border-zinc-100 dark:bg-zinc-800'
                  : day.isToday
                    ? 'border-zinc-900 bg-zinc-100 dark:border-zinc-200 dark:bg-zinc-800/80'
                    : day.isCurrentMonth
                      ? 'border-zinc-200/80 bg-zinc-50 hover:border-zinc-400 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-600'
                      : 'border-transparent bg-zinc-100/40 opacity-35 hover:opacity-75 dark:bg-zinc-900/20'
              }`}
            >
              <span
                className={`text-[9px] leading-none tabular-nums ${
                  day.isToday
                    ? 'font-bold text-zinc-950 dark:text-white'
                    : day.isCurrentMonth
                      ? 'text-zinc-600 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-200'
                      : 'text-zinc-400 dark:text-zinc-600'
                }`}
              >
                {day.dayOfMonth}
              </span>

              {dayTasks.length > 0 && (
                <div className="flex w-full flex-col gap-[1px]">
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
