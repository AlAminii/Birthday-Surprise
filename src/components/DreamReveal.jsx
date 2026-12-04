import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Heart, ArrowRight } from 'lucide-react';
import FinalWish from './FinalWish';

const DREAM_FRAMES = [
  {
    id: '01',
    src: 'https://ibb.co.com/whrW8wd5',
    caption: 'A quiet grace that softens the loudest room.',
    accent: 'border-sky-300/30 shadow-[0_18px_50px_rgba(56,189,248,0.14)]',
  },
  {
    id: '02',
    src: 'https://ibb.co.com/FdjQ6kB',
    caption: 'Calm as the midnight tide, bright as starlight.',
    accent: 'border-purple-300/30 shadow-[0_18px_50px_rgba(192,132,252,0.14)]',
  },
  {
    id: '03',
    src: 'https://ibb.co.com/Wpnwn8Gd',
    caption: 'Simply unforgettable, in every single frame.',
    accent: 'border-amber-300/30 shadow-[0_18px_50px_rgba(251,191,36,0.14)]',
  },
];

const DREAMY_PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 94}%`,
  top: `${(i * 23 + 5) % 92}%`,
  size: 2 + (i % 3) * 1.4,
  duration: 4 + (i % 4) * 1.2,
  delay: (i % 5) * 0.4,
  color: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#C084FC' : '#FBBF24',
}));

function FloralAccent({ className = '' }) {
  return (
    <svg
      viewBox="0 0 80 32"
      className={`w-16 h-6 text-amber-300/70 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M 8 16 Q 24 6 40 16 Q 56 26 72 16"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="40" cy="16" r="2.6" fill="#FBBF24" />
      <path
        d="M 40 16 C 35 9 35 5 40 4 C 45 5 45 9 40 16 Z"
        fill="rgba(56, 189, 248, 0.35)"
        stroke="#7DD3FC"
        strokeWidth="0.8"
      />
      <path
        d="M 40 16 C 35 23 35 27 40 28 C 45 27 45 23 40 16 Z"
        fill="rgba(192, 132, 252, 0.35)"
        stroke="#D8B4FE"
        strokeWidth="0.8"
      />
      <circle cx="22" cy="13" r="1.5" fill="#7DD3FC" opacity="0.8" />
      <circle cx="58" cy="19" r="1.5" fill="#D8B4FE" opacity="0.8" />
    </svg>
  );
}

