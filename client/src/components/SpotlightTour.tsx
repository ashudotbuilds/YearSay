import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface TourStep {
  id: string;
  target: string;
  title: string;
  description: string;
}

export interface SpotlightTourProps {
  isOpen: boolean;
  steps: TourStep[];
  onClose: () => void;
}

const SPOTLIGHT_PADDING = 6;
const CARD_GAP = 12;
const VIEWPORT_MARGIN = 16;
const DEFAULT_CARD_WIDTH = 320;
const DEFAULT_CARD_HEIGHT = 180;

interface CardPosition {
  top: number;
  left: number;
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function computeCardPosition(
  targetRect: DOMRect | null,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number,
  viewportHeight: number
): CardPosition {
  const maxLeft = Math.max(VIEWPORT_MARGIN, viewportWidth - cardWidth - VIEWPORT_MARGIN);
  const maxTop = Math.max(VIEWPORT_MARGIN, viewportHeight - cardHeight - VIEWPORT_MARGIN);

  if (!targetRect) {
    return {
      left: clamp((viewportWidth - cardWidth) / 2, VIEWPORT_MARGIN, maxLeft),
      top: clamp((viewportHeight - cardHeight) / 2, VIEWPORT_MARGIN, maxTop),
    };
  }

  const preferredLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
  const left = clamp(preferredLeft, VIEWPORT_MARGIN, maxLeft);

  const belowTop = targetRect.bottom + SPOTLIGHT_PADDING + CARD_GAP;
  const aboveTop = targetRect.top - SPOTLIGHT_PADDING - CARD_GAP - cardHeight;

  let top: number;
  if (belowTop + cardHeight + VIEWPORT_MARGIN <= viewportHeight) {
    top = belowTop;
  } else if (aboveTop >= VIEWPORT_MARGIN) {
    top = aboveTop;
  } else {
    top = clamp(belowTop, VIEWPORT_MARGIN, maxTop);
  }

  return { top, left };
}

export const SpotlightTour: React.FC<SpotlightTourProps> = ({ isOpen, steps, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cardPosition, setCardPosition] = useState<CardPosition>({
    top: VIEWPORT_MARGIN,
    left: VIEWPORT_MARGIN,
  });

  // Reset to first step whenever tour opens
  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  const activeStep = steps[stepIndex];

  const measureTarget = useCallback(() => {
    if (!isOpen || !activeStep) {
      setTargetRect(null);
      return;
    }

    try {
      const el = document.querySelector(activeStep.target);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      } else {
        setTargetRect(null);
      }
    } catch {
      setTargetRect(null);
    }
  }, [isOpen, activeStep]);

  useLayoutEffect(() => {
    measureTarget();
  }, [measureTarget]);

  useEffect(() => {
    if (!isOpen) return;

    const handleUpdate = () => measureTarget();
    window.addEventListener('resize', handleUpdate);
    window.addEventListener('scroll', handleUpdate, true);

    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('scroll', handleUpdate, true);
    };
  }, [isOpen, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const cardEl = cardRef.current;
    const cardWidth = cardEl?.offsetWidth || DEFAULT_CARD_WIDTH;
    const cardHeight = cardEl?.offsetHeight || DEFAULT_CARD_HEIGHT;

    setCardPosition(
      computeCardPosition(
        targetRect,
        cardWidth,
        cardHeight,
        window.innerWidth,
        window.innerHeight
      )
    );
  }, [isOpen, targetRect, stepIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || steps.length === 0 || !activeStep) {
    return null;
  }

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;

  const handleBack = () => {
    if (!isFirstStep) {
      setStepIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (isLastStep) {
      onClose();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tour step ${stepIndex + 1} of ${steps.length}: ${activeStep.title}`}
      className={`fixed inset-0 z-50 ${targetRect ? '' : 'bg-black/55'}`}
    >
      {targetRect && (
        <div
          data-testid="spotlight-ring"
          aria-hidden="true"
          className="pointer-events-none fixed border-2 border-[var(--accent)] rounded-md transition-all duration-200"
          style={{
            top: targetRect.top - SPOTLIGHT_PADDING,
            left: targetRect.left - SPOTLIGHT_PADDING,
            width: targetRect.width + SPOTLIGHT_PADDING * 2,
            height: targetRect.height + SPOTLIGHT_PADDING * 2,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
          }}
        />
      )}

      <div
        ref={cardRef}
        data-testid="spotlight-card"
        style={{
          top: cardPosition.top,
          left: cardPosition.left,
        }}
        className="fixed z-10 w-80 max-w-[calc(100vw-2rem)] bg-[var(--bg-elevated)] border-[1.5px] border-[var(--ink-primary)] sketch-radius-lg sketch-shadow p-4 text-[var(--ink-primary)]"
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono-tabular text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
            {stepIndex + 1} / {steps.length}
          </span>
        </div>

        <h3 className="font-hand text-base font-semibold text-[var(--ink-primary)]">
          {activeStep.title}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
          {activeStep.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            Skip
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              disabled={isFirstStep}
              className="px-2.5 py-1 text-xs font-medium rounded border border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="px-3 py-1 text-xs font-semibold rounded bg-[var(--accent)] text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isLastStep ? 'Done' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
