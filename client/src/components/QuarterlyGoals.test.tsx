import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuarterlyGoals } from './QuarterlyGoals';
import { QuarterlyGoal } from '../../../shared/types';

const sampleGoals: QuarterlyGoal[] = [
  { id: 'g1', year: 2026, quarter: 1, title: 'Ship MVP', completed: false },
  { id: 'g2', year: 2026, quarter: 1, title: 'Run 5k', completed: true },
  { id: 'g3', year: 2026, quarter: 2, title: 'Read 6 books', completed: false },
];

describe('QuarterlyGoals', () => {
  it('renders Q1, Q2, Q3, and Q4 sections', () => {
    render(
      <QuarterlyGoals
        year={2026}
        goals={sampleGoals}
        onAddGoal={vi.fn()}
        onToggleGoal={vi.fn()}
        onDeleteGoal={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: 'Q1' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Q2' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Q3' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Q4' })).toBeTruthy();
    expect(screen.getByText('Ship MVP')).toBeTruthy();
    expect(screen.getByText('Read 6 books')).toBeTruthy();
  });

  it('calls onAddGoal when submitting a new goal and clears the input', () => {
    const onAddGoal = vi.fn();
    render(
      <QuarterlyGoals
        year={2026}
        goals={sampleGoals}
        onAddGoal={onAddGoal}
        onToggleGoal={vi.fn()}
        onDeleteGoal={vi.fn()}
      />
    );

    const input = screen.getByLabelText('Add Q3 goal') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Learn Rust' } });
    fireEvent.click(screen.getByLabelText('Add goal to Q3'));

    expect(onAddGoal).toHaveBeenCalledTimes(1);
    expect(onAddGoal).toHaveBeenCalledWith(3, 'Learn Rust');
    expect(input.value).toBe('');
  });

  it('calls onToggleGoal when clicking a goal checkbox', () => {
    const onToggleGoal = vi.fn();
    render(
      <QuarterlyGoals
        year={2026}
        goals={sampleGoals}
        onAddGoal={vi.fn()}
        onToggleGoal={onToggleGoal}
        onDeleteGoal={vi.fn()}
      />
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Toggle Ship MVP' });
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(checkbox);

    expect(onToggleGoal).toHaveBeenCalledTimes(1);
    expect(onToggleGoal).toHaveBeenCalledWith('g1');
  });

  it('enforces max 3 goals per quarter by hiding the add input and showing 3/3 goals', () => {
    const fullQ1Goals: QuarterlyGoal[] = [
      { id: '1', year: 2026, quarter: 1, title: 'Goal 1', completed: false },
      { id: '2', year: 2026, quarter: 1, title: 'Goal 2', completed: false },
      { id: '3', year: 2026, quarter: 1, title: 'Goal 3', completed: true },
    ];

    render(
      <QuarterlyGoals
        year={2026}
        goals={fullQ1Goals}
        onAddGoal={vi.fn()}
        onToggleGoal={vi.fn()}
        onDeleteGoal={vi.fn()}
      />
    );

    expect(screen.getByText('3/3 goals')).toBeTruthy();
    expect(screen.queryByLabelText('Add Q1 goal')).toBeNull();
    expect(screen.getByLabelText('Add Q2 goal')).toBeTruthy();
  });
});
