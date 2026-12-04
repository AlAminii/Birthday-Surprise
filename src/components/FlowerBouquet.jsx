import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, ArrowRight, Flower2 } from 'lucide-react';

const FLOATING_PETALS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x: (i - 7.5) * 22 + ((i % 3) - 1) * 14,
  y: -140 - (i % 5) * 35,
  rotate: (i % 2 === 0 ? 1 : -1) * (45 + i * 18),
  delay: (i % 4) * 0.08,
  color: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#C084FC' : '#FBBF24',
}));

const BALLOON_THEMES = [
  { fill: '#38BDF8', glow: 'rgba(56, 189, 248, 0.55)', dark: '#0284C7' },
  { fill: '#C084FC', glow: 'rgba(192, 132, 252, 0.55)', dark: '#7E22CE' },
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.55)', dark: '#B45309' },
  { fill: '#F472B6', glow: 'rgba(244, 114, 182, 0.55)', dark: '#BE185D' },
];

const RISING_BALLOONS = Array.from({ length: 18 }, (_, i) => {
  const theme = BALLOON_THEMES[i % BALLOON_THEMES.length];
  return {
    id: i,
    left: `${4 + ((i * 19) % 88)}%`,
    size: 38 + (i % 4) * 7,
    delay: (i % 5) * 0.12,
    duration: 3.8 + (i % 4) * 0.45,
    sway: (i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 8),
    ...theme,
  };
});

