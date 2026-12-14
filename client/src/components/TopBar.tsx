import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogIn, LogOut, Moon, Sun } from 'lucide-react';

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
  user: TopBarUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  year,
  onYearChange,
  onJumpToCurrentWeek,
  progress,
  user,
  onOpenAuth,
  onLogout,
  theme,
  onToggleTheme,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, progress.percentGone));

  return (
    <header className="shrink-0 border-b border-zinc-200 bg-white/95 px-3 py-2 sm:px-4 dark:border-zinc-800/80 dark:bg-[#09090b]/95">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Left: Year switcher + This week */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center rounded-md border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => onYearChange(year - 1)}
              aria-label={`Previous year (${year - 1})`}
              className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[3rem] px-1.5 text-center text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {year}
            </span>
            <button
              type="button"
              onClick={() => onYearChange(year + 1)}
              aria-label={`Next year (${year + 1})`}
              className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToCurrentWeek}
            className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-200/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            This week
          </button>
        </div>

        {/* Center: Week label + slim progress bar */}
        <div className="order-3 flex basis-full min-w-0 items-center gap-2.5 sm:order-none sm:basis-auto sm:flex-1 sm:max-w-xl sm:gap-3">
          <span className="shrink-0 text-[11px] font-medium tabular-nums text-zinc-700 dark:text-zinc-200">
            Week {progress.currentWeek} of {progress.totalWeeks}
          </span>
          <div
            className="h-1 flex-1 min-w-[3rem] overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
            role="progressbar"
            aria-valuenow={clampedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Year progress"
          >
            <motion.div
              className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
              initial={{ width: 0 }}
              animate={{ width: `${clampedPercent}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />
          </div>
          <span className="hidden shrink-0 text-[11px] tabular-nums text-zinc-500 md:inline dark:text-zinc-400">
            {progress.daysLeft} days left · {clampedPercent}% gone
          </span>
        </div>

        {/* Right: Theme toggle + Auth */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-md border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-200/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <LogOut className="h-3 w-3" />
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <LogIn className="h-3 w-3" />
              <span>Guest · Sign in to save</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
