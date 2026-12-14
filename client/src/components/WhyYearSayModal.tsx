import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Compass, Target, X } from 'lucide-react';

export interface WhyYearSayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTour: () => void;
}

export function WhyYearSayModal({
  isOpen,
  onClose,
  onStartTour,
}: WhyYearSayModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="why-yearsay-title"
            className="sketch-radius-lg sketch-shadow w-full max-w-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-elevated)] p-5 text-[var(--ink-primary)]"
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--rule-subtle)] pb-3">
              <div>
                <h2
                  id="why-yearsay-title"
                  className="font-hand text-lg font-bold text-[var(--ink-primary)]"
                >
                  Why YearSay instead of Google Calendar?
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  Having a say over your year — built for big, multi-month goals instead of daily meetings.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <div className="sketch-radius-0 grid grid-cols-1 gap-2.5 border border-[var(--rule-strong)] bg-[var(--bg-surface)] p-3 sm:grid-cols-2">
                <div>
                  <div className="font-hand mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    Google Calendar
                  </div>
                  <p>
                    Great for hour-by-hour meetings and isolated months—but easy to lose sight of the whole year.
                  </p>
                </div>
                <div className="border-t border-[var(--rule-subtle)] pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                  <div className="font-hand mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                    <Compass className="h-3.5 w-3.5" />
                    YearSay
                  </div>
                  <p className="text-[var(--ink-primary)]">
                    Shows all 52/53 weeks on one canvas so you can plan multi-quarter skills without burning out.
                  </p>
                </div>
              </div>

              <div className="sketch-radius-1 flex items-start gap-2.5 border border-[var(--rule-subtle)] bg-[var(--bg-surface)]/60 p-3">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-hand text-xs font-semibold text-[var(--ink-primary)]">
                    The 4 Quarters × 3 Goals Rule
                  </div>
                  <p className="mt-0.5">
                    Real skills don&apos;t fit in a single month—like{' '}
                    <span className="font-medium text-[var(--ink-primary)]">
                      2 quarters to learn Web Dev, 1 quarter to build projects, and 1 quarter for DSA
                    </span>
                    . Capping each quarter at 3 goals keeps you focused instead of trying to do 12 things at once.
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[var(--ink-muted)]">
                Every quarter also tracks exact <strong className="text-[var(--ink-secondary)]">weeks</strong> and{' '}
                <strong className="text-[var(--ink-secondary)]">days remaining</strong> so you always know your real runway.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--rule-subtle)] pt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartTour();
                }}
                className="sketch-radius-1 font-hand border border-[var(--rule-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                Take quick tour
              </button>
              <button
                type="button"
                onClick={onClose}
                className="sketch-radius-0 sketch-shadow-sm font-hand border border-[var(--ink-primary)] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[#111318] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px]"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
