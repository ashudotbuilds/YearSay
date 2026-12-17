// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BottomCapsule } from './BottomCapsule';

describe('BottomCapsule', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts collapsed and expands to reveal theme, skin, sound, tour, and why controls', () => {
    const onToggleTheme = vi.fn();
    const onToggleSkin = vi.fn();
    const onToggleSound = vi.fn();
    const onStartTour = vi.fn();
    const onOpenWhy = vi.fn();

    render(
      <BottomCapsule
        theme="dark"
        onToggleTheme={onToggleTheme}
        skinAvailable={true}
        skinActive={true}
        onToggleSkin={onToggleSkin}
        soundEnabled={false}
        onToggleSound={onToggleSound}
        onStartTour={onStartTour}
        onOpenWhy={onOpenWhy}
      />
    );

    const expandBtn = screen.getByRole('button', { name: 'Expand controls capsule' });
    expect(expandBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: 'Disable Doomsday skin' })).toBeNull();

    fireEvent.click(expandBtn);

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Disable Doomsday skin' }));
    expect(onToggleSkin).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Enable sound' }));
    expect(onToggleSound).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Start walkthrough' }));
    expect(onStartTour).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Why YearSay?' }));
    expect(onOpenWhy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Collapse controls capsule' }));
    expect(screen.getByRole('button', { name: 'Expand controls capsule' })).toBeTruthy();
  });
});
