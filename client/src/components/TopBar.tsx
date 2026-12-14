import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LogIn, LogOut, Sparkles } from 'lucide-react';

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
}

export const TopBar: React.FC<TopBarProps> = ({
  year,
  onYearChange,
  onJumpToCurrentWeek,
  progress,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const clampedPercent = Math.min(100, Math.max(0, progress.percentGone));

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Left: Year switcher + This week */}
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/80 p-0.5">
            <button
              type="button"
              onClick={() => onYearChange(year - 1)}
              aria-label={`Previous year (${year - 1})`}
              className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[3.5rem] px-2 text-center text-sm font-semibold tabular-nums text-zinc-100">
              {year}
            </span>
            <button
              type="button"
              onClick={() => onYearChange(year + 1)}
              aria-label={`Next year (${year + 1})`}
              className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToCurrentWeek}
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
          >
            This week
          </button>
        </div>

        {/* Center: Week label, animated progress bar, days left & percent */}
        <div className="flex min-w-[220px] flex-1 max-w-md flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-medium text-zinc-200 tabular-nums">
              Week {progress.currentWeek} of {progress.totalWeeks}
            </span>
            <span className="tabular-nums">
              {progress.daysLeft} days left · {clampedPercent}% gone
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800"
            role="progressbar"
            aria-valuenow={clampedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Year progress"
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: `${clampedPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Right: Guest reminder pill + Auth status */}
        <div className="flex items-center gap-2.5">
          {!user ? (
            <>
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 transition-colors hover:border-amber-500/40 hover:bg-amber-500/15 sm:inline-flex"
              >
                <Sparkles className="h-3 w-3" />
                <span>Guest mode · Sign in to save permanently</span>
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign in</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-zinc-300">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
