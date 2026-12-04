import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, X } from 'lucide-react';

const WISHES = [
  'May your dreams find their wings. ✨',
  'May your heart always find peace. 🌙',
  'May you never run out of reasons to smile. 🌸',
  'May life surprise you with beautiful moments.',
];

const WISH_INTERVAL_MS = 2700;

export default function FinalWish({ isOpen, onClose }) {
  const canvasRef = useRef(null);
  const [wishIndex, setWishIndex] = useState(0); // 0..3 for Scene 2, 4 for Scene 3
  const [replaySeed, setReplaySeed] = useState(0);

  // Reset sequence whenever opened or replayed
  useEffect(() => {
    if (!isOpen) return;
    setWishIndex(0);

    const timers = WISHES.map((_, idx) =>
      setTimeout(() => {
        setWishIndex(idx + 1);
      }, (idx + 1) * WISH_INTERVAL_MS)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [isOpen, replaySeed]);

  // Scene 1: Peaceful 60FPS Midnight Sky, Moon, Mountains, Calm Ocean, Fireflies & Shooting Stars
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    let stars = [];
    let fireflies = [];
    let shootingStars = [];

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = Array.from({ length: 130 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * (height * 0.7),
        r: 0.6 + (i % 4) * 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + (i % 5) * 0.004,
        color: i % 7 === 0 ? '#FDE68A' : i % 5 === 0 ? '#BAE6FD' : '#F8FAFC',
      }));

      fireflies = Array.from({ length: 18 }, (_, i) => ({
        x: Math.random() * width,
        y: height * (0.55 + Math.random() * 0.35),
        vy: -(0.14 + Math.random() * 0.22),
        phase: i * 0.9,
        r: 1.4 + Math.random() * 1.4,
        color: i % 2 === 0 ? '#FBBF24' : '#38BDF8',
      }));
    };

    setup();
    window.addEventListener('resize', setup);

    let tick = 0;

    const render = () => {
      tick += 1;

      // Deep navy and dark blue gradient night sky
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#020510');
      sky.addColorStop(0.48, '#061029');
      sky.addColorStop(0.76, '#0A1A3C');
      sky.addColorStop(1, '#040B1C');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Soft Moon & Moonlight Halo
      const moonX = width * 0.78;
      const moonY = height * 0.19;
      const moonGlow = ctx.createRadialGradient(
        moonX,
        moonY,
        8,
        moonX,
        moonY,
        170
      );
      moonGlow.addColorStop(0, 'rgba(224, 242, 254, 0.32)');
      moonGlow.addColorStop(0.45, 'rgba(56, 189, 248, 0.09)');
      moonGlow.addColorStop(1, 'rgba(4, 7, 17, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 170, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = '#F0F9FF';
      ctx.shadowBlur = 24;
      ctx.shadowColor = 'rgba(186, 230, 253, 0.8)';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Twinkling Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Occasional Shooting Stars
      if (tick % 240 === 60) {
        const angle = Math.PI * (0.18 + Math.random() * 0.1);
        const speed = 7.5 + Math.random() * 2.5;
        shootingStars.push({
          x: width * (0.15 + Math.random() * 0.55),
          y: height * (0.08 + Math.random() * 0.2),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.alpha *= 0.968;
        if (st.alpha < 0.03) {
          shootingStars.splice(i, 1);
          continue;
        }
        const tailX = st.x - st.vx * 8;
        const tailY = st.y - st.vy * 8;
        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(254, 243, 199, ${st.alpha})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();
      }

      // Distant Mountain Silhouettes illuminated by soft moonlight
      const horizonY = height * 0.74;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width * 0.18, horizonY - height * 0.09);
      ctx.lineTo(width * 0.38, horizonY - height * 0.03);
      ctx.lineTo(width * 0.58, horizonY - height * 0.12);
      ctx.lineTo(width * 0.78, horizonY - height * 0.04);
      ctx.lineTo(width, horizonY - height * 0.07);
      ctx.lineTo(width, horizonY + 14);
      ctx.lineTo(0, horizonY + 14);
      ctx.closePath();
      ctx.fillStyle = 'rgba(11, 22, 48, 0.92)';
      ctx.fill();

      // Calm Ocean & Moonlight Reflection
      const oceanGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      oceanGrad.addColorStop(0, '#07142D');
      oceanGrad.addColorStop(1, '#030816');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Gentle moonlight shimmer lines on calm water
      for (let i = 0; i < 12; i++) {
        const wy = horizonY + 12 + i * ((height - horizonY) / 13);
        const shimmerW = 36 + Math.sin(tick * 0.025 + i) * 18;
        const wx = moonX - shimmerW / 2 + Math.sin(tick * 0.015 + i * 1.3) * 8;
        ctx.fillStyle = `rgba(186, 230, 253, ${0.14 - i * 0.008})`;
        ctx.fillRect(wx, wy, shimmerW, 1.5);
      }

      // Gentle Floating Fireflies
      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        f.y += f.vy;
        f.x += Math.sin(tick * 0.018 + f.phase) * 0.25;
        if (f.y < height * 0.2) {
          f.y = height * 0.88;
          f.x = Math.random() * width;
        }
        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(tick * 0.035 + f.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = f.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setup);
    };
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="final-wish-scene"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden text-slate-100 select-none"
        >
          {/* Scene 1: Dreamy Night Sky Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          />

          {/* Subtle Close Button */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="fixed top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full vision-glass-subtle border border-white/15 text-xs text-slate-300 hover:text-white transition cursor-pointer"
              aria-label="Close Final Wish"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          )}

          {/* Foreground Content: Scene 2 -> Scene 3 */}
          <div className="relative z-10 w-full max-w-xl mx-auto px-6 text-center flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {wishIndex < WISHES.length ? (
                /* Scene 2: Wishes Reveal One by One */
                <motion.div
                  key={`wish-${replaySeed}-${wishIndex}`}
                  initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="py-10"
                >
                  <p className="font-display text-xl sm:text-3xl font-medium leading-relaxed text-sky-100 drop-shadow-[0_0_22px_rgba(56,189,248,0.3)]">
                    {WISHES[wishIndex]}
                  </p>
                </motion.div>
              ) : (
                /* Scene 3: Final Birthday Message */
                <motion.div
                  key={`final-message-${replaySeed}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  className="vision-glass rounded-3xl p-7 sm:p-10 border border-sky-300/20 shadow-[0_24px_70px_rgba(2,6,23,0.75)] flex flex-col items-center"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.7 }}
                    className="mb-4 inline-flex items-center gap-2 px-3.5 py-1 rounded-full vision-glass-subtle text-[11px] font-mono uppercase tracking-widest text-amber-300/90"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Dec 05</span>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.8 }}
                    className="font-display text-2xl sm:text-4xl font-semibold bg-gradient-to-r from-sky-200 via-white to-amber-200 bg-clip-text text-transparent tracking-tight"
                  >
                    A Wish Beyond Midnight
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.75, duration: 0.8 }}
                    className="mt-4 text-sm sm:text-base text-sky-200/90 tracking-wide"
                  >
                    Keep dreaming. Keep growing. Keep blooming.
                  </motion.p>

                  <motion.p
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.15, duration: 0.8 }}
                    className="mt-5 font-display text-xl sm:text-2xl font-semibold text-amber-300 drop-shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                  >
                    Happy Birthday, Tara! 🌸
                  </motion.p>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.55, duration: 0.8 }}
                    className="mt-4 text-sm sm:text-base italic text-slate-200/85"
                  >
                    May the world always be gentle with you.
                  </motion.p>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.9, duration: 0.8 }}
                    className="mt-5 text-xs font-mono tracking-widest uppercase text-slate-400"
                  >
                    With warm wishes, always.
                  </motion.p>

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.2, duration: 0.6 }}
                    onClick={() => setReplaySeed((s) => s + 1)}
                    className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full vision-glass-subtle border border-white/15 text-xs sm:text-sm font-medium text-sky-200 hover:text-white hover:border-sky-300/40 active:scale-[0.98] transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                    <span>Replay This Moment</span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
