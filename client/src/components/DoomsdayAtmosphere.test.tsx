// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DoomsdayAtmosphere } from './DoomsdayAtmosphere';

describe('DoomsdayAtmosphere', () => {
  it('renders nothing when active is false', () => {
    const { container } = render(<DoomsdayAtmosphere active={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders non-blocking decorative overlay when active is true', () => {
    render(<DoomsdayAtmosphere active={true} />);
    const overlay = screen.getByTestId('doomsday-atmosphere');

    expect(overlay).toBeTruthy();
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    expect(overlay.className).toContain('pointer-events-none');
  });
});
