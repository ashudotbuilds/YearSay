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
      className={`rounded-xl border p-2.5 transition-colors ${
        isCurrentWeek
          ? 'border-indigo-500/40 bg-indigo-950/20'
          : 'border-zinc-800/80 bg-zinc-900/50'
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold tracking-tight text-zinc-200">
            {week.label}
          </span>
          {isCurrentWeek && (
            <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 ring-1 ring-inset ring-indigo-500/40">
              NOW
            </span>
          )}
        </div>
        <span className="truncate text-[11px] text-zinc-500">{week.dateRange}</span>
      </div>

      <div className="grid grid-cols-7 gap-1">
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
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.12 }}
              title={day.date}
              className={`group relative flex h-10 flex-col items-center justify-between rounded-lg border px-1 py-1 text-left transition-colors ${
                isSelected
                  ? 'border-indigo-400 bg-indigo-500/20'
                  : day.isToday
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : day.isCurrentMonth
                      ? 'border-zinc-800/70 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-900'
                      : 'border-zinc-900/60 bg-zinc-950/25 opacity-45 hover:opacity-75'
              }`}
            >
              <span
                className={`text-[10px] leading-none ${
                  day.isToday
                    ? 'font-bold text-indigo-300'
                    : day.isCurrentMonth
                      ? 'font-medium text-zinc-400 group-hover:text-zinc-200'
                      : 'text-zinc-600'
                }`}
              >
                {day.dayOfMonth}
              </span>

              <div className="flex w-full flex-col gap-0.5">
                {dayTasks.map((task) => {
                  const theme = CATEGORY_THEME[task.category];
                  return (
                    <span
                      key={task.id}
                      className={`h-1 w-full rounded-full ${theme.dot} ${
                        task.completed ? 'opacity-40' : 'opacity-90'
                      }`}
                    />
                  );
                })}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
