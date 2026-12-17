import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  HelpCircle,
  Moon,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface BottomCapsuleProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  skinAvailable?: boolean;
  skinActive?: boolean;
  onToggleSkin?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onStartTour: () => void;
  onOpenWhy: () => void;
  onPlayClick?: () => void;
}

const CAPSULE_STORAGE_KEY = 'yearsay_capsule_expanded';

export const BottomCapsule: React.FC<BottomCapsuleProps> = ({
  theme,
  onToggleTheme,
  skinAvailable,
  skinActive,
  onToggleSkin,
  soundEnabled,
  onToggleSound,
  onStartTour,
  onOpenWhy,
  onPlayClick,
}) => {
  const [expanded, setExpanded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(CAPSULE_STORAGE_KEY) === 'true';
  });

  const handleToggleExpand = () => {
    onPlayClick?.();
    setExpanded((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem(CAPSULE_STORAGE_KEY, String(next));
      }
      return next;
    });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3">
      <motion.div
        data-tour="topbar-actions"
        layout
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="pointer-events-auto sketch-radius-lg sketch-shadow border border-[var(--rule-strong)] bg-[var(--bg-elevated)]/95 backdrop-blur-md"
      >
        <AnimatePresence initial={false}>
          {!expanded ? (
            <motion.button
              key="collapsed"
              type="button"
              onClick={handleToggleExpand}
              aria-expanded={false}
              aria-label="Expand controls capsule"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="font-hand">Controls</span>
              <ChevronUp className="h-3.5 w-3.5 opacity-70" />
            </motion.button>
          ) : (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 sm:gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  onPlayClick?.();
                  onToggleTheme();
                }}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="sketch-radius-0 inline-flex items-center gap-1.5 border border-[var(--rule-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </>
                )}
              </button>

              {skinAvailable && onToggleSkin && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayClick?.();
                    onToggleSkin();
                  }}
                  aria-label={skinActive ? 'Disable Doomsday skin' : 'Enable Doomsday skin'}
                  className={`sketch-radius-0 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 ${
                    skinActive
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--rule-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Doomsday</span>
                </button>
              )}

              {onToggleSound && (
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                  className={`sketch-radius-0 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 ${
                    soundEnabled
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--rule-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Sound ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Sound OFF</span>
                    </>
                  )}
                </button>
              )}

              <div className="mx-0.5 hidden h-4 w-px bg-[var(--rule-subtle)] sm:block" />

              <button
                type="button"
                onClick={() => {
                  onPlayClick?.();
                  onStartTour();
                }}
                aria-label="Start walkthrough"
                className="sketch-radius-0 inline-flex items-center gap-1 border border-[var(--rule-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onPlayClick?.();
                  onOpenWhy();
                }}
                className="sketch-radius-0 font-hand inline-flex items-center border border-[var(--rule-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
              >
                Why YearSay?
              </button>

              <button
                type="button"
                onClick={handleToggleExpand}
                aria-expanded={true}
                aria-label="Collapse controls capsule"
                title="Collapse"
                className="sketch-radius-0 ml-0.5 inline-flex items-center justify-center border border-[var(--rule-subtle)] bg-[var(--bg-surface)] p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
