import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SpotlightTour, TourStep } from './SpotlightTour';

const sampleSteps: TourStep[] = [
  {
    id: 'step-1',
    target: '[data-tour="quarter-goals"]',
    title: 'Quarterly Goals',
    description: 'Set up to three focused goals for each quarter.',
  },
  {
    id: 'step-2',
    target: '[data-tour="week-grid"]',
    title: '52-Week Grid',
    description: 'Plan your year week by week in one view.',
  },
  {
    id: 'step-3',
    target: '[data-tour="missing-target"]',
    title: 'All Set',
    description: 'You are ready to start planning.',
  },
];

describe('SpotlightTour', () => {
  let targetOne: HTMLDivElement;
  let targetTwo: HTMLDivElement;

  beforeEach(() => {
    targetOne = document.createElement('div');
    targetOne.setAttribute('data-tour', 'quarter-goals');
    targetOne.getBoundingClientRect = () =>
      ({
        top: 100,
        left: 120,
        width: 200,
        height: 80,
        right: 320,
        bottom: 180,
        x: 120,
        y: 100,
        toJSON: () => {},
      }) as DOMRect;
    document.body.appendChild(targetOne);

    targetTwo = document.createElement('div');
    targetTwo.setAttribute('data-tour', 'week-grid');
    targetTwo.getBoundingClientRect = () =>
      ({
        top: 250,
        left: 80,
        width: 300,
        height: 150,
        right: 380,
        bottom: 400,
        x: 80,
        y: 250,
        toJSON: () => {},
      }) as DOMRect;
    document.body.appendChild(targetTwo);
  });

  afterEach(() => {
    targetOne.remove();
    targetTwo.remove();
  });

  it('does not render when isOpen is false', () => {
    render(<SpotlightTour isOpen={false} steps={sampleSteps} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders the first step with badge, title, description, spotlight ring, and disabled Back button', () => {
    render(<SpotlightTour isOpen={true} steps={sampleSteps} onClose={vi.fn()} />);

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('1 / 3')).toBeTruthy();
    expect(screen.getByText('Quarterly Goals')).toBeTruthy();
    expect(screen.getByText('Set up to three focused goals for each quarter.')).toBeTruthy();
    expect(screen.getByTestId('spotlight-ring')).toBeTruthy();

    const backButton = screen.getByRole('button', { name: 'Back' }) as HTMLButtonElement;
    expect(backButton.disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
  });

  it('steps Next and Back between steps', () => {
    render(<SpotlightTour isOpen={true} steps={sampleSteps} onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('2 / 3')).toBeTruthy();
    expect(screen.getByText('52-Week Grid')).toBeTruthy();

    const backButton = screen.getByRole('button', { name: 'Back' }) as HTMLButtonElement;
    expect(backButton.disabled).toBe(false);

    fireEvent.click(backButton);
    expect(screen.getByText('1 / 3')).toBeTruthy();
    expect(screen.getByText('Quarterly Goals')).toBeTruthy();
  });

  it('calls onClose when clicking Skip', () => {
    const onClose = vi.fn();
    render(<SpotlightTour isOpen={true} steps={sampleSteps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows Done on the final step, gracefully handles missing target, and calls onClose on Done', () => {
    const onClose = vi.fn();
    render(<SpotlightTour isOpen={true} steps={sampleSteps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('3 / 3')).toBeTruthy();
    expect(screen.getByText('All Set')).toBeTruthy();
    expect(screen.queryByTestId('spotlight-ring')).toBeNull();

    const doneButton = screen.getByRole('button', { name: 'Done' });
    fireEvent.click(doneButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when pressing Escape', () => {
    const onClose = vi.fn();
    render(<SpotlightTour isOpen={true} steps={sampleSteps} onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
