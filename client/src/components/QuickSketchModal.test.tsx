import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QuickSketchModal } from './QuickSketchModal';

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  today: '2026-12-15',
  openSlots: [
    { date: '2026-12-15', freeSlots: [1, 2] as (1 | 2)[] },
    { date: '2026-12-16', freeSlots: [1, 2] as (1 | 2)[] },
  ],
  quarterGoals: ['Ship MVP', 'Run 5k'],
  onCommitTasks: vi.fn().mockResolvedValue(undefined),
};

describe('QuickSketchModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(<QuickSketchModal {...defaultProps} isOpen={false} />);
    expect(screen.queryByText('Quick-Sketch')).toBeNull();
  });

  it('calls /api/ai/sketch when Sketch is clicked and renders draft chips', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        usedFallback: false,
        drafts: [
          { title: 'Ship auth PR', category: 'Work', date: '2026-12-15', slot: 1 },
          { title: 'Morning run', category: 'Health', date: '2026-12-16', slot: 1 },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<QuickSketchModal {...defaultProps} />);

    const input = screen.getByLabelText('Jot down tasks for the week');
    fireEvent.change(input, { target: { value: 'Ship auth PR today, morning run tomorrow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sketch' }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Ship auth PR')).toBeTruthy();
      expect(screen.getByDisplayValue('Morning run')).toBeTruthy();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/ai/sketch');
  });

  it('falls back to local deterministic parser when /api/ai/sketch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));

    render(<QuickSketchModal {...defaultProps} />);

    const input = screen.getByLabelText('Jot down tasks for the week');
    fireEvent.change(input, { target: { value: 'Gym workout today, read Rust book tomorrow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sketch' }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Gym workout')).toBeTruthy();
      expect(screen.getByDisplayValue('read Rust book')).toBeTruthy();
    });

    expect(screen.getByText('Health')).toBeTruthy();
    expect(screen.getByText('Learning')).toBeTruthy();
  });

  it('cycles category pill, edits title, removes a draft, and commits remaining drafts', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));
    const onCommitTasks = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <QuickSketchModal
        {...defaultProps}
        onCommitTasks={onCommitTasks}
        onClose={onClose}
      />
    );

    const input = screen.getByLabelText('Jot down tasks for the week');
    fireEvent.change(input, { target: { value: 'Ship release today, call mom tomorrow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sketch' }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Ship release')).toBeTruthy();
    });

    // Cycle category on first draft: Work -> Learning
    const categoryPill = screen.getByRole('button', {
      name: 'Cycle category for Ship release',
    });
    expect(categoryPill.textContent).toContain('Work');
    fireEvent.click(categoryPill);
    expect(categoryPill.textContent).toContain('Learning');

    // Edit title on first draft
    const titleInput = screen.getByLabelText('Draft title 1');
    fireEvent.change(titleInput, { target: { value: 'Ship v2 release' } });

    // Remove second draft
    fireEvent.click(screen.getByRole('button', { name: 'Remove call mom' }));
    expect(screen.queryByDisplayValue('call mom')).toBeNull();

    // Commit
    fireEvent.click(screen.getByRole('button', { name: 'Ink onto calendar' }));

    await waitFor(() => {
      expect(onCommitTasks).toHaveBeenCalledTimes(1);
    });
    expect(onCommitTasks).toHaveBeenCalledWith([
      {
        title: 'Ship v2 release',
        category: 'Learning',
        date: '2026-12-15',
        slot: 1,
      },
    ]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
