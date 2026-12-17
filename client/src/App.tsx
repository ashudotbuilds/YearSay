import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, Category, DayTask } from '../../shared/types';
import { useCalendarStore } from './hooks/useCalendarStore';
import { getYearProgress, getYearQuarters } from './utils/calendar';
import { TopBar } from './components/TopBar';
import { QuarterlyGoals } from './components/QuarterlyGoals';
import { CategoryFilter } from './components/CategoryFilter';
import { QuarterGrid } from './components/QuarterGrid';
import { DayTaskModal } from './components/DayTaskModal';
import { SpotlightTour, TourStep } from './components/SpotlightTour';
import { WhyYearSayModal } from './components/WhyYearSayModal';
import { QuickSketchModal } from './components/QuickSketchModal';
import { DoomsdayAtmosphere } from './components/DoomsdayAtmosphere';
import { BottomCapsule } from './components/BottomCapsule';
import { useSeasonalSkin } from './hooks/useSeasonalSkin';
import { useDoomsdaySound } from './hooks/useDoomsdaySound';

const TOUR_STEPS: TourStep[] = [
  {
    id: 'topbar-progress',
    target: '[data-tour="topbar-progress"]',
    title: 'Year progress & runway',
    description:
      'Track the current week (W1–W53), days left in the year, and overall pace at a glance.',
  },
  {
    id: 'quick-sketch',
    target: '[data-tour="quick-sketch"]',
    title: 'AI Quick-Sketch (⌘K)',
    description:
      'Jot tasks in plain English like "System design sat & sun" or "Gym mon & thu" — AI splits, categorizes, and previews them before inking.',
  },
  {
    id: 'quarter-goals',
    target: '[data-tour="quarter-goals"]',
    title: '4 × 3 Quarterly goals',
    description:
      'Cap each quarter at 3 focused goals so you can pace big skills (like 2 quarters for Web Dev, 1 for DSA) without burnout.',
  },
  {
    id: 'category-filter',
    target: '[data-tour="category-filter"]',
    title: 'Category markers',
    description:
      'Toggle Work, Learning, Health, Travel, or Personal markers to highlight what matters across your entire year.',
  },
  {
    id: 'quarter-grid',
    target: '[data-tour="quarter-grid"]',
    title: 'Full-year canvas & daily slots',
    description:
      'See all 4 quarters with remaining days per quarter, and click any day cell to add up to 2 key tasks.',
  },
  {
    id: 'topbar-actions',
    target: '[data-tour="topbar-actions"]',
    title: 'Controls, theme & Why YearSay?',
    description:
      'Use the bottom Controls capsule anytime to toggle Light/Dark mode, seasonal Doomsday skin, sound, or read Why YearSay?.',
  },
];

export interface AppProps {
  getToken?: () => Promise<string | null>;
  isSignedIn?: boolean;
  authControls?: React.ReactNode;
}

