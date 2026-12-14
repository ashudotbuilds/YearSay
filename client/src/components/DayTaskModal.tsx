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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            key="day-task-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Daily Focus
                </p>
                <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                  {formatDisplayDate(selectedDate)}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {tasks.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 py-6 text-center text-sm text-zinc-500">
                  No tasks scheduled for this day.
                </p>
              ) : (
                tasks.map((task) => {
                  const theme = CATEGORY_THEME[task.category];
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggleTask(task)}
                          aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                          className="h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              task.completed ? 'text-zinc-500 line-through' : 'text-zinc-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <span
                            className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${theme.bg} ${theme.border} ${theme.text}`}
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
                        className="shrink-0 rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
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

            <div className="mt-5 border-t border-zinc-800 pt-4">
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
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const theme = CATEGORY_THEME[cat];
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                            active
                              ? `${theme.bg} ${theme.border} ${theme.text}`
                              : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {error && <p className="text-xs text-rose-400">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? 'Adding...' : 'Add task'}
                  </button>
                </form>
              ) : (
                <p className="rounded-xl border border-zinc-800 bg-zinc-950/60 py-2.5 text-center text-xs font-medium text-zinc-400">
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
