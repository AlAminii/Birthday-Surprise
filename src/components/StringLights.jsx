import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const BULB_COUNT = 12;

/**
 * Generates points along a realistic catenary curve across [0, 1200] viewBox width.
 */
function getCatenaryY(xNorm, sag = 72) {
  // Symmetric catenary-like parabolic/cosh approximation
  const centered = (xNorm - 0.5) * 2; // -1 to 1
  return 18 + sag * (1 - centered * centered);
}

export default function StringLights({ litCount = 0, isIlluminated = false }) {
  const { wirePath, bulbs } = useMemo(() => {
    const width = 1200;
    const segments = 48;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = t * width;
      const y = getCatenaryY(t);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }

    const bulbList = Array.from({ length: BULB_COUNT }, (_, idx) => {
      const t = (idx + 0.65) / (BULB_COUNT + 0.3);
      const x = t * width;
      const y = getCatenaryY(t);
      // Slight natural angle tangent to wire
      const dy = getCatenaryY(t + 0.01) - getCatenaryY(t - 0.01);
      const dx = 0.02 * width;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      return { id: idx, x, y, angle };
    });

    return { wirePath: pts.join(' '), bulbs: bulbList };
  }, []);

  return (
    <div className="pointer-events-none fixed top-0 left-0 right-0 z-30 w-full overflow-visible select-none">
      {/* Ambient golden wash when illuminated */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isIlluminated ? 1 : 0 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-amber-400/12 via-amber-300/5 to-transparent"
      />

      <svg
        viewBox="0 0 1200 165"
        preserveAspectRatio="none"
        className="w-full h-24 sm:h-32 md:h-36 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="bulbGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="1" />
            <stop offset="35%" stopColor="#FBBF24" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="wireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(148,163,184,0.25)" />
            <stop offset="50%" stopColor="rgba(226,232,240,0.45)" />
            <stop offset="100%" stopColor="rgba(148,163,184,0.25)" />
          </linearGradient>

          <filter id="goldenBloom" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Main catenary wire */}
        <path
          d={wirePath}
          fill="none"
          stroke="url(#wireGrad)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* 12 Glass Bulbs with spring sway */}
        {bulbs.map((bulb, index) => {
          const isLit = index < litCount;
          const swayAmplitude = index % 2 === 0 ? 3.4 : -3.4;
          const swayDuration = 3.2 + (index % 4) * 0.45;

          return (
            <g key={bulb.id} transform={`translate(${bulb.x}, ${bulb.y})`}>
              <motion.g
                initial={{ rotate: bulb.angle * 0.4 }}
                animate={{
                  rotate: [
                    bulb.angle * 0.4 - swayAmplitude,
                    bulb.angle * 0.4 + swayAmplitude,
                    bulb.angle * 0.4 - swayAmplitude,
                  ],
                }}
                transition={{
                  duration: swayDuration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: index * 0.14,
                }}
                style={{ transformOrigin: '0px 0px' }}
              >
                {/* Drop cord */}
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="13"
                  stroke="rgba(148,163,184,0.45)"
                  strokeWidth="1.6"
                />

                {/* Socket cap */}
                <rect
                  x="-4.5"
                  y="11"
                  width="9"
                  height="7"
                  rx="2"
                  fill="#1E293B"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.8"
                />

                {/* Outer golden halo when lit */}
                {isLit && (
                  <motion.circle
                    cx="0"
                    cy="29"
                    r="34"
                    fill="url(#bulbGlowGrad)"
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{
                      opacity: [0.78, 0.95, 0.82],
                      scale: [0.95, 1.06, 0.98],
                    }}
                    transition={{
                      opacity: {
                        duration: 2.6 + (index % 3) * 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      scale: {
                        duration: 2.6 + (index % 3) * 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                  />
                )}

                {/* Glass bulb envelope */}
                <ellipse
                  cx="0"
                  cy="29"
                  rx="9.5"
                  ry="12.5"
                  fill={isLit ? '#FDE68A' : 'rgba(15, 23, 42, 0.55)'}
                  stroke={
                    isLit
                      ? 'rgba(254, 243, 199, 0.95)'
                      : 'rgba(255, 255, 255, 0.22)'
                  }
                  strokeWidth="1.1"
                  filter={isLit ? 'url(#goldenBloom)' : undefined}
                  className={isLit ? 'animate-bulb-flicker' : ''}
                  style={{
                    transition: 'fill 0.35s ease, stroke 0.35s ease',
                  }}
                />

                {/* Inner filament */}
                <path
                  d="M -2.5 23 Q 0 28 2.5 23"
                  fill="none"
                  stroke={isLit ? '#FFFBEB' : 'rgba(148,163,184,0.35)'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                {/* Specular glass highlight */}
                <ellipse
                  cx="-3.5"
                  cy="24.5"
                  rx="2"
                  ry="4"
                  transform="rotate(-15 -3.5 24.5)"
                  fill="rgba(255,255,255,0.35)"
                />
              </motion.g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