export default function DreamReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [showFinalWish, setShowFinalWish] = useState(false);

  const handleOpen = () => {
    setIsOpen(true);
    if (navigator.vibrate) {
      navigator.vibrate([20, 30, 20]);
    }
  };

  return (
    <>
      {/* Before Reveal: Optional, User-Initiated Prompt below Birthday Letter */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mt-6 w-full vision-glass rounded-3xl p-5 sm:p-6 border border-purple-300/25 text-center relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full bg-gradient-to-r from-sky-400/15 via-purple-400/20 to-amber-300/15 blur-2xl"
        />

        <div className="relative z-10 flex flex-col items-center">
          <FloralAccent className="mb-2" />
          <h3 className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
            One Last Little Surprise...
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-300/80">
            Would you like to see a little dream?
          </p>

          <button
            type="button"
            onClick={handleOpen}
            className="mt-4 px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-400/90 via-purple-400/90 to-amber-300/95 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(192,132,252,0.38)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
          >
            <span>Reveal the Dream ♡</span>
          </button>
        </div>
      </motion.div>

      {/* After Button Click: Smooth Full-Screen Editorial Dream Gallery */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="dream-fullscreen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeInOut' }}
                className="fixed inset-0 z-50 overflow-y-auto bg-[#040711]/95 backdrop-blur-2xl text-slate-100"
              >
                {/* Soft Ambient Lighting & Bioluminescent Glows */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed inset-0 overflow-hidden"
                >
                  <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-sky-400/12 blur-[110px]" />
                  <div className="absolute top-1/3 right-1/5 w-80 h-80 rounded-full bg-purple-400/12 blur-[110px]" />
                  <div className="absolute bottom-0 left-1/3 w-96 h-72 rounded-full bg-amber-300/10 blur-[120px]" />

                  {/* Dreamy Floating Particles */}
                  {DREAMY_PARTICLES.map((p) => (
                    <motion.span
                      key={p.id}
                      animate={{
                        y: [0, -18, 0],
                        opacity: [0.25, 0.85, 0.25],
                        scale: [0.9, 1.15, 0.9],
                      }}
                      transition={{
                        duration: p.duration,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{
                        left: p.left,
                        top: p.top,
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        boxShadow: `0 0 10px ${p.color}`,
                      }}
                      className="absolute rounded-full"
                    />
                  ))}
                </div>

                {/* Close / Return Button */}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="fixed top-4 right-4 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full vision-glass-subtle border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:border-white/30 transition cursor-pointer"
                  aria-label="Close Dream Reveal"
                >
                  <X className="w-3.5 h-3.5 text-sky-300" />
                  <span>Back</span>
                </button>

                {/* Editorial Container */}
                <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-16 flex flex-col items-center">
                  {/* Top Floral & Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex flex-col items-center text-center mb-8 sm:mb-10"
                  >
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-mono tracking-widest uppercase vision-glass-subtle text-amber-300">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Midnight Gallery</span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-4xl font-semibold bg-gradient-to-r from-sky-200 via-white to-amber-200 bg-clip-text text-transparent tracking-tight">
                      A Dream in Three Frames
                    </h2>

                    <FloralAccent className="mt-3" />
                  </motion.div>

                  {/* 3-Frame Editorial Photo Layout */}
                  <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start">
                    {/* Frame 01 — Featured Editorial Portrait */}
                    <motion.figure
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className={`md:col-span-6 vision-glass rounded-3xl p-3 sm:p-4 border ${DREAM_FRAMES[0].accent}`}
                    >
                      <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-950/70">
                        <motion.img
                          src={DREAM_FRAMES[0].src}
                          alt="Tara — Frame 01"
                          initial={{ scale: 1.08, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 1.15, delay: 0.35, ease: 'easeOut' }}
                          className="w-full h-full object-cover object-top"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-widest bg-slate-950/60 backdrop-blur-md border border-white/15 text-sky-200">
                          FRAME 01
                        </span>
                      </div>
                      <figcaption className="mt-3 px-1 text-center sm:text-left text-xs sm:text-sm italic text-slate-200/90">
                        {DREAM_FRAMES[0].caption}
                      </figcaption>
                    </motion.figure>

                    {/* Frames 02 & 03 — Complementary Editorial Stack */}
                    <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-5 sm:gap-6">
                      {DREAM_FRAMES.slice(1).map((frame, i) => (
                        <motion.figure
                          key={frame.id}
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.85,
                            delay: 0.95 + i * 0.65,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`vision-glass rounded-3xl p-3 sm:p-4 border ${frame.accent}`}
                        >
                          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden bg-slate-950/70">
                            <motion.img
                              src={frame.src}
                              alt={`Tara — Frame ${frame.id}`}
                              initial={{ scale: 1.08, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                duration: 1.15,
                                delay: 1.0 + i * 0.65,
                                ease: 'easeOut',
                              }}
                              className="w-full h-full object-cover object-top"
                            />
                            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-widest bg-slate-950/60 backdrop-blur-md border border-white/15 text-amber-200">
                              FRAME {frame.id}
                            </span>
                          </div>
                          <figcaption className="mt-3 px-1 text-center sm:text-left text-xs sm:text-sm italic text-slate-200/90">
                            {frame.caption}
                          </figcaption>
                        </motion.figure>
                      ))}
                    </div>
                  </div>

                  {/* Closing Line */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.35, duration: 0.8 }}
                    className="mt-10 sm:mt-12 max-w-md text-center flex flex-col items-center"
                  >
                    <FloralAccent className="mb-3 rotate-180" />
                    <p className="font-display text-sm sm:text-base italic leading-relaxed text-amber-100/90">
                      &ldquo;Some dreams are not meant to be owned; some are simply
                      beautiful to admire.&rdquo;
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-sky-300/75">
                      <Heart className="w-3 h-3 text-amber-300 fill-amber-300/40" />
                      <span>Happy Birthday, Tara</span>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowFinalWish(true)}
                      className="mt-8 w-full max-w-xs py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sky-400 via-purple-400 to-amber-300 text-slate-950 font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-[0_0_34px_rgba(56,189,248,0.42)] hover:brightness-105 transition cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>A Wish Beyond Midnight</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      <FinalWish
        isOpen={showFinalWish}
        onClose={() => setShowFinalWish(false)}
      />
    </>
  );
}
