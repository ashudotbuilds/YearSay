import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, Category, DayTask } from '../../shared/types';
import { useCalendarStore } from './hooks/useCalendarStore';
import { getYearProgress, getYearQuarters } from './utils/calendar';
import { TopBar } from './components/TopBar';
import { QuarterlyGoals } from './components/QuarterlyGoals';
import { CategoryFilter } from './components/CategoryFilter';
import { QuarterGrid } from './components/QuarterGrid';
import { DayTaskModal } from './components/DayTaskModal';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('yearsay_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });
  const [activeCategories, setActiveCategories] = useState<Set<Category>>(
    () => new Set(CATEGORIES)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('yearsay_theme', theme);
  }, [theme]);

  const {
    goals,
    tasks,
    user,
    addGoal,
    toggleGoal,
    deleteGoal,
    addTask,
    toggleTask,
    deleteTask,
    login,
    register,
    logout,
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

  const handleJumpToCurrentWeek = () => {
    setYear(currentYear);
  };

  const selectedDateTasks = useMemo(
    () => (selectedDate ? tasksByDate[selectedDate] ?? [] : []),
    [tasksByDate, selectedDate]
  );

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#09090b] dark:text-zinc-100 2xl:h-screen 2xl:overflow-hidden">
      <TopBar
        year={year}
        onYearChange={setYear}
        onJumpToCurrentWeek={handleJumpToCurrentWeek}
        progress={progress}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={logout}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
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

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={async (email, password) => {
          await login(email, password);
          setAuthOpen(false);
        }}
        onRegister={async (name, email, password) => {
          await register(name, email, password);
          setAuthOpen(false);
        }}
      />
    </div>
  );
}
