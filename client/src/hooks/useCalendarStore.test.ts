// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCalendarStore } from './useCalendarStore';

describe('useCalendarStore (guest mode)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('performs guest CRUD for quarterly goals and persists to localStorage', async () => {
    const { result } = renderHook(() => useCalendarStore());

    expect(result.current.goals).toEqual([]);
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();

    let added = false;
    await act(async () => {
      added = await result.current.addGoal(2026, 1, 'Launch MVP');
    });
    expect(added).toBe(true);
    expect(result.current.goals).toHaveLength(1);
    expect(result.current.goals[0]).toMatchObject({
      year: 2026,
      quarter: 1,
      title: 'Launch MVP',
      completed: false,
    });

    const storedGoals = JSON.parse(localStorage.getItem('yearsay_goals') || '[]');
    expect(storedGoals).toHaveLength(1);

    const goalId = result.current.goals[0].id;
    await act(async () => {
      await result.current.toggleGoal(goalId);
    });
    expect(result.current.goals[0].completed).toBe(true);

    await act(async () => {
      await result.current.deleteGoal(goalId);
    });
    expect(result.current.goals).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem('yearsay_goals') || '[]')).toHaveLength(0);
  });

  it('enforces max 3 goals per (year, quarter)', async () => {
    const { result } = renderHook(() => useCalendarStore());

    await act(async () => {
      expect(await result.current.addGoal(2026, 2, 'Goal 1')).toBe(true);
      expect(await result.current.addGoal(2026, 2, 'Goal 2')).toBe(true);
      expect(await result.current.addGoal(2026, 2, 'Goal 3')).toBe(true);
    });
    expect(result.current.goals).toHaveLength(3);

    await act(async () => {
      expect(await result.current.addGoal(2026, 2, 'Goal 4')).toBe(false);
    });
    expect(result.current.goals).toHaveLength(3);

    // Different quarter should still be allowed
    await act(async () => {
      expect(await result.current.addGoal(2026, 3, 'Q3 Goal')).toBe(true);
    });
    expect(result.current.goals).toHaveLength(4);
  });

  it('performs guest CRUD for day tasks and persists to localStorage', async () => {
    const { result } = renderHook(() => useCalendarStore());

    await act(async () => {
      expect(await result.current.addTask('2026-04-10', 'Morning run', 'Health')).toBe(true);
    });
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0]).toMatchObject({
      date: '2026-04-10',
      title: 'Morning run',
      category: 'Health',
      slot: 1,
      completed: false,
    });

    const storedTasks = JSON.parse(localStorage.getItem('yearsay_tasks') || '[]');
    expect(storedTasks).toHaveLength(1);

    const taskId = result.current.tasks[0].id;
    await act(async () => {
      await result.current.toggleTask(taskId);
    });
    expect(result.current.tasks[0].completed).toBe(true);

    await act(async () => {
      await result.current.deleteTask(taskId);
    });
    expect(result.current.tasks).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem('yearsay_tasks') || '[]')).toHaveLength(0);
  });

  it('enforces max 2 tasks per date', async () => {
    const { result } = renderHook(() => useCalendarStore());

    await act(async () => {
      expect(await result.current.addTask('2026-05-01', 'Task 1', 'Work')).toBe(true);
      expect(await result.current.addTask('2026-05-01', 'Task 2', 'Learning')).toBe(true);
    });
    expect(result.current.tasks).toHaveLength(2);
    expect(result.current.tasks[0].slot).toBe(1);
    expect(result.current.tasks[1].slot).toBe(2);

    await act(async () => {
      expect(await result.current.addTask('2026-05-01', 'Task 3', 'Personal')).toBe(false);
    });
    expect(result.current.tasks).toHaveLength(2);

    // Different date should still be allowed
    await act(async () => {
      expect(await result.current.addTask('2026-05-02', 'Next day task', 'Travel')).toBe(true);
    });
    expect(result.current.tasks).toHaveLength(3);
  });
});