export default function FlowerBouquet({ onComplete }) {
  const [hasArrived, setHasArrived] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHasArrived(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAccept = () => {
    if (accepted) return;
    setAccepted(true);

    if (navigator.vibrate) {
      navigator.vibrate([25, 35, 50]);
    }

    confetti({
      particleCount: 65,
      spread: 80,
      origin: { y: 0.58 },
      colors: ['#38BDF8', '#C084FC', '#FBBF24', '#FBCFE8'],
      disableForReducedMotion: true,
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex flex-col items-center justify-center w-full max-w-md mx-auto px-4 pt-16 sm:pt-20 pb-10 text-center"
    >
      {/* Rising Bioluminescent Balloons via Portal so fixed inset-0 is always viewport-relative */}
      {accepted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 pointer-events-none overflow-hidden z-50"
            aria-hidden="true"
          >
            {RISING_BALLOONS.map((b) => (
              <div
                key={b.id}
                className="animate-balloon-rise"
                style={{
                  position: 'absolute',
                  left: b.left,
                  bottom: 0,
                  width: b.size,
                  opacity: 0,
                  '--sway': `${b.sway}px`,
                  animationDuration: `${b.duration}s`,
                  animationDelay: `${b.delay}s`,
                }}
              >
                <svg
                  viewBox="0 0 64 112"
                  className="w-full h-auto overflow-visible"
                  style={{ filter: `drop-shadow(0 0 12px ${b.glow})` }}
                >
                  <defs>
                    <radialGradient
                      id={`balloonGrad-${b.id}`}
                      cx="35%"
                      cy="30%"
                      r="68%"
                    >
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                      <stop offset="30%" stopColor={b.fill} stopOpacity="0.92" />
                      <stop offset="100%" stopColor={b.dark} stopOpacity="0.85" />
                    </radialGradient>
                  </defs>
                  {/* Glossy Balloon Body */}
                  <ellipse
                    cx="32"
                    cy="34"
                    rx="26"
                    ry="32"
                    fill={`url(#balloonGrad-${b.id})`}
                    stroke="rgba(255,255,255,0.4)"
                    strokeWidth="1.2"
                  />
                  {/* Specular highlight */}
                  <ellipse
                    cx="22"
                    cy="22"
                    rx="6"
                    ry="11"
                    transform="rotate(-22 22 22)"
                    fill="rgba(255,255,255,0.5)"
                  />
                  {/* Balloon knot */}
                  <polygon
                    points="28,66 36,66 32,71"
                    fill={b.fill}
                    opacity="0.9"
                  />
                  {/* Trailing string */}
                  <path
                    d="M 32 71 Q 27 84 34 95 T 30 112"
                    fill="none"
                    stroke="rgba(226,232,240,0.5)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            ))}
          </div>,
          document.body
        )}

      {/* Badge */}
      <div className="mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium tracking-wider uppercase vision-glass-subtle text-sky-300">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Act IV · A Gift for You</span>
      </div>

      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
        {accepted ? 'For You, Tara' : 'Bringing You Flowers'}
      </h2>
      <p className="mt-1.5 text-sm text-slate-300/80 max-w-xs">
        {accepted
          ? 'Placed gently in your hands — may your year bloom just as brightly.'
          : 'Walking over under the midnight sky with a bouquet in hand, just for you.'}
      </p>

      {/* Scene: Man Walking & Holding Bouquet -> Handover to Tara */}
      <div className="relative mt-5 mb-5 flex items-center justify-center w-80 h-72 select-none overflow-visible">
        {/* Ambient Moonlight / Bioluminescent Aura */}
        <motion.div
          animate={{
            scale: accepted ? [1.15, 1.3, 1.2] : [0.95, 1.05, 0.95],
            opacity: accepted ? 0.85 : 0.45,
          }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-56 h-56 rounded-full bg-gradient-to-tr from-sky-400/20 via-purple-400/20 to-amber-300/20 blur-2xl pointer-events-none"
        />

        {/* Floating "Thank you, Mam" Glass Speech Pill on Receipt */}
        <AnimatePresence>
          {accepted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.75, y: 18, filter: 'blur(8px)' }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, -4, 0],
                filter: 'blur(0px)',
              }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{
                opacity: { duration: 0.55, delay: 0.2 },
                scale: { type: 'spring', stiffness: 220, damping: 16, delay: 0.2 },
                filter: { duration: 0.55, delay: 0.2 },
                y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 },
              }}
              className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-2xl vision-glass border border-amber-300/55 shadow-[0_0_28px_rgba(251,191,36,0.38)] flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span className="font-display text-sm sm:text-base font-semibold bg-gradient-to-r from-amber-200 via-amber-300 to-sky-200 bg-clip-text text-transparent">
                Thank you, Mam
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Petal Burst when accepted */}
        <AnimatePresence>
          {accepted &&
            FLOATING_PETALS.map((petal) => (
              <motion.span
                key={petal.id}
                initial={{ opacity: 0, x: 24, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [0, 0.95, 0],
                  x: petal.x + 18,
                  y: petal.y,
                  scale: [0.5, 1.1, 0.7],
                  rotate: petal.rotate,
                }}
                transition={{
                  duration: 2.2,
                  delay: petal.delay,
                  ease: 'easeOut',
                }}
                className="pointer-events-none absolute w-3 h-4 rounded-full blur-[0.3px] z-30"
                style={{
                  background: `radial-gradient(circle at 30% 30%, #ffffff, ${petal.color})`,
                  boxShadow: `0 0 10px ${petal.color}`,
                }}
              />
            ))}
        </AnimatePresence>

        {/* Walking Man Figure + Bouquet in Hand */}
        <motion.div
          initial={{ x: -120, opacity: 0 }}
          animate={{ x: accepted ? -22 : 0, opacity: 1 }}
          transition={{
            x: { duration: accepted ? 0.7 : 1.5, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.6 },
          }}
          className="relative flex items-end justify-center w-full h-full"
        >
          {/* Stylized Moonlit Man Silhouette */}
          <motion.svg
            viewBox="0 0 180 260"
            className="w-44 h-64 overflow-visible drop-shadow-[0_14px_28px_rgba(2,6,23,0.85)]"
            animate={
              !hasArrived
                ? { y: [0, -5, 0, -5, 0] }
                : { y: [0, -2, 0] }
            }
            transition={
              !hasArrived
                ? { duration: 0.75, repeat: 2, ease: 'easeInOut' }
                : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            }
            aria-label="Man walking and holding a flower bouquet"
          >
            <defs>
              <linearGradient id="manSuitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="55%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#060B19" />
              </linearGradient>
              <linearGradient id="rimLightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0.65)" />
                <stop offset="100%" stopColor="rgba(251, 191, 36, 0.55)" />
              </linearGradient>
            </defs>

            {/* Ground shadow */}
            <ellipse
              cx="76"
              cy="248"
              rx="36"
              ry="6"
              fill="rgba(2, 6, 23, 0.65)"
            />

            {/* Back Leg (animated stride while walking) */}
            <motion.path
              d="M 68 158 L 56 206 L 50 244 L 62 246 L 72 204 L 80 162 Z"
              fill="#0B1120"
              stroke="rgba(56, 189, 248, 0.22)"
              strokeWidth="1"
              animate={
                !hasArrived
                  ? { rotate: [-14, 12, -14] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.75, repeat: !hasArrived ? 2 : 0 }}
              style={{ transformOrigin: '72px 160px' }}
            />

            {/* Front Leg (animated stride while walking) */}
            <motion.path
              d="M 78 158 L 92 204 L 96 245 L 108 245 L 104 202 L 90 158 Z"
              fill="url(#manSuitGrad)"
              stroke="rgba(125, 211, 252, 0.32)"
              strokeWidth="1.2"
              animate={
                !hasArrived
                  ? { rotate: [14, -12, 14] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.75, repeat: !hasArrived ? 2 : 0 }}
              style={{ transformOrigin: '84px 160px' }}
            />

            {/* Torso / Jacket */}
            <path
              d="M 56 84 Q 76 74 96 84 L 98 162 Q 78 168 62 162 Z"
              fill="url(#manSuitGrad)"
              stroke="url(#rimLightGrad)"
              strokeWidth="1.4"
            />

            {/* Subtle shirt collar & lapel */}
            <path
              d="M 72 82 L 82 106 L 92 84"
              fill="none"
              stroke="rgba(226, 232, 240, 0.35)"
              strokeWidth="1.3"
            />

            {/* Back Arm */}
            <path
              d="M 60 88 L 46 130 L 54 134 L 66 96 Z"
              fill="#0F172A"
              stroke="rgba(56, 189, 248, 0.25)"
              strokeWidth="1"
            />

            {/* Head & Hair (looking warmly forward toward Tara) */}
            <g transform="translate(76, 52)">
              {/* Neck */}
              <rect x="-6" y="14" width="12" height="14" rx="4" fill="#1E293B" />
              {/* Head */}
              <ellipse
                cx="2"
                cy="2"
                rx="15"
                ry="18"
                fill="#1E293B"
                stroke="rgba(125, 211, 252, 0.45)"
                strokeWidth="1.2"
              />
              {/* Modern Hair Silhouette */}
              <path
                d="M -14 0 Q -16 -20 4 -20 Q 20 -18 17 -2 Q 10 -9 0 -8 Q -8 -7 -14 0 Z"
                fill="#090F22"
                stroke="rgba(251, 191, 36, 0.38)"
                strokeWidth="1"
              />
            </g>

            {/* Extended Right Arm Holding the Bouquet */}
            <motion.g
              animate={
                accepted
                  ? { rotate: -8, x: 6 }
                  : { rotate: [0, -2.5, 0] }
              }
              transition={
                accepted
                  ? { type: 'spring', stiffness: 150, damping: 16 }
                  : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '92px 92px' }}
            >
              <path
                d="M 88 88 L 122 116 L 146 108 L 149 117 L 118 128 L 84 98 Z"
                fill="url(#manSuitGrad)"
                stroke="rgba(251, 191, 36, 0.45)"
                strokeWidth="1.3"
              />
              {/* Hand clasping the bouquet stem */}
              <circle
                cx="148"
                cy="112"
                r="6.5"
                fill="#1E293B"
                stroke="rgba(251, 191, 36, 0.6)"
                strokeWidth="1.2"
              />
            </motion.g>
          </motion.svg>

          {/* Glowing Flower Bouquet Held in His Hand -> Glides Forward into Hers */}
          <motion.div
            onClick={!accepted ? handleAccept : undefined}
            role={!accepted ? 'button' : undefined}
            tabIndex={!accepted ? 0 : -1}
            onKeyDown={(e) => {
              if (!accepted && (e.key === 'Enter' || e.key === ' ')) handleAccept();
            }}
            animate={
              accepted
                ? { x: 26, y: -38, scale: 1.28, rotate: 0 }
                : {
                    x: -18,
                    y: !hasArrived ? [-34, -39, -34] : [-34, -37, -34],
                    scale: 0.78,
                    rotate: 6,
                  }
            }
            transition={
              accepted
                ? { type: 'spring', stiffness: 150, damping: 16 }
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            className={`relative -ml-14 z-20 ${accepted ? 'cursor-default' : 'cursor-pointer'}`}
            aria-label={accepted ? 'Bouquet received' : 'Accept flower bouquet'}
          >
            <svg
              viewBox="0 0 220 260"
              className="w-36 h-44 drop-shadow-[0_14px_30px_rgba(56,189,248,0.28)] overflow-visible"
            >
              <defs>
                <linearGradient id="wrapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(30, 41, 82, 0.9)" />
                  <stop offset="50%" stopColor="rgba(15, 23, 52, 0.96)" />
                  <stop offset="100%" stopColor="rgba(56, 189, 248, 0.3)" />
                </linearGradient>
                <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <radialGradient id="cyanRose" cx="40%" cy="35%" r="60%">
                  <stop offset="0%" stopColor="#E0F2FE" />
                  <stop offset="45%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0369A1" />
                </radialGradient>
                <radialGradient id="lavenderRose" cx="40%" cy="35%" r="60%">
                  <stop offset="0%" stopColor="#F3E8FF" />
                  <stop offset="45%" stopColor="#C084FC" />
                  <stop offset="100%" stopColor="#7E22CE" />
                </radialGradient>
                <radialGradient id="goldBloom" cx="40%" cy="35%" r="60%">
                  <stop offset="0%" stopColor="#FFFBEB" />
                  <stop offset="50%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#B45309" />
                </radialGradient>
              </defs>

              {/* Back Wrapping Collar */}
              <path
                d="M 46 118 L 110 64 L 174 118 L 128 212 L 92 212 Z"
                fill="rgba(15, 23, 42, 0.78)"
                stroke="rgba(125, 211, 252, 0.4)"
                strokeWidth="1.5"
              />

              {/* Bioluminescent Leaves */}
              <path
                d="M 65 112 Q 36 82 48 56 Q 74 72 82 104 Z"
                fill="rgba(45, 212, 191, 0.48)"
                stroke="#5EEAD4"
                strokeWidth="1"
              />
              <path
                d="M 155 112 Q 184 82 172 56 Q 146 72 138 104 Z"
                fill="rgba(45, 212, 191, 0.48)"
                stroke="#5EEAD4"
                strokeWidth="1"
              />
              <path
                d="M 110 92 Q 94 52 110 30 Q 126 52 110 92 Z"
                fill="rgba(56, 189, 248, 0.42)"
                stroke="#7DD3FC"
                strokeWidth="1"
              />

              {/* Flower 1: Top Center Cyan Moon Rose */}
              <g transform="translate(110, 68)">
                <circle r="22" fill="url(#cyanRose)" />
                <path
                  d="M -10 -4 Q 0 -15 10 -4 Q 12 8 0 12 Q -12 8 -10 -4 Z"
                  fill="rgba(224, 242, 254, 0.45)"
                />
                <circle r="5" fill="#FEF3C7" />
              </g>

              {/* Flower 2: Left Lavender Blossom */}
              <g transform="translate(74, 88)">
                <circle r="19" fill="url(#lavenderRose)" />
                <path
                  d="M -8 -3 Q 0 -12 8 -3 Q 10 7 0 10 Q -10 7 -8 -3 Z"
                  fill="rgba(243, 232, 255, 0.45)"
                />
                <circle r="4.5" fill="#FDE68A" />
              </g>

              {/* Flower 3: Right Lavender Blossom */}
              <g transform="translate(146, 88)">
                <circle r="19" fill="url(#lavenderRose)" />
                <path
                  d="M -8 -3 Q 0 -12 8 -3 Q 10 7 0 10 Q -10 7 -8 -3 Z"
                  fill="rgba(243, 232, 255, 0.45)"
                />
                <circle r="4.5" fill="#FDE68A" />
              </g>

              {/* Flower 4 & 5: Golden Starlight Blooms */}
              <g transform="translate(90, 112)">
                <circle r="16" fill="url(#goldBloom)" />
                <circle r="4" fill="#FFFBEB" />
              </g>
              <g transform="translate(130, 112)">
                <circle r="16" fill="url(#goldBloom)" />
                <circle r="4" fill="#FFFBEB" />
              </g>

              {/* Flower 6: Front Center Cyan Rose */}
              <g transform="translate(110, 102)">
                <circle r="18" fill="url(#cyanRose)" />
                <circle r="4.5" fill="#FEF3C7" />
              </g>

              {/* Baby's breath glowing starlight dots */}
              {[
                [58, 72],
                [162, 72],
                [86, 52],
                [134, 52],
                [64, 108],
                [156, 108],
              ].map(([cx, cy], idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="2.8"
                  fill="#FEF3C7"
                  opacity="0.9"
                />
              ))}

              {/* Front Frosted Glass Bouquet Cone */}
              <path
                d="M 54 116 Q 110 134 166 116 L 124 236 Q 110 242 96 236 Z"
                fill="url(#wrapGrad)"
                stroke="rgba(255, 255, 255, 0.25)"
                strokeWidth="1.5"
              />
              <path
                d="M 68 124 L 100 228"
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Golden Satin Bow & Ribbon */}
              <rect
                x="92"
                y="174"
                width="36"
                height="9"
                rx="4"
                fill="url(#ribbonGrad)"
              />
              <path
                d="M 110 178 Q 84 162 82 178 Q 84 192 110 180 Z"
                fill="url(#ribbonGrad)"
              />
              <path
                d="M 110 178 Q 136 162 138 178 Q 136 192 110 180 Z"
                fill="url(#ribbonGrad)"
              />
              <path
                d="M 106 182 L 95 212 M 114 182 L 125 212"
                stroke="#FBBF24"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </motion.div>
      </div>

      {/* Action Button */}
      <AnimatePresence mode="wait">
        {!accepted ? (
          <motion.button
            key="accept-bouquet"
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={handleAccept}
            className="w-full max-w-xs py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sky-400 via-purple-400 to-amber-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(192,132,252,0.38)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
          >
            <Flower2 className="w-4 h-4" />
            <span>Accept the Bouquet</span>
          </motion.button>
        ) : (
          <motion.button
            key="continue-capsule"
            type="button"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.75, duration: 0.45 }}
            onClick={onComplete}
            className="w-full max-w-xs py-3.5 px-6 rounded-2xl vision-glass border border-amber-300/45 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(251,191,36,0.28)] hover:border-amber-200/75 active:scale-[0.98] transition cursor-pointer"
          >
            <span>Open the Energy Capsule</span>
            <ArrowRight className="w-4 h-4 text-amber-300" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
