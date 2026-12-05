
import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Eye, Clock, ArrowRight } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import StringLights from './components/StringLights';
import InteractiveCanvas from './components/InteractiveCanvas';
import CandleCake from './components/CandleCake';
import StatsAnomalyCard from './components/StatsAnomalyCard';
import FlowerBouquet from './components/FlowerBouquet';
import EnergyCapsule from './components/EnergyCapsule';

// Target: December 5, 2026, 00:00:00 Asia/Dhaka (GMT+06:00)
const TARGET_TIMESTAMP = Date.parse('2026-12-05T00:00:00+06:00');
const TOTAL_BULBS = 12;

const WHISPERS = [
  'Some wishes are quietly made, from a distance...',
  'May your days be as beautiful as the flowers you love.',
  'Not every beautiful feeling needs to be spoken.',
  'Some people make ordinary days feel a little more special.',
  'Wishing you a life filled with quiet joy and endless blooms.',
];

function getRemainingTime() {
  const diff = TARGET_TIMESTAMP - Date.now();
  if (diff <= 0) {
    return { reached: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { reached: false, days, hours, minutes, seconds };
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

export default function App() {
  const [countdown, setCountdown] = useState(() => getRemainingTime());
  const [previewUnlocked, setPreviewUnlocked] = useState(false);
  const [act, setAct] = useState(1); // 1 | 2 | 3 | 4
  const [litCount, setLitCount] = useState(0);
  const [isIlluminating, setIsIlluminating] = useState(false);
  const [oceanIlluminated, setOceanIlluminated] = useState(false);
  const [morphMode, setMorphMode] = useState('ambient');
  const [whisperIndex, setWhisperIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getRemainingTime());
    }, 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const whisperTimer = setInterval(() => {
      setWhisperIndex((prev) => (prev + 1) % WHISPERS.length);
    }, 4500);
    return () => clearInterval(whisperTimer);
  }, []);

  const isUnlocked = countdown.reached || previewUnlocked;

  const handleIlluminate = useCallback(() => {
    if (isIlluminating) return;
    setIsIlluminating(true);
    setOceanIlluminated(true);

    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setLitCount(current);
      if (current >= TOTAL_BULBS) {
        clearInterval(interval);
        setTimeout(() => {
          setAct(2);
          setIsIlluminating(false);
        }, 650);
      }
    }, 85);
  }, [isIlluminating]);

  const handleReplay = useCallback(() => {
    setAct(1);
    setLitCount(0);
    setIsIlluminating(false);
    setOceanIlluminated(false);
    setMorphMode('ambient');
    setPreviewUnlocked(true);
  }, []);

  // Keep ambient sky in Acts 1 & 2, and switch to constellation/interactive in Act 3
  const activeCanvasMorph = act === 3 ? morphMode : 'ambient';

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-hidden bg-[#040711] text-slate-100">
      {/* 60FPS Procedural Night Sky, Mountains, Bioluminescent Ocean & Ripples */}
      <InteractiveCanvas
        morphMode={activeCanvasMorph}
        oceanIlluminated={oceanIlluminated}
      />

      {/* Act 1 Top Hanging Catenary String Lights */}
      <StringLights litCount={litCount} isIlluminated={oceanIlluminated} />

      {/* Subtle Act Indicator (Acts 2-5) anchored cleanly at bottom center */}
      {act > 1 && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full vision-glass-subtle text-[11px] font-mono text-slate-300">
          {[1, 2, 3, 4, 5].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => {
                if (step === 1) {
                  setAct(1);
                } else {
                  setAct(step);
                }
              }}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                act === step
                  ? 'w-5 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                  : 'bg-white/25 hover:bg-white/45'
              }`}
              aria-label={`Go to Act ${step}`}
            />
          ))}
        </div>
      )}

      {/* Main Content Stage */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center w-full py-12">
        <AnimatePresence mode="wait">
          {act === 1 && (
            <motion.section
              key="act-1"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md mx-auto px-4 pt-16 flex flex-col items-center"
            >
              {/* Sleek VisionOS Glassmorphism Countdown Card */}
              <div className="w-full vision-glass vision-specular rounded-3xl p-6 sm:p-8 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full vision-glass-subtle text-[11px] font-mono uppercase tracking-widest text-sky-300 mb-4">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Dec 5, 2026 · A Day to Celebrate</span>
                </div>

                {countdown.reached ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-3"
                  >
                    <h1 className="font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-amber-200 via-amber-300 to-sky-200 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(251,191,36,0.45)]">
                      Happy Birthday, Tara! 🌸
                    </h1>
                    <p className="mt-2.5 text-sm text-slate-300/85">
                      May this new chapter bring you peace, happiness,
                      and all the beautiful things your heart deserves.
                    </p>
                  </motion.div>
                ) : (
                  <>
                    <h1 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      A Midnight for Tara
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300/75">
                      Some days are special, simply because you were born.
                    </p>

                    {/* 4-Unit Countdown Grid */}
                    <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-3">
                      {[
                        { label: 'Days', value: pad2(countdown.days) },
                        { label: 'Hours', value: pad2(countdown.hours) },
                        { label: 'Mins', value: pad2(countdown.minutes) },
                        { label: 'Secs', value: pad2(countdown.seconds) },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl bg-slate-950/50 border border-white/10 py-3 px-1.5 flex flex-col items-center shadow-inner"
                        >
                          <span className="font-mono text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                            {item.value}
                          </span>
                          <span className="mt-1 text-[10px] font-mono uppercase tracking-widest text-sky-300/80">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Illuminate the Night CTA (shown when unlocked or previewed) */}
                <AnimatePresence>
                  {isUnlocked && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.45 }}
                      className="mt-7"
                    >
                      <button
                        type="button"
                        onClick={handleIlluminate}
                        disabled={isIlluminating}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 text-slate-950 font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-[0_0_34px_rgba(251,191,36,0.48)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer disabled:opacity-80"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {isIlluminating
                            ? 'Lighting Up Your Little Universe...'
                            : 'Let the Night Bloom'}
                        </span>
                        {!isIlluminating && <ArrowRight className="w-4 h-4" />}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Always-available Preview Experience button below the countdown card */}
              {!countdown.reached && !previewUnlocked && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setPreviewUnlocked(true)}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl vision-glass border border-sky-400/45 text-xs sm:text-sm font-semibold text-sky-100 hover:text-white hover:border-sky-300/75 shadow-[0_0_24px_rgba(56,189,248,0.22)] transition cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-sky-300" />
                  <span>Preview Experience</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </motion.button>
              )}

              {/* Rotating Poetic Whisper */}
              <div className="mt-4 h-5 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={whisperIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 0.85, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.45 }}
                    className="text-xs italic text-sky-200/80 text-center"
                  >
                    {WHISPERS[whisperIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.section>
          )}

          {act === 2 && (
            <CandleCake key="act-2" onComplete={() => setAct(3)} />
          )}

          {act === 3 && (
            <StatsAnomalyCard
              key="act-3"
              morphMode={morphMode}
              onMorphChange={setMorphMode}
              onContinue={() => setAct(4)}
            />
          )}

          {act === 4 && (
            <FlowerBouquet key="act-4" onComplete={() => setAct(5)} />
          )}

          {act === 5 && (
            <EnergyCapsule key="act-5" onReplay={handleReplay} />
          )}
        </AnimatePresence>
      </main>
      <Analytics />
    </div>
  );
}
