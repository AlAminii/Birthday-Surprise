import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Mountain, Waves, Sparkles, ArrowRight } from 'lucide-react';

const MORPH_OPTIONS = [
  { id: 'mountains', label: 'Mountains', icon: Mountain },
  { id: 'ocean', label: 'Ocean', icon: Waves },
  { id: 'constellation', label: 'Constellation: TARA', icon: Sparkles },
];

export default function StatsAnomalyCard({
  morphMode,
  onMorphChange,
  onContinue,
}) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [9, -9]), {
    stiffness: 200,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), {
    stiffness: 200,
    damping: 24,
  });

  const handlePointerMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
    cardRef.current.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Smooth SVG bell curve path in 320x120 viewBox
  const bellCurvePath =
    'M 12 104 C 48 104, 72 98, 96 66 C 118 36, 134 14, 152 14 C 170 14, 186 36, 208 66 C 232 98, 256 104, 308 104';
  const bellAreaPath = `${bellCurvePath} L 308 104 L 12 104 Z`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`relative z-20 flex flex-col items-center w-full max-w-lg mx-auto px-4 pb-16 transition-all duration-500 ${
        morphMode === 'constellation' ? 'pt-44 sm:pt-48' : 'pt-20 sm:pt-24'
      }`}
    >
      {/* Header */}
      <div className="mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium tracking-wider uppercase vision-glass-subtle text-purple-300">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Act III · Celestial & Statistical Anomaly</span>
      </div>

      {/* Morphing Pills */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2 mb-6">
        {MORPH_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = morphMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onMorphChange(opt.id)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-sky-400/25 to-purple-400/25 border border-sky-300/60 text-white shadow-[0_0_22px_rgba(56,189,248,0.3)]'
                  : 'vision-glass-subtle text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${
                  active ? 'text-amber-300' : 'text-sky-300/80'
                }`}
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Magnetic Tilt Glass Card */}
      <div style={{ perspective: 1000 }} className="w-full">
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="vision-glass vision-specular rounded-3xl p-5 sm:p-6 w-full"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-sky-300/90 whitespace-nowrap">
              GAUSSIAN · n = 8×10⁹
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-mono bg-amber-400/15 text-amber-300 border border-amber-400/30 whitespace-nowrap shrink-0">
              p &lt; 0.0001
            </span>
          </div>

          {/* Animated SVG Normal Distribution Bell Curve */}
          <div className="relative w-full rounded-2xl bg-slate-950/45 border border-white/10 p-3 mb-4 overflow-hidden">
            <svg
              viewBox="0 0 320 124"
              className="w-full h-32 overflow-visible"
              aria-label="Normal distribution curve highlighting a rare p < 0.0001 outlier"
            >
              <defs>
                <linearGradient id="bellFill" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(56,189,248,0.06)" />
                  <stop offset="48%" stopColor="rgba(56,189,248,0.22)" />
                  <stop offset="82%" stopColor="rgba(192,132,252,0.16)" />
                  <stop offset="100%" stopColor="rgba(251,191,36,0.45)" />
                </linearGradient>
                <linearGradient id="bellStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="65%" stopColor="#C084FC" />
                  <stop offset="100%" stopColor="#FBBF24" />
                </linearGradient>
              </defs>

              {/* Baseline */}
              <line
                x1="12"
                y1="104"
                x2="308"
                y2="104"
                stroke="rgba(148,163,184,0.25)"
                strokeWidth="1"
              />
              {/* Mean dashed line */}
              <line
                x1="152"
                y1="14"
                x2="152"
                y2="104"
                stroke="rgba(148,163,184,0.25)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x="152"
                y="117"
                textAnchor="middle"
                fill="rgba(148,163,184,0.75)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                μ (Ordinary)
              </text>

              {/* Shaded area under curve */}
              <motion.path
                d={bellAreaPath}
                fill="url(#bellFill)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.3 }}
              />

              {/* Animated Bell Curve Stroke */}
              <motion.path
                d={bellCurvePath}
                fill="none"
                stroke="url(#bellStroke)"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />

              {/* Rare Outlier Marker at far right tail */}
              <motion.g
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.35, type: 'spring', stiffness: 220 }}
              >
                {/* Pulsing ring */}
                <motion.circle
                  cx="296"
                  cy="99"
                  r="11"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="1.2"
                  animate={{ scale: [1, 1.7, 1], opacity: [0.85, 0, 0.85] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
                <circle
                  cx="296"
                  cy="99"
                  r="4.5"
                  fill="#FBBF24"
                  stroke="#FEF3C7"
                  strokeWidth="1.5"
                />
                {/* Callout line & label */}
                <line
                  x1="296"
                  y1="93"
                  x2="286"
                  y2="38"
                  stroke="rgba(251,191,36,0.75)"
                  strokeWidth="1"
                />
                <text
                  x="292"
                  y="28"
                  textAnchor="end"
                  fill="#FDE68A"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Tara (p &lt; 0.0001)
                </text>
              </motion.g>
            </svg>
          </div>

          {/* Exact Required Statistical Text */}
          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200">
            {/* <span className="font-mono text-sky-300 font-medium">
              Null Hypothesis (H₀): Just another ordinary person →
            </span>{' '}
            Just another ordinary person →{' '}
            <span className="text-amber-300 font-semibold">
           Rejected (p < 0.0001).
            </span> */}
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200">
  <span className="font-mono text-sky-300 font-medium">
    Null Hypothesis (H₀):
  </span>{" "}
  Just another ordinary person →{" "}

  <span className="text-amber-300 font-semibold">
    Rejected (p &lt; 0.0001).
  </span>

  {" "}After observing her kindness, the calmness of the ocean,
  and the resilience of the mountains, the null hypothesis is rejected.

  <br /><br />

  <span className="font-semibold text-sky-300">
    Conclusion:
  </span>{" "}
  Among billions of people, some individuals are simply impossible
  to describe with ordinary statistics.

  <br />

  <span className="italic text-amber-200">
    Perhaps, Tara is one such rare exception. 🌸
  </span>
</p>
            . Statistically, finding someone with the calm of the ocean and
            resilience of the mountains is a 1-in-8-billion anomaly.
          </p>
        </motion.div>
      </div>

      {/* Continue to Act 4 (Bouquet) */}
      <button
        type="button"
        onClick={onContinue}
        className="mt-6 w-full max-w-xs py-3.5 px-6 rounded-2xl vision-glass border border-purple-400/40 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(192,132,252,0.25)] hover:border-purple-300/70 active:scale-[0.98] transition cursor-pointer"
      >
        <span>Receive Your Gift</span>
        <ArrowRight className="w-4 h-4 text-purple-300" />
      </button>
    </motion.section>
  );
}
