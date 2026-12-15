import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Trash2 } from 'lucide-react';
import { CATEGORIES, type Category } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface OpenSlot {
  date: string;
  freeSlots: (1 | 2)[];
}

export interface SketchDraft {
  title: string;
  category: Category;
  date: string;
  slot: 1 | 2;
}

export interface QuickSketchModalProps {
  isOpen: boolean;
  onClose: () => void;
  today: string;
  openSlots: OpenSlot[];
  quarterGoals: string[];
  onCommitTasks: (drafts: SketchDraft[]) => Promise<void>;
}

const WEEKDAY_MAP: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const CATEGORY_KEYWORDS: Array<{ category: Category; patterns: RegExp }> = [
  {
    category: 'Health',
    patterns:
      /\b(gym|run|running|workout|exercise|doctor|dentist|yoga|meditat(?:e|ion)|sleep|walk|swim|hike|therapy|vet|health|vitamins|checkup|cardio|lift|stretch|physio)\b/i,
  },
  {
    category: 'Travel',
    patterns:
      /\b(flight|fly|hotel|trip|travel|pack|packing|airport|train|passport|visa|itinerary|airbnb|rental|vacation|commute|ticket|boarding)\b/i,
  },
  {
    category: 'Learning',
    patterns:
      /\b(read|book(?!\s+(?:a\s+)?(?:flight|hotel|trip|ticket|train|airbnb))|study|course|learn|lecture|tutorial|practice|rust|typescript|python|math|language|spanish|french|flashcards|research|paper|podcast|workshop|chapter)\b/i,
  },
  {
    category: 'Personal',
    patterns:
      /\b(mom|dad|family|dinner|lunch|birthday|gift|grocer(?:y|ies)|clean|laundry|errand|errands|call|friend|party|movie|haircut|bills|rent|home|garden|pet|shop|shopping)\b/i,
  },
  {
    category: 'Work',
    patterns:
      /\b(meeting|sync|standup|review|pr|deploy|ship|code|bug|fix|feature|design|spec|doc|presentation|deck|slides|client|email|slack|interview|sprint|roadmap|release|report|work|project|demo)\b/i,
  },
];

