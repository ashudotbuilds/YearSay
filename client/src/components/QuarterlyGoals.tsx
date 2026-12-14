import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
const SKETCH_RADII = [
  'sketch-radius-0',
  'sketch-radius-1',
  'sketch-radius-2',
  'sketch-radius-3',
] as const;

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
      data-tour="quarter-goals"
      aria-label={`Quarterly Goals for ${year}`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-hand text-xs font-semibold tracking-wide text-[var(--ink-secondary)]">
          Quarter goals · {year}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {QUARTERS.map((quarter, index) => {
          const quarterGoals = goals.filter(
            (g) => g.year === year && g.quarter === quarter
          );
          const hasGoals = quarterGoals.length > 0;
          const isAtCap = quarterGoals.length >= MAX_GOALS_PER_QUARTER;

          return (
            <div
              key={quarter}
              aria-label={`Q${quarter} Goals`}
              className={`flex flex-col border-[1.5px] border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2.5 text-[var(--ink-primary)] sketch-shadow-sm ${
                SKETCH_RADII[index % SKETCH_RADII.length]
              } ${hasGoals ? 'gap-1.5 py-2.5' : 'gap-1.5 py-2'}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-hand text-xs font-semibold text-[var(--ink-primary)]">
                  Q{quarter}
                </h3>
                {isAtCap ? (
                  <span className="font-mono-tabular text-[10px] font-medium text-[var(--ink-secondary)]">
                    3/3 goals
                  </span>
                ) : (
                  <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">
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
                        className="marker-hover group flex items-center justify-between gap-1.5 rounded px-1 py-0.5"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={goal.completed}
                          aria-label={`Toggle ${goal.title}`}
                          onClick={() => onToggleGoal(goal.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center ${
                              goal.completed ? 'is-checked' : ''
                            }`}
                          >
                            <svg
                              viewBox="0 0 18 18"
                              className="h-4 w-4 overflow-visible"
                              aria-hidden="true"
                            >
                              <path
                                d="M3.2 3.5 C6.5 2.9, 11.4 3.1, 14.6 3.4 C15.1 6.8, 14.9 11.2, 14.7 14.5 C11.2 14.9, 6.6 15.1, 3.4 14.6 C2.9 11.4, 3.1 6.7, 3.2 3.5 Z"
                                fill="var(--bg-elevated)"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={`transition-colors ${
                                  goal.completed
                                    ? 'text-[var(--ink-secondary)]'
                                    : 'text-[var(--rule-strong)] group-hover:text-[var(--ink-secondary)]'
                                }`}
                              />
                              <path
                                d="M4.8 9.4 Q7.1 11.8 8.0 12.6 Q10.6 8.2 14.4 4.6"
                                pathLength={1}
                                stroke="currentColor"
                                strokeWidth="1.9"
                                className="hand-tick text-[var(--ink-primary)]"
                              />
                            </svg>
                          </span>
                          <span
                            className={`truncate text-xs transition-colors ${
                              goal.completed
                                ? 'text-[var(--ink-muted)] line-through'
                                : 'text-[var(--ink-primary)]'
                            }`}
                          >
                            {goal.title}
                          </span>
                        </button>

                        <button
                          type="button"
                          aria-label={`Delete ${goal.title}`}
                          onClick={() => onDeleteGoal(goal.id)}
                          className="rounded p-0.5 text-[var(--ink-muted)] opacity-70 transition-opacity hover:text-rose-600 group-hover:opacity-100 focus:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 sm:opacity-0 dark:hover:text-rose-400"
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
                    className="min-w-0 flex-1 rounded border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--ink-primary)] placeholder-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/40 sm:text-[11px]"
                  />
                  <button
                    type="submit"
                    aria-label={`Add goal to Q${quarter}`}
                    disabled={!drafts[quarter].trim()}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--rule-strong)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 disabled:cursor-not-allowed disabled:opacity-40"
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
