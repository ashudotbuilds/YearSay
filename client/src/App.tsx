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

const TOUR_STEPS: TourStep[] = [
  {
    id: 'topbar-progress',
    target: '[data-tour="topbar-progress"]',
    title: 'Year progress at a glance',
    description:
      'Track the current week, days remaining, and how much of the year has passed.',
  },
  {
    id: 'quarter-goals',
    target: '[data-tour="quarter-goals"]',
    title: 'Quarterly goals',
    description:
      'Set up to three key goals per quarter and check them off as you make progress.',
  },
  {
    id: 'category-filter',
    target: '[data-tour="category-filter"]',
    title: 'Filter by category',
    description:
      'Toggle categories on or off to focus your calendar view on what matters right now.',
  },
  {
    id: 'quarter-grid',
    target: '[data-tour="quarter-grid"]',
    title: 'Full-year week grid',
    description:
      'See all four quarters together and click any day to add, complete, or manage tasks.',
  },
];

export default function App() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [whyOpen, setWhyOpen] = useState(false);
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
    toggleTask,
    deleteTask,
  } = useCalendarStore();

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

  const selectedDateTasks = useMemo(
    () => (selectedDate ? tasksByDate[selectedDate] ?? [] : []),
    [tasksByDate, selectedDate]
  );

  return (
    <div className="flex min-h-screen flex-col text-[var(--ink-primary)] transition-colors 2xl:h-screen 2xl:overflow-hidden">
      <TopBar
        year={year}
        onYearChange={setYear}
        onJumpToCurrentWeek={handleJumpToCurrentWeek}
        progress={progress}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onStartTour={() => setTourOpen(true)}
        onOpenWhy={() => setWhyOpen(true)}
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
            onSelectDate={setSelectedDate}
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
      </footer>

      <DayTaskModal
        selectedDate={selectedDate}
        tasks={selectedDateTasks}
        onClose={() => setSelectedDate(null)}
        onAddTask={async (date, title, category) => {
          await addTask(date, title, category);
        }}
        onToggleTask={(task) => {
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
    </div>
  );
}
