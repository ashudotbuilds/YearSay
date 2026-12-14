import { useMemo } from 'react';
import rough from 'roughjs';

export interface SketchFrameProps {
  seed: number;
  roughness?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Deterministic Rough.js SVG border overlay (`viewBox="0 0 100 100" preserveAspectRatio="none"`).
 * Pure math via rough.generator() — safe in React 18 Strict Mode & Vitest jsdom.
 */
export function SketchFrame({
  seed,
  roughness = 1.25,
  strokeWidth = 1.4,
  className = '',
}: SketchFrameProps) {
  const paths = useMemo(() => {
    const gen = rough.generator();
    const drawable = gen.rectangle(1.5, 1.5, 97, 97, {
      seed,
      roughness,
      bowing: 1.4,
      strokeWidth,
      disableMultiStroke: true,
    });
    return gen.toPaths(drawable);
  }, [seed, roughness, strokeWidth]);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}
    >
      {paths.map((p, idx) => (
        <path
          key={idx}
          d={p.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
