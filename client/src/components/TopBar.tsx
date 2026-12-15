import React from 'react';
import { ChevronLeft, ChevronRight, HelpCircle, Moon, Sparkles, Sun } from 'lucide-react';

export interface YearProgress {
  currentWeek: number;
  totalWeeks: number;
  daysLeft: number;
  percentGone: number;
}

export interface TopBarUser {
  name: string;
  email: string;
}

export interface TopBarProps {
  year: number;
  onYearChange: (y: number) => void;
  onJumpToCurrentWeek: () => void;
  progress: YearProgress;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onStartTour: () => void;
  onOpenWhy: () => void;
  onOpenSketch?: () => void;
  authControls?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  year,
  onYearChange,
  onJumpToCurrentWeek,
  progress,
  theme,
  onToggleTheme,
  onStartTour,
  onOpenWhy,
  onOpenSketch,
  authControls,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, progress.percentGone));

  const progressTrackPath =
    'M 3 2.5 Q 60 1.4 120 2.3 T 237 2.2 Q 238.5 6 237 9.6 Q 180 10.6 120 9.7 T 3 9.8 Q 1.5 6 3 2.5 Z';

  return (
    <header className="shrink-0 border-b border-[var(--rule-strong)] bg-[var(--bg-surface)]/95 px-3 py-2 sm:px-4">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Left: Brand mark + Year switcher + This week */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex items-center gap-1.5 pr-1">
            <img
              src="/favicon.svg"
              alt="YearSay logo"
              className="h-6 w-6 shrink-0"
            />
            <span className="font-hand hidden sm:inline text-sm font-bold tracking-tight text-[var(--ink-primary)]">
              YearSay
            </span>
          </div>
          <div className="sketch-radius-0 sketch-shadow-sm flex items-center border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => onYearChange(year - 1)}
              aria-label={`Previous year (${year - 1})`}
              className="rounded p-1 text-[var(--ink-secondary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono-tabular min-w-[3rem] px-1.5 text-center text-xs font-semibold text-[var(--ink-primary)]">
              {year}
            </span>
            <button
              type="button"
              onClick={() => onYearChange(year + 1)}
              aria-label={`Next year (${year + 1})`}
              className="rounded p-1 text-[var(--ink-secondary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToCurrentWeek}
            className="sketch-radius-0 sketch-shadow-sm font-hand border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
          >
            This week
          </button>
        </div>

        {/* Center: Week label + pen-hatched hand-drawn progress bar */}
        <div
          data-tour="topbar-progress"
          className="order-3 flex basis-full min-w-0 items-center gap-2.5 sm:order-none sm:basis-auto sm:flex-1 sm:max-w-xl sm:gap-3"
        >
          <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-[var(--ink-primary)]">
            Week {progress.currentWeek} of {progress.totalWeeks}
          </span>
          <div
            className="flex-1 min-w-[3rem] text-[var(--ink-primary)]"
            role="progressbar"
            aria-valuenow={clampedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Year progress"
          >
            <svg
              viewBox="0 0 240 12"
              preserveAspectRatio="none"
              className="block h-3 w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="ink-hatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(32)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeOpacity="0.85"
                  />
                  <line
                    x1="3"
                    y1="0"
                    x2="3"
                    y2="6"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    strokeOpacity="0.45"
                  />
                </pattern>
                <clipPath id="progress-track-clip">
                  <path d={progressTrackPath} />
                </clipPath>
              </defs>
              <path d={progressTrackPath} fill="var(--bg-elevated)" />
              <g clipPath="url(#progress-track-clip)">
                <rect
                  x="0"
                  y="0"
                  width="240"
                  height="12"
                  fill="url(#ink-hatch)"
                  style={{
                    transform: `scaleX(${clampedPercent / 100})`,
                    transformOrigin: 'left center',
                    transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </g>
              <path
                d={progressTrackPath}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="font-mono-tabular hidden shrink-0 text-[11px] text-[var(--ink-secondary)] md:inline">
            {progress.daysLeft} days left · {clampedPercent}% gone
          </span>
        </div>

        {/* Right: Quick Sketch + Why YearSay + Quick tour + Theme toggle + Auth */}
        <div className="flex min-w-0 items-center gap-2">
          {onOpenSketch && (
            <button
              type="button"
              data-tour="quick-sketch"
              onClick={onOpenSketch}
              title="Quick Sketch (Ctrl+K / Cmd+K)"
              className="sketch-radius-0 sketch-shadow-sm font-hand inline-flex items-center gap-1.5 border border-[var(--accent)]/70 bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Sparkles className="h-3 w-3 text-[var(--accent)]" />
              <span>Quick Sketch</span>
              <kbd className="font-mono-tabular hidden sm:inline text-[9px] text-[var(--ink-muted)]">
                ⌘K
              </kbd>
            </button>
          )}
          <div data-tour="topbar-actions" className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenWhy}
              className="sketch-radius-0 sketch-shadow-sm font-hand border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              Why YearSay?
            </button>
            <button
              type="button"
              onClick={onStartTour}
              aria-label="Start walkthrough"
              title="Quick tour"
              className="sketch-radius-1 sketch-shadow-sm border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-1.5 text-[var(--ink-secondary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="sketch-radius-1 sketch-shadow-sm border border-[var(--rule-strong)] bg-[var(--bg-elevated)] p-1.5 text-[var(--ink-secondary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            {authControls}
          </div>
        </div>
      </div>
    </header>
  );
};
