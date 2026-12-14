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
    <aside
      aria-label={`Quarterly Goals for ${year}`}
      className="flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/90 p-5 text-zinc-100 shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-zinc-100">
            Quarterly Goals
          </h2>
          <p className="text-xs text-zinc-400">{year} Focus</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {QUARTERS.map((quarter) => {
          const quarterGoals = goals.filter(
            (g) => g.year === year && g.quarter === quarter
          );
          const isAtCap = quarterGoals.length >= MAX_GOALS_PER_QUARTER;

          return (
            <section
              key={quarter}
              aria-label={`Q${quarter} Goals`}
              className="rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Q{quarter}
                </h3>
                {isAtCap ? (
                  <span className="rounded-full bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                    3/3 goals
                  </span>
                ) : (
                  <span className="text-[11px] text-zinc-500">
                    {quarterGoals.length}/{MAX_GOALS_PER_QUARTER}
                  </span>
                )}
              </div>

              <ul className="flex flex-col gap-1.5">
                <AnimatePresence initial={false}>
                  {quarterGoals.map((goal) => (
                    <motion.li
                      key={goal.id}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.16 }}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-900/80"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={goal.completed}
                        aria-label={`Toggle ${goal.title}`}
                        onClick={() => onToggleGoal(goal.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            goal.completed
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                              : 'border-zinc-700 bg-zinc-900 text-transparent group-hover:border-zinc-500'
                          }`}
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <span
                          className={`truncate text-sm transition-colors ${
                            goal.completed
                              ? 'text-zinc-500 line-through'
                              : 'text-zinc-200'
                          }`}
                        >
                          {goal.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${goal.title}`}
                        onClick={() => onDeleteGoal(goal.id)}
                        className="rounded p-1 text-zinc-500 opacity-0 transition-opacity hover:bg-zinc-800 hover:text-rose-400 focus:opacity-100 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              {!isAtCap && (
                <form
                  onSubmit={(e) => handleSubmit(quarter, e)}
                  className="mt-2.5 flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={drafts[quarter]}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [quarter]: e.target.value }))
                    }
                    placeholder={`Add Q${quarter} goal...`}
                    aria-label={`Add Q${quarter} goal`}
                    className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600 focus:bg-zinc-900"
                  />
                  <button
                    type="submit"
                    aria-label={`Add goal to Q${quarter}`}
                    disabled={!drafts[quarter].trim()}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
};

export default QuarterlyGoals;