export default function App({ getToken, isSignedIn, authControls }: AppProps = {}) {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [whyOpen, setWhyOpen] = useState(false);
  const [sketchOpen, setSketchOpen] = useState(false);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('yearsay_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
      return 'light';
    }
    return 'dark';
  });
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return !localStorage.getItem('yearsay_tour_done');
    }
    return false;
  });
  const [activeCategories, setActiveCategories] = useState<Set<Category>>(
    () => new Set(CATEGORIES)
  );
  const { skinAvailable, skinActive, toggleSkin } = useSeasonalSkin();
  const { soundEnabled, toggleSound, playClick, playStamp } = useDoomsdaySound(skinActive);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem('yearsay_theme');
      if (saved !== 'light' && saved !== 'dark') {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const {
    goals,
    tasks,
    addGoal,
    toggleGoal,
    deleteGoal,
    addTask,
    addTasksBatch,
    toggleTask,
    deleteTask,
  } = useCalendarStore({ getToken, isSignedIn });

  const quarters = useMemo(() => getYearQuarters(year), [year]);
  const progress = useMemo(() => getYearProgress(year), [year]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, DayTask[]> = {};
    for (const task of tasks) {
      if (!map[task.date]) map[task.date] = [];
      map[task.date].push(task);
    }
    return map;
  }, [tasks]);

  const handleToggleCategory = (cat: Category) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleToggleTheme = () => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('yearsay_theme', next);
      return next;
    });
  };

  const handleCloseTour = () => {
    localStorage.setItem('yearsay_tour_done', '1');
    setTourOpen(false);
  };

  const handleJumpToCurrentWeek = () => {
    setYear(currentYear);
  };

  useEffect(() => {
    const key = 'yearsay_visitor_id';
    let visitorId = localStorage.getItem(key);
    if (!visitorId) {
      visitorId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(key, visitorId);
    }

    fetch('/api/visitors/hit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (typeof data?.count === 'number') {
          setVisitorCount(data.count);
        }
      })
      .catch(() => {
        // Ignore network errors when backend is offline
      });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSketchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const todayStr = useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const openSlots = useMemo(() => {
    const slots: Array<{ date: string; freeSlots: (1 | 2)[] }> = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const existing = tasksByDate[date] ?? [];
      const used = new Set(existing.map((t) => t.slot));
      const freeSlots: (1 | 2)[] = [];
      if (!used.has(1)) freeSlots.push(1);
      if (!used.has(2)) freeSlots.push(2);
      if (freeSlots.length > 0) slots.push({ date, freeSlots });
    }
    return slots;
  }, [tasksByDate]);

  const activeQuarterGoals = useMemo(() => {
    const currentQ = (Math.floor(new Date().getMonth() / 3) + 1) as 1 | 2 | 3 | 4;
    return goals
      .filter((g) => g.year === year && g.quarter === currentQ && !g.completed)
      .map((g) => g.title);
  }, [goals, year]);

  const selectedDateTasks = useMemo(
    () => (selectedDate ? tasksByDate[selectedDate] ?? [] : []),
    [tasksByDate, selectedDate]
  );

  return (
    <div className="flex min-h-screen flex-col text-[var(--ink-primary)] transition-colors 2xl:h-screen 2xl:overflow-hidden">
      <DoomsdayAtmosphere active={skinActive} />
      <TopBar
        year={year}
        onYearChange={(nextYear) => {
          playClick();
          setYear(nextYear);
        }}
        onJumpToCurrentWeek={() => {
          playClick();
          handleJumpToCurrentWeek();
        }}
        progress={progress}
        onOpenSketch={() => setSketchOpen(true)}
        skinActive={skinActive}
        authControls={authControls}
      />

      <div className="mx-auto flex w-full max-w-[1800px] flex-1 min-h-0 flex-col gap-4 p-3 sm:p-4 lg:flex-row 2xl:p-3">
        <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-72 2xl:min-h-0 2xl:overflow-y-auto">
          <QuarterlyGoals
            year={year}
            goals={goals}
            onAddGoal={(quarter, title) => {
              void addGoal(year, quarter, title);
            }}
            onToggleGoal={(id) => {
              playStamp();
              void toggleGoal(id);
            }}
            onDeleteGoal={(id) => {
              void deleteGoal(id);
            }}
          />
          <CategoryFilter
            activeCategories={activeCategories}
            onToggle={handleToggleCategory}
          />
        </aside>

        <main className="flex-1 min-w-0 min-h-0">
          <QuarterGrid
            year={year}
            quarters={quarters}
            tasksByDate={tasksByDate}
            activeCategories={activeCategories}
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              playClick();
              setSelectedDate(date);
            }}
          />
        </main>
      </div>

      <footer className="shrink-0 border-t border-[var(--rule-subtle)] px-4 py-1.5 text-center text-[11px] text-[var(--ink-muted)]">
        Built by{' '}
        <a
          href="https://ashulabs.tech"
          target="_blank"
          rel="noopener noreferrer"
          className="font-hand marker-hover font-medium text-[var(--ink-primary)] underline decoration-[var(--rule-strong)] underline-offset-2 transition-colors hover:text-[var(--accent)]"
        >
          Ashutosh Singh
        </a>
        {visitorCount !== null && (
          <span className="font-mono-tabular ml-2 text-[var(--ink-muted)]">
            · {visitorCount.toLocaleString()} {visitorCount === 1 ? 'visitor' : 'visitors'}
          </span>
        )}
      </footer>

      <DayTaskModal
        selectedDate={selectedDate}
        tasks={selectedDateTasks}
        onClose={() => setSelectedDate(null)}
        onAddTask={async (date, title, category) => {
          await addTask(date, title, category);
        }}
        onToggleTask={(task) => {
          playStamp();
          void toggleTask(task.id);
        }}
        onDeleteTask={(id) => {
          void deleteTask(id);
        }}
      />

      <SpotlightTour
        isOpen={tourOpen}
        steps={TOUR_STEPS}
        onClose={handleCloseTour}
      />

      <WhyYearSayModal
        isOpen={whyOpen}
        onClose={() => setWhyOpen(false)}
        onStartTour={() => setTourOpen(true)}
      />

      <QuickSketchModal
        isOpen={sketchOpen}
        onClose={() => setSketchOpen(false)}
        today={todayStr}
        openSlots={openSlots}
        quarterGoals={activeQuarterGoals}
        onCommitTasks={async (drafts) => {
          await addTasksBatch(drafts);
        }}
      />

      <BottomCapsule
        theme={theme}
        onToggleTheme={handleToggleTheme}
        skinAvailable={skinAvailable}
        skinActive={skinActive}
        onToggleSkin={toggleSkin}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onStartTour={() => setTourOpen(true)}
        onOpenWhy={() => setWhyOpen(true)}
        onPlayClick={playClick}
      />
    </div>
  );
}
