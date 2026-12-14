import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuarterlyGoal } from '../../../shared/types';

export interface QuarterlyGoalsProps {
  year: number;
  goals: QuarterlyGoal[];
  onAddGoal: (quarter: 1 | 2 | 3 | 4, title: string) => void;
  onToggleGoal: (id: string) => void;
  onDeleteGoal: (id: string) => void;
}

const QUARTERS: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
const MAX_GOALS_PER_QUARTER = 3;

export const QuarterlyGoals: React.FC<QuarterlyGoalsProps> = ({
  year,
  goals,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal,
}) => {
  const [drafts, setDrafts] = useState<Record<1 | 2 | 3 | 4, string>>({
    1: '',
    2: '',
    3: '',
    4: '',
  });

  const handleSubmit = (quarter: 1 | 2 | 3 | 4, e: React.FormEvent) => {
    e.preventDefault();
    const title = drafts[quarter].trim();
    if (!title) return;
    const quarterGoals = goals.filter((g) => g.year === year && g.quarter === quarter);
    if (quarterGoals.length >= MAX_GOALS_PER_QUARTER) return;

    onAddGoal(quarter, title);
    setDrafts((prev) => ({ ...prev, [quarter]: '' }));
  };

  return (
    <section
      aria-label={`Quarterly Goals for ${year}`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Quarter goals · {year}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {QUARTERS.map((quarter) => {
          const quarterGoals = goals.filter(
            (g) => g.year === year && g.quarter === quarter
          );
          const hasGoals = quarterGoals.length > 0;
          const isAtCap = quarterGoals.length >= MAX_GOALS_PER_QUARTER;

          return (
            <div
              key={quarter}
              aria-label={`Q${quarter} Goals`}
              className={`flex flex-col rounded-md border border-zinc-200 bg-white px-2.5 text-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-100 ${
                hasGoals ? 'gap-1.5 py-2.5' : 'gap-1.5 py-2'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
                  Q{quarter}
                </h3>
                {isAtCap ? (
                  <span className="text-[10px] font-medium text-zinc-600 dark:text-zinc-400">
                    3/3 goals
                  </span>
                ) : (
                  <span className="text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                    {quarterGoals.length}/{MAX_GOALS_PER_QUARTER}
                  </span>
                )}
              </div>

              {hasGoals && (
                <ul className="flex flex-col gap-0.5">
                  <AnimatePresence initial={false}>
                    {quarterGoals.map((goal) => (
                      <motion.li
                        key={goal.id}
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.14 }}
                        className="group flex items-center justify-between gap-1.5 rounded px-1 py-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-900/80"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={goal.completed}
                          aria-label={`Toggle ${goal.title}`}
                          onClick={() => onToggleGoal(goal.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span
                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
                              goal.completed
                                ? 'border-emerald-600 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-400'
                                : 'border-zinc-300 bg-white text-transparent group-hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:group-hover:border-zinc-500'
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                          </span>
                          <span
                            className={`truncate text-xs transition-colors ${
                              goal.completed
                                ? 'text-zinc-400 line-through dark:text-zinc-500'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {goal.title}
                          </span>
                        </button>

                        <button
                          type="button"
                          aria-label={`Delete ${goal.title}`}
                          onClick={() => onDeleteGoal(goal.id)}
                          className="rounded p-0.5 text-zinc-400 opacity-70 transition-opacity hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 sm:opacity-0 dark:text-zinc-500 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {!isAtCap && (
                <form
                  onSubmit={(e) => handleSubmit(quarter, e)}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={drafts[quarter]}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [quarter]: e.target.value }))
                    }
                    placeholder={`What would make Q${quarter} count?`}
                    aria-label={`Add Q${quarter} goal`}
                    className="min-w-0 flex-1 rounded border border-zinc-200 bg-zinc-50/70 px-2 py-1 text-xs text-zinc-900 placeholder-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none sm:text-[11px] dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-900"
                  />
                  <button
                    type="submit"
                    aria-label={`Add goal to Q${quarter}`}
                    disabled={!drafts[quarter].trim()}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
