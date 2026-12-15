import { useState, useEffect, useCallback, useRef } from 'react';
import type { DayTask, QuarterlyGoal, User, Category, AuthResponse } from '../../../shared/types';

export interface UseCalendarStoreOptions {
  getToken?: () => Promise<string | null>;
  isSignedIn?: boolean;
}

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

export function useCalendarStore(options?: UseCalendarStoreOptions) {
  const getClerkToken = options?.getToken;
  const isClerkSignedIn = Boolean(options?.isSignedIn && getClerkToken);

  const [token, setToken] = useState<string | null>(() => readStorage<string | null>(TOKEN_KEY, null));
  const [user, setUser] = useState<User | null>(() => readStorage<User | null>(USER_KEY, null));
  const [goals, setGoals] = useState<QuarterlyGoal[]>(() =>
    readStorage<QuarterlyGoal[]>(GOALS_KEY, [])
  );
  const [tasks, setTasks] = useState<DayTask[]>(() =>
    readStorage<DayTask[]>(TASKS_KEY, [])
  );

  const isAuthenticated = Boolean(token || isClerkSignedIn);
  const wasClerkSignedInRef = useRef(isClerkSignedIn);

  const resolveToken = useCallback(async (): Promise<string | null> => {
    if (isClerkSignedIn && getClerkToken) {
      return getClerkToken();
    }
    return token;
  }, [isClerkSignedIn, getClerkToken, token]);

  // Persist guest data to localStorage when not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      writeStorage(GOALS_KEY, goals);
    }
  }, [goals, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      writeStorage(TASKS_KEY, tasks);
    }
  }, [tasks, isAuthenticated]);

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

  // Handle Clerk sign-in / sign-out transitions and remote data fetch
  useEffect(() => {
    if (!isClerkSignedIn || !getClerkToken) {
      if (wasClerkSignedInRef.current) {
        wasClerkSignedInRef.current = false;
        setGoals(readStorage<QuarterlyGoal[]>(GOALS_KEY, []));
        setTasks(readStorage<DayTask[]>(TASKS_KEY, []));
      }
      return;
    }

    wasClerkSignedInRef.current = true;
    let cancelled = false;

    (async () => {
      const authToken = await getClerkToken();
      if (!authToken || cancelled) return;

      await syncGuestData(authToken);
      if (cancelled) return;

      const headers = { Authorization: `Bearer ${authToken}` };
      const [remoteGoals, remoteTasks] = await Promise.all([
        fetch('/api/goals', { headers }).then((r) => (r.ok ? r.json() : [])),
        fetch('/api/tasks', { headers }).then((r) => (r.ok ? r.json() : [])),
      ]);
      if (cancelled) return;
      if (Array.isArray(remoteGoals)) setGoals(remoteGoals);
      if (Array.isArray(remoteTasks)) setTasks(remoteTasks);
    })().catch(() => {
      // Keep existing state on network failure
    });

    return () => {
      cancelled = true;
    };
  }, [isClerkSignedIn, getClerkToken, syncGuestData]);

  // Fetch remote data when legacy JWT token is present
  useEffect(() => {
    if (!token || isClerkSignedIn) return;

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
  }, [token, isClerkSignedIn]);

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

      if (!isAuthenticated) {
        setGoals((prev) => {
          const count = prev.filter((g) => g.year === year && g.quarter === quarter).length;
          if (count >= MAX_GOALS_PER_QUARTER) return prev;
          return [...prev, newGoal];
        });
        return true;
      }

      const authToken = await resolveToken();
      if (!authToken) return false;

      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ year, quarter, title }),
      });

      if (!res.ok) return false;
      const created: QuarterlyGoal = await res.json();
      setGoals((prev) => [...prev, created]);
      return true;
    },
    [goals, isAuthenticated, resolveToken]
  );

  const toggleGoal = useCallback(
    async (id: string): Promise<void> => {
      const target = goals.find((g) => g.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, completed: nextCompleted } : g))
      );

      if (isAuthenticated) {
        const authToken = await resolveToken();
        if (!authToken) return;
        await fetch(`/api/goals/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ completed: nextCompleted }),
        });
      }
    },
    [goals, isAuthenticated, resolveToken]
  );

  const deleteGoal = useCallback(
    async (id: string): Promise<void> => {
      setGoals((prev) => prev.filter((g) => g.id !== id));

      if (isAuthenticated) {
        const authToken = await resolveToken();
        if (!authToken) return;
        await fetch(`/api/goals/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      }
    },
    [isAuthenticated, resolveToken]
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

      if (!isAuthenticated) {
        setTasks((prev) => {
          const dayTasks = prev.filter((t) => t.date === date);
          if (dayTasks.length >= MAX_TASKS_PER_DAY) return prev;
          const computedSlot: 1 | 2 = dayTasks.some((t) => t.slot === 1) ? 2 : 1;
          return [...prev, { ...newTask, slot: computedSlot }];
        });
        return true;
      }

      const authToken = await resolveToken();
      if (!authToken) return false;

      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ date, title, category, slot }),
      });

      if (!res.ok) {
        console.error('[YearSay] Failed to create task:', res.status, await res.text());
        return false;
      }
      const created: DayTask = await res.json();
      setTasks((prev) => [...prev, created]);
      return true;
    },
    [tasks, isAuthenticated, resolveToken]
  );

  const addTasksBatch = useCallback(
    async (
      drafts: Array<{ date: string; title: string; category: Category; slot?: 1 | 2 }>
    ): Promise<boolean> => {
      if (drafts.length === 0) return true;

      if (!isAuthenticated) {
        setTasks((prev) => {
          const next = [...prev];
          for (const draft of drafts) {
            const dayTasks = next.filter((t) => t.date === draft.date);
            if (dayTasks.length >= MAX_TASKS_PER_DAY) continue;
            const slot: 1 | 2 = dayTasks.some((t) => t.slot === 1) ? 2 : 1;
            next.push({
              id: generateId(),
              date: draft.date,
              title: draft.title,
              category: draft.category,
              slot,
              completed: false,
            });
          }
          return next;
        });
        return true;
      }

      const authToken = await resolveToken();
      if (!authToken) return false;

      const res = await fetch('/api/tasks/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ tasks: drafts }),
      });

      if (!res.ok) {
        console.error('[YearSay] Batch task insert failed:', res.status, await res.text());
        return false;
      }
      const data = (await res.json()) as { tasks?: DayTask[] };
      if (Array.isArray(data.tasks)) {
        setTasks((prev) => [...prev, ...data.tasks!]);
      }
      return true;
    },
    [isAuthenticated, resolveToken]
  );

  const toggleTask = useCallback(
    async (id: string): Promise<void> => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
      );

      if (isAuthenticated) {
        const authToken = await resolveToken();
        if (!authToken) return;
        await fetch(`/api/tasks/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ completed: nextCompleted }),
        });
      }
    },
    [tasks, isAuthenticated, resolveToken]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      setTasks((prev) => prev.filter((t) => t.id !== id));

      if (isAuthenticated) {
        const authToken = await resolveToken();
        if (!authToken) return;
        await fetch(`/api/tasks/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      }
    },
    [isAuthenticated, resolveToken]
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
    addTasksBatch,
    toggleTask,
    deleteTask,
    login,
    register,
    logout,
  };
}
