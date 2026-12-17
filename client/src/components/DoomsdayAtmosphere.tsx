import React from 'react';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';

interface MoteParticle {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  isGold: boolean;
}

const MOTES: MoteParticle[] = [
  { id: 1, left: '6%', size: 3, duration: '18s', delay: '-3s', driftX: '24px', isGold: false },
  { id: 2, left: '13%', size: 2, duration: '23s', delay: '-9s', driftX: '-18px', isGold: true },
  { id: 3, left: '21%', size: 3, duration: '17s', delay: '-12s', driftX: '28px', isGold: false },
  { id: 4, left: '29%', size: 2, duration: '25s', delay: '-6s', driftX: '-22px', isGold: false },
  { id: 5, left: '38%', size: 3, duration: '19s', delay: '-10s', driftX: '20px', isGold: true },
  { id: 6, left: '47%', size: 2, duration: '22s', delay: '-15s', driftX: '-24px', isGold: false },
  { id: 7, left: '55%', size: 3, duration: '16s', delay: '-4s', driftX: '26px', isGold: false },
  { id: 8, left: '63%', size: 2, duration: '24s', delay: '-18s', driftX: '-20px', isGold: true },
  { id: 9, left: '72%', size: 3, duration: '20s', delay: '-7s', driftX: '22px', isGold: false },
  { id: 10, left: '80%', size: 2, duration: '26s', delay: '-14s', driftX: '-26px', isGold: false },
  { id: 11, left: '88%', size: 3, duration: '18s', delay: '-5s', driftX: '18px', isGold: true },
  { id: 12, left: '94%', size: 2, duration: '21s', delay: '-11s', driftX: '-22px', isGold: false },
];

export interface DoomsdayAtmosphereProps {
  active: boolean;
}

export const DoomsdayAtmosphere: React.FC<DoomsdayAtmosphereProps> = ({ active }) => {
  const shouldReduceMotion = useReducedMotion();

  if (!active) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-hidden="true"
        data-testid="doomsday-atmosphere"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      >
        {/* Latverian Emerald Vignette */}
        <div className="doomsday-vignette absolute inset-0" />

        {/* Swirling Emerald Mystic Smoke (bottom & top edges) */}
        <motion.div
          className="absolute -bottom-16 -left-16 h-72 w-[55vw] rounded-full bg-emerald-500/12 blur-3xl"
          animate={
            shouldReduceMotion
              ? { opacity: 0.45 }
              : { opacity: [0.3, 0.65, 0.3], x: [0, 36, 0] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 11, ease: 'easeInOut', repeat: Infinity }
          }
        />
        <motion.div
          className="absolute -bottom-20 -right-12 h-80 w-[50vw] rounded-full bg-teal-400/10 blur-3xl"
          animate={
            shouldReduceMotion
              ? { opacity: 0.4 }
              : { opacity: [0.25, 0.55, 0.25], x: [0, -32, 0] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 13, ease: 'easeInOut', repeat: Infinity }
          }
        />
        <motion.div
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-emerald-400/10 to-transparent"
          animate={shouldReduceMotion ? { opacity: 0.4 } : { opacity: [0.25, 0.55, 0.25] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 6, ease: 'easeInOut', repeat: Infinity }
          }
        />

        {/* Floating Emerald & Pale-Gold Arcane Motes */}
        {MOTES.map((m) => (
          <span
            key={m.id}
            className="doomsday-mote-particle"
            style={
              {
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: m.isGold
                  ? 'rgba(212, 175, 55, 0.55)'
                  : 'rgba(52, 211, 153, 0.55)',
                boxShadow: m.isGold
                  ? '0 0 8px rgba(212, 175, 55, 0.45)'
                  : '0 0 8px rgba(52, 211, 153, 0.5)',
                '--mote-duration': m.duration,
                '--mote-delay': m.delay,
                '--drift-x': m.driftX,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </MotionConfig>
  );
};