function addDaysUtc(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getUtcDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function inferCategoryLocally(text: string): Category {
  for (const { category, patterns } of CATEGORY_KEYWORDS) {
    if (patterns.test(text)) return category;
  }
  return 'Work';
}

function parseSketchLocally(
  text: string,
  today: string,
  openSlots: OpenSlot[]
): SketchDraft[] {
  const segments = text
    .split(/(?:[;\n,]+|\s+\band\b\s+)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const slotPool = openSlots.map((entry) => ({
    date: entry.date,
    freeSlots: Array.from(new Set(entry.freeSlots))
      .filter((s): s is 1 | 2 => s === 1 || s === 2)
      .sort((a, b) => a - b)
      .slice(0, 2),
  }));

  const takeSlot = (preferredDate?: string): { date: string; slot: 1 | 2 } | null => {
    if (preferredDate) {
      const exact = slotPool.find((d) => d.date === preferredDate && d.freeSlots.length > 0);
      if (exact) return { date: exact.date, slot: exact.freeSlots.shift()! };
      const after = slotPool.find((d) => d.date >= preferredDate && d.freeSlots.length > 0);
      if (after) return { date: after.date, slot: after.freeSlots.shift()! };
    }
    const first = slotPool.find((d) => d.freeSlots.length > 0);
    if (!first) return null;
    return { date: first.date, slot: first.freeSlots.shift()! };
  };

  const drafts: SketchDraft[] = [];
  for (const segment of segments) {
    let targetDate: string | undefined;
    let cleaned = segment;

    if (/\btomorrow\b/i.test(cleaned)) {
      targetDate = addDaysUtc(today, 1);
      cleaned = cleaned.replace(/\b(?:on|for|by)?\s*tomorrow\b/gi, ' ');
    } else if (/\btoday\b/i.test(cleaned)) {
      targetDate = today;
      cleaned = cleaned.replace(/\b(?:on|for|by)?\s*today\b/gi, ' ');
    } else {
      const weekdayMatch = cleaned.match(
        /\b(?:(next|this)\s+)?(sunday|sun|monday|mon|tuesday|tue|wednesday|wed|thursday|thu|friday|fri|saturday|sat)\b/i
      );
      if (weekdayMatch) {
        const modifier = weekdayMatch[1]?.toLowerCase();
        const dayKey = weekdayMatch[2].toLowerCase();
        const targetDow = WEEKDAY_MAP[dayKey];
        const todayDow = getUtcDayOfWeek(today);
        let diff = (targetDow - todayDow + 7) % 7;
        if (modifier === 'next' && diff === 0) diff = 7;
        targetDate = addDaysUtc(today, diff);
        cleaned = cleaned.replace(
          /\b(?:(?:on|for|by)\s+)?(?:(?:next|this)\s+)?(?:sunday|sun|monday|mon|tuesday|tue|wednesday|wed|thursday|thu|friday|fri|saturday|sat)\b/gi,
          ' '
        );
      }
    }

    cleaned = cleaned
      .replace(/\s+/g, ' ')
      .replace(/^[\s\-:–—]+|[\s\-:–—]+$/g, '')
      .trim();
    const title = (cleaned || segment.trim()).slice(0, 60).trim();
    if (!title) continue;

    const assigned = takeSlot(targetDate);
    if (!assigned) break;

    drafts.push({
      title,
      category: inferCategoryLocally(segment),
      date: assigned.date,
      slot: assigned.slot,
    });
  }

  return drafts;
}

export const QuickSketchModal: React.FC<QuickSketchModalProps> = ({
  isOpen,
  onClose,
  today,
  openSlots,
  quarterGoals,
  onCommitTasks,
}) => {
  const [note, setNote] = useState('');
  const [drafts, setDrafts] = useState<SketchDraft[]>([]);
  const [sketching, setSketching] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNote('');
      setDrafts([]);
      setError(null);
      setUsedFallback(false);
      setSketching(false);
      setCommitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSketch = async () => {
    const trimmed = note.trim();
    if (!trimmed) {
      setError('Jot down a quick note first.');
      return;
    }

    setSketching(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/sketch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          today,
          openSlots,
          quarterGoals,
        }),
      });

      if (res.status === 429) {
        setDrafts([]);
        setError('Too many sketch requests. Please wait a minute.');
        return;
      }

      if (!res.ok) {
        throw new Error('Sketch API unavailable');
      }

      const data = (await res.json()) as {
        drafts?: SketchDraft[];
        rejected?: boolean;
        reason?: string;
        usedFallback?: boolean;
      };
      if (!Array.isArray(data.drafts)) {
        throw new Error('Invalid sketch response');
      }

      if (data.rejected) {
        setDrafts([]);
        setUsedFallback(false);
        setError(
          data.reason ||
            "Quick-Sketch only schedules actionable tasks & plans — try something like 'Graph DP Tue & Thu, gym Sat'."
        );
        return;
      }

      setDrafts(data.drafts);
      setUsedFallback(Boolean(data.usedFallback));
      if (data.drafts.length === 0) {
        setError('No open slots available for these tasks.');
      }
    } catch {
      const localDrafts = parseSketchLocally(trimmed, today, openSlots);
      setDrafts(localDrafts);
      setUsedFallback(true);
      if (localDrafts.length === 0) {
        setError('No open slots available for these tasks.');
      }
    } finally {
      setSketching(false);
    }
  };

  const handleCycleCategory = (index: number) => {
    setDrafts((prev) =>
      prev.map((draft, i) => {
        if (i !== index) return draft;
        const currentIdx = CATEGORIES.indexOf(draft.category);
        const nextCategory = CATEGORIES[(currentIdx + 1) % CATEGORIES.length];
        return { ...draft, category: nextCategory };
      })
    );
  };

  const handleUpdateTitle = (index: number, title: string) => {
    setDrafts((prev) =>
      prev.map((draft, i) => (i === index ? { ...draft, title: title.slice(0, 60) } : draft))
    );
  };

  const handleRemoveDraft = (index: number) => {
    setDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCommit = async () => {
    const validDrafts = drafts
      .map((d) => ({ ...d, title: d.title.trim() }))
      .filter((d) => d.title.length > 0);
    if (validDrafts.length === 0) return;

    setCommitting(true);
    setError(null);
    try {
      await onCommitTasks(validDrafts);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to ink tasks onto calendar.');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="quick-sketch-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4"
        >
          <motion.div
            key="quick-sketch-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-sketch-heading"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[var(--bg-elevated)] border-[1.5px] border-[var(--ink-primary)] sketch-radius-lg sketch-shadow p-6 text-[var(--ink-primary)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--rule-subtle)] pb-4">
              <div>
                <p className="font-hand text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Cmd+K · Batch Capture
                </p>
                <h2
                  id="quick-sketch-heading"
                  className="mt-1 flex items-center gap-2 font-hand text-xl font-semibold text-[var(--ink-primary)]"
                >
                  <Sparkles className="h-5 w-5 text-[var(--accent)]" />
                  Quick-Sketch
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="sketch-radius-0 p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="quick-sketch-input"
                    className="font-hand text-sm font-medium text-[var(--ink-secondary)]"
                  >
                    Jot down tasks for the week
                  </label>
                  <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                    {note.length}/300
                  </span>
                </div>
                <textarea
                  id="quick-sketch-input"
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 300))}
                  placeholder="e.g. Ship auth PR today, gym tomorrow, read Rust book on Fri"
                  rows={3}
                  maxLength={300}
                  className="mt-1.5 w-full sketch-radius-0 border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                />
                {quarterGoals.length > 0 && (
                  <p className="mt-1.5 truncate text-xs text-[var(--ink-muted)]">
                    Quarter focus: {quarterGoals.join(' · ')}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                  Today: {today}
                  {usedFallback && drafts.length > 0 ? ' · Local sketch' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleSketch}
                  disabled={sketching || !note.trim()}
                  className="sketch-radius-1 border-[1.5px] border-[var(--ink-primary)] bg-[var(--accent-soft)] px-4 py-1.5 font-hand text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
                >
                  {sketching ? 'Sketching...' : 'Sketch'}
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="sketch-radius-0 border border-[#C4455C]/50 bg-[#FADCE0]/50 px-3 py-2 text-xs text-[#8A293B] dark:bg-[#EB7C8D]/15 dark:text-[#F59CA9]"
                >
                  {error}
                </p>
              )}

              {drafts.length > 0 && (
                <div className="space-y-2 border-t border-[var(--rule-subtle)] pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-hand text-sm font-semibold text-[var(--ink-secondary)]">
                      Drafts ({drafts.length})
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      Click pill to cycle category
                    </span>
                  </div>

                  <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {drafts.map((draft, idx) => {
                      const theme = CATEGORY_THEME[draft.category];
                      return (
                        <li
                          key={`${draft.date}-${draft.slot}-${idx}`}
                          className="flex flex-wrap items-center gap-2 sketch-radius-2 border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2"
                        >
                          <button
                            type="button"
                            onClick={() => handleCycleCategory(idx)}
                            aria-label={`Cycle category for ${draft.title}`}
                            className={`inline-flex items-center gap-1.5 sketch-radius-0 border px-2 py-0.5 text-xs font-medium transition-opacity hover:opacity-85 ${theme.bg} ${theme.border} ${theme.text}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                            {draft.category}
                          </button>

                          <input
                            type="text"
                            value={draft.title}
                            maxLength={60}
                            onChange={(e) => handleUpdateTitle(idx, e.target.value)}
                            aria-label={`Draft title ${idx + 1}`}
                            className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink-primary)] focus:outline-none"
                          />

                          <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
                            {draft.date} #{draft.slot}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveDraft(idx)}
                            aria-label={`Remove ${draft.title}`}
                            className="p-1 text-[var(--ink-muted)] transition-colors hover:text-[#C4455C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-[var(--rule-subtle)] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="sketch-radius-0 px-3 py-1.5 text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCommit}
                  disabled={committing || drafts.length === 0}
                  className="sketch-radius-1 border-[1.5px] border-[var(--ink-primary)] bg-[var(--ink-primary)] px-4 py-1.5 font-hand text-sm font-semibold text-[var(--bg-elevated)] transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {committing ? 'Inking...' : 'Ink onto calendar'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
