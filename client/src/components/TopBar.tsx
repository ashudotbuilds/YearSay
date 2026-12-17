import React from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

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
  onOpenSketch?: () => void;
  skinActive?: boolean;
  authControls?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  year,
  onYearChange,
  onJumpToCurrentWeek,
  progress,
  onOpenSketch,
  skinActive,
  authControls,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, progress.percentGone));

  const progressTrackPath =
    'M 3 2.5 Q 60 1.4 120 2.3 T 237 2.2 Q 238.5 6 237 9.6 Q 180 10.6 120 9.7 T 3 9.8 Q 1.5 6 3 2.5 Z';

  return (
    <header className="shrink-0 border-b border-[var(--rule-strong)] bg-[var(--bg-surface)]/95 px-3 py-2 sm:px-4">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-x-3 gap-y-2 lg:flex-nowrap">
        {/* Left: Brand mark + Year switcher + This week */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 pr-1">
            <img
              src={skinActive ? '/doomsday-logo.svg' : '/favicon.svg'}
              alt={skinActive ? 'YearSay Doomsday logo' : 'YearSay logo'}
              className={`h-8 w-8 shrink-0 ${
                skinActive ? 'drop-shadow-[0_0_6px_rgba(52,211,153,0.35)]' : ''
              }`}
            />
            <span className="font-hand hidden sm:inline text-base font-bold tracking-tight text-[var(--ink-primary)]">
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
            className="sketch-radius-0 sketch-shadow-sm font-hand whitespace-nowrap border border-[var(--rule-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
          >
            This week
          </button>
        </div>

        {/* Center: Week label + pen-hatched hand-drawn progress bar */}
        <div
          data-tour="topbar-progress"
          className="order-3 flex basis-full min-w-0 items-center gap-2 sm:order-none sm:basis-auto sm:flex-1 sm:max-w-md xl:max-w-xl sm:gap-2.5"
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

        {/* Right: Quick Sketch + Auth */}
        <div className="flex shrink-0 items-center gap-2">
          {onOpenSketch && (
            <button
              type="button"
              data-tour="quick-sketch"
              onClick={onOpenSketch}
              title="Quick Sketch (Ctrl+K / Cmd+K)"
              className="sketch-radius-0 sketch-shadow-sm font-hand inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 border border-[var(--accent)]/70 bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Sparkles className="h-3 w-3 text-[var(--accent)]" />
              <span>Quick Sketch</span>
              <kbd className="font-mono-tabular hidden sm:inline text-[9px] text-[var(--ink-muted)]">
                ⌘K
              </kbd>
            </button>
          )}
          {authControls}
        </div>
      </div>
    </header>
  );
};
