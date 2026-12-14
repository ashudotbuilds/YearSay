import { useState, useEffect, useCallback } from 'react';
import type { DayTask, QuarterlyGoal, User, Category, AuthResponse } from '../../../shared/types';

const GOALS_KEY = 'yearsay_goals';
const TASKS_KEY = 'yearsay_tasks';
const TOKEN_KEY = 'yearsay_token';
const USER_KEY = 'yearsay_user';

const MAX_GOALS_PER_QUARTER = 3;
const MAX_TASKS_PER_DAY = 2;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useCalendarStore() {
  const [token, setToken] = useState<string | null>(() => readStorage<string | null>(TOKEN_KEY, null));
  const [user, setUser] = useState<User | null>(() => readStorage<User | null>(USER_KEY, null));
  const [goals, setGoals] = useState<QuarterlyGoal[]>(() =>
    readStorage<QuarterlyGoal[]>(GOALS_KEY, [])
  );
  const [tasks, setTasks] = useState<DayTask[]>(() =>
    readStorage<DayTask[]>(TASKS_KEY, [])
  );

  // Persist guest data to localStorage when not authenticated
  useEffect(() => {
    if (!token) {
      writeStorage(GOALS_KEY, goals);
    }
  }, [goals, token]);

  useEffect(() => {
    if (!token) {
      writeStorage(TASKS_KEY, tasks);
    }
  }, [tasks, token]);

  // Fetch remote data when token is present
  useEffect(() => {
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };
    let cancelled = false;

    Promise.all([
      fetch('/api/goals', { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch('/api/tasks', { headers }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([remoteGoals, remoteTasks]) => {
        if (cancelled) return;
        if (Array.isArray(remoteGoals)) setGoals(remoteGoals);
        if (Array.isArray(remoteTasks)) setTasks(remoteTasks);
      })
      .catch(() => {
        // Keep existing state on network failure
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const addGoal = useCallback(
    async (year: number, quarter: 1 | 2 | 3 | 4, title: string): Promise<boolean> => {
      const existing = goals.filter((g) => g.year === year && g.quarter === quarter);
      if (existing.length >= MAX_GOALS_PER_QUARTER) {
        return false;
      }

      const newGoal: QuarterlyGoal = {
        id: generateId(),
        year,
        quarter,
        title,
        completed: false,
      };

      if (!token) {
        setGoals((prev) => {
          const count = prev.filter((g) => g.year === year && g.quarter === quarter).length;
          if (count >= MAX_GOALS_PER_QUARTER) return prev;
          return [...prev, newGoal];
        });
        return true;
      }

      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ year, quarter, title }),
      });

      if (!res.ok) return false;
      const created: QuarterlyGoal = await res.json();
      setGoals((prev) => [...prev, created]);
      return true;
    },
    [goals, token]
  );

  const toggleGoal = useCallback(
    async (id: string): Promise<void> => {
      const target = goals.find((g) => g.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, completed: nextCompleted } : g))
      );

      if (token) {
        await fetch(`/api/goals/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ completed: nextCompleted }),
        });
      }
    },
    [goals, token]
  );

  const deleteGoal = useCallback(
    async (id: string): Promise<void> => {
      setGoals((prev) => prev.filter((g) => g.id !== id));

      if (token) {
        await fetch(`/api/goals/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    },
    [token]
  );

  const addTask = useCallback(
    async (date: string, title: string, category: Category): Promise<boolean> => {
      const existing = tasks.filter((t) => t.date === date);
      if (existing.length >= MAX_TASKS_PER_DAY) {
        return false;
      }

      const slot: 1 | 2 = existing.some((t) => t.slot === 1) ? 2 : 1;
      const newTask: DayTask = {
        id: generateId(),
        date,
        title,
        category,
        slot,
        completed: false,
      };

      if (!token) {
        setTasks((prev) => {
          const dayTasks = prev.filter((t) => t.date === date);
          if (dayTasks.length >= MAX_TASKS_PER_DAY) return prev;
          const computedSlot: 1 | 2 = dayTasks.some((t) => t.slot === 1) ? 2 : 1;
          return [...prev, { ...newTask, slot: computedSlot }];
        });
        return true;
      }

      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ date, title, category, slot }),
      });

      if (!res.ok) return false;
      const created: DayTask = await res.json();
      setTasks((prev) => [...prev, created]);
      return true;
    },
    [tasks, token]
  );

  const toggleTask = useCallback(
    async (id: string): Promise<void> => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
      );

      if (token) {
        await fetch(`/api/tasks/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ completed: nextCompleted }),
        });
      }
    },
    [tasks, token]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      setTasks((prev) => prev.filter((t) => t.id !== id));

      if (token) {
        await fetch(`/api/tasks/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    },
    [token]
  );

  const syncGuestData = useCallback(
    async (authToken: string): Promise<void> => {
      const guestGoals = readStorage<QuarterlyGoal[]>(GOALS_KEY, []);
      const guestTasks = readStorage<DayTask[]>(TASKS_KEY, []);

      if (guestGoals.length === 0 && guestTasks.length === 0) return;

      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ goals: guestGoals, tasks: guestTasks }),
      });

      if (res.ok) {
        localStorage.removeItem(GOALS_KEY);
        localStorage.removeItem(TASKS_KEY);
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) return false;
      const data: AuthResponse = await res.json();
      writeStorage(TOKEN_KEY, data.token);
      writeStorage(USER_KEY, data.user);
      await syncGuestData(data.token);
      setToken(data.token);
      setUser(data.user);
      return true;
    },
    [syncGuestData]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) return false;
      const data: AuthResponse = await res.json();
      writeStorage(TOKEN_KEY, data.token);
      writeStorage(USER_KEY, data.user);
      await syncGuestData(data.token);
      setToken(data.token);
      setUser(data.user);
      return true;
    },
    [syncGuestData]
  );

  const logout = useCallback((): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setGoals([]);
    setTasks([]);
  }, []);

  return {
    goals,
    tasks,
    user,
    token,
    addGoal,
    toggleGoal,
    deleteGoal,
    addTask,
    toggleTask,
    deleteTask,
    login,
    register,
    logout,
  };
}
