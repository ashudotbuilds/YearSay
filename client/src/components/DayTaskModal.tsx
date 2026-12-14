import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DayTask, Category, CATEGORIES } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface DayTaskModalProps {
  selectedDate: string | null;
  tasks: DayTask[];
  onClose: () => void;
  onAddTask: (date: string, title: string, category: Category) => Promise<void> | void;
  onToggleTask: (task: DayTask) => Promise<void> | void;
  onDeleteTask: (taskId: string) => Promise<void> | void;
}

function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DayTaskModal: React.FC<DayTaskModalProps> = ({
  selectedDate,
  tasks,
  onClose,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Work');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDate) {
      setTitle('');
      setCategory('Work');
      setError(null);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (!selectedDate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDate, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onAddTask(selectedDate, trimmed, category);
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task.');
    } finally {
      setSubmitting(false);
    }
  };

  const canAddMore = tasks.length < 2;

  return (
    <AnimatePresence>
      {selectedDate && (
        <motion.div
          key="day-task-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            key="day-task-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md sketch-radius-lg border border-[var(--ink-primary)]/40 bg-[var(--bg-elevated)] p-6 text-[var(--ink-primary)] sketch-shadow"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--rule-subtle)] pb-4">
              <div>
                <p className="font-hand text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Daily Focus
                </p>
                <h2 className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--ink-primary)]">
                  {formatDisplayDate(selectedDate)}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="sketch-radius-0 p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {tasks.length === 0 ? (
                <p className="sketch-radius-1 border border-dashed border-[var(--rule-strong)] py-6 text-center text-sm text-[var(--ink-muted)]">
                  No tasks scheduled for this day.
                </p>
              ) : (
                tasks.map((task, index) => {
                  const theme = CATEGORY_THEME[task.category];
                  return (
                    <div
                      key={task.id}
                      className={`flex items-center justify-between gap-3 sketch-radius-${index % 4} border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3.5 py-3`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggleTask(task)}
                          aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                          className="h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--rule-strong)] bg-[var(--bg-elevated)] accent-[#267B52] dark:accent-[#82DFB0]"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              task.completed ? 'text-[var(--ink-muted)] line-through' : 'text-[var(--ink-primary)]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <span
                            className={`mt-1 inline-flex items-center gap-1.5 sketch-radius-0 border px-2 py-0.5 font-hand text-[11px] font-medium ${theme.bg} ${theme.border} ${theme.text}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                            {task.category}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="shrink-0 sketch-radius-0 p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[#FADCE0] hover:text-[#8A293B] dark:hover:bg-[#EB7C8D]/16 dark:hover:text-[#F59CA9]"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-5 border-t border-[var(--rule-subtle)] pt-4">
              {canAddMore ? (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label htmlFor="day-task-title" className="sr-only">
                      Task title
                    </label>
                    <input
                      id="day-task-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Add a key task for this day..."
                      disabled={submitting}
                      className="w-full sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--ink-primary)]/60"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat, index) => {
                      const theme = CATEGORY_THEME[cat];
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`inline-flex items-center gap-1.5 sketch-radius-${index % 4} border px-2.5 py-1 font-hand text-xs font-medium transition-all ${
                            active
                              ? `${theme.bg} ${theme.border} ${theme.text} sketch-shadow-sm`
                              : 'border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]/40 hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {error && <p className="text-xs text-[#C4455C] dark:text-[#F59CA9]">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sketch-radius-1 border border-[var(--ink-primary)]/40 bg-[var(--ink-primary)] px-4 py-2.5 font-hand text-sm font-medium text-[var(--bg-elevated)] sketch-shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? 'Adding...' : 'Add task'}
                  </button>
                </form>
              ) : (
                <p className="sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-surface)] py-2.5 text-center font-mono-tabular text-xs font-medium text-[var(--ink-muted)]">
                  2/2 daily tasks reached
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DayTaskModal;
