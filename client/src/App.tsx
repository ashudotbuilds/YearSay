import { useMemo, useState } from 'react';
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
  const [activeCategories, setActiveCategories] = useState<Set<Category>>(
    () => new Set(CATEGORIES)
  );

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
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <TopBar
        year={year}
        onYearChange={setYear}
        onJumpToCurrentWeek={handleJumpToCurrentWeek}
        progress={progress}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-6 max-w-[1800px] w-full mx-auto">
        <aside className="w-full lg:w-72 shrink-0 space-y-6">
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

        <main className="flex-1 min-w-0">
          <QuarterGrid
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
