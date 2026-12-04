import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, Check, Heart, MailOpen, PenTool } from 'lucide-react';
import DreamReveal from './DreamReveal';

const HOLD_DURATION_MS = 2500;

// Cleanly segmented for staggered reveal while preserving the exact text
const BENGALI_SEGMENTS = [
  'আসসালামু আলাইকুম, আশা করি ভালো আছেন। আমি-ও আলহামদুলিল্লাহ, ভালো আছি। যদিও আজ ফোনটা হারিয়ে যাওয়ায় মনটা একটু বিষণ্ণ, তবু জীবনের সব হারানোর মাঝেও কিছু বিশেষ দিন থাকে, যেগুলো নিজের মন খারাপের ঊর্ধ্বে উঠে উদ্‌যাপন করতে ইচ্ছে করে। আজ তেমনই একটি দিন।',

  'জীবনের পাতা থেকে ঝরে গেল আরও একটি বছর। সময় তার নিজস্ব ছন্দে বয়ে চলে, সঙ্গে নিয়ে যায় কত স্মৃতি, কত গল্প, কত সুন্দর মুহূর্ত। নতুন এই বছরটিও আপনার জীবনে বয়ে আনুক অনাবিল আনন্দ, প্রশান্তি আর অফুরন্ত কল্যাণ।',

  'ছোট্ট তারাটি যেন ছোট্টই থাকে—তার এই সরলতা, চঞ্চলতা আর মায়াভরা শিশুসুলভ স্বভাব নিয়েই। আন্টি, আঙ্কেল ও ভাইয়ার স্নেহ-ভালোবাসায় এভাবেই সবার আদরের হয়ে থাকুন। জীবনের প্রতিটি অধ্যায় হয়ে উঠুক আরও সুন্দর, আরও অর্থবহ।',

  'আল্লাহ আপনার জীবনকে সুখ, সুস্থতা ও বরকতে পরিপূর্ণ করে দিন। এই প্রার্থনাই করি।',

  'শুভ জন্মদিন, তারা। 🌸'
];

function toGraphemes(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const LETTER_PREVIEW = `${toGraphemes(BENGALI_SEGMENTS[0])
  .slice(0, 30)
  .join('')}…`;
const PARAGRAPH_GRAPHEMES = BENGALI_SEGMENTS.map(toGraphemes);
const TOTAL_GRAPHEMES = PARAGRAPH_GRAPHEMES.reduce((acc, arr) => acc + arr.length, 0);

/**
 * Clean Telegram Bot webhook notification handler.
 * Replace botToken and chatId with your own (or inject via Vite env vars:
 * VITE_TELEGRAM_BOT_TOKEN & VITE_TELEGRAM_CHAT_ID) to receive live notifications.
 */
async function sendTelegramSmileNotification() {
  const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
  const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    // Graceful local-only mode when env vars aren't configured
    return { ok: true, mode: 'local' };
  }

  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: '😊 Tara just tapped "Send a Smile" on her birthday experience!',
    }),
  });

  if (!res.ok) {
    throw new Error(`Telegram webhook error: ${res.status}`);
  }
  return { ok: true, mode: 'telegram' };
}

export default function EnergyCapsule({ onReplay }) {
  const [holdProgress, setHoldProgress] = useState(0); // 0 to 1
  const [isHolding, setIsHolding] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [envelopePhase, setEnvelopePhase] = useState('sealed'); // 'sealed' | 'opening' | 'opened'
  const [writtenCount, setWrittenCount] = useState(0);
  const [showShockwave, setShowShockwave] = useState(false);
  const [smileSent, setSmileSent] = useState(false);
  const [sendingSmile, setSendingSmile] = useState(false);

  const rafRef = useRef(null);
  const startTimeRef = useRef(null);
  const lastVibrateStepRef = useRef(0);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - holdProgress);

  const completeUnlock = useCallback(() => {
    setIsHolding(false);
    setHoldProgress(1);
    setShowShockwave(true);

    if (navigator.vibrate) {
      navigator.vibrate([45, 50, 90]);
    }

    setTimeout(() => {
      setIsUnlocked(true);
      confetti({
        particleCount: 70,
        spread: 85,
        origin: { y: 0.55 },
        colors: ['#FBBF24', '#38BDF8', '#C084FC', '#FEF3C7'],
        disableForReducedMotion: true,
      });
    }, 380);
  }, []);

  const stopHold = useCallback(() => {
    if (isUnlocked) return;
    setIsHolding(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldProgress(0);
    lastVibrateStepRef.current = 0;
  }, [isUnlocked]);

  const startHold = useCallback(() => {
    if (isUnlocked) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();
    lastVibrateStepRef.current = 0;

    if (navigator.vibrate) {
      navigator.vibrate(18);
    }

    const step = (now) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(progress);

      // Subtle tactile pulse every 25%
      const quarter = Math.floor(progress * 4);
      if (quarter > lastVibrateStepRef.current && quarter < 4) {
        lastVibrateStepRef.current = quarter;
        if (navigator.vibrate) {
          navigator.vibrate(14);
        }
      }

      if (progress >= 1) {
        completeUnlock();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [completeUnlock, isUnlocked]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Pen-writing animation once the diary letter is opened
  useEffect(() => {
    if (envelopePhase !== 'opened') {
      setWrittenCount(0);
      return;
    }
    const timer = setInterval(() => {
      setWrittenCount((prev) => {
        if (prev >= TOTAL_GRAPHEMES) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 24);
    return () => clearInterval(timer);
  }, [envelopePhase, TOTAL_GRAPHEMES]);

  const handleOpenEnvelope = useCallback(() => {
    if (envelopePhase !== 'sealed') return;
    setEnvelopePhase('opening');
    if (navigator.vibrate) {
      navigator.vibrate(22);
    }
    setTimeout(() => {
      setEnvelopePhase('opened');
    }, 950);
  }, [envelopePhase]);

  const handleSendSmile = async () => {
    if (smileSent || sendingSmile) return;
    setSendingSmile(true);
    try {
      await sendTelegramSmileNotification();
      setSmileSent(true);
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 65,
        origin: { x: 0.15, y: 0.8 },
        colors: ['#FBBF24', '#38BDF8', '#C084FC', '#FEF3C7'],
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 65,
        origin: { x: 0.85, y: 0.8 },
        colors: ['#FBBF24', '#38BDF8', '#C084FC', '#FEF3C7'],
        disableForReducedMotion: true,
      });
    } catch {
      // Still acknowledge warmly to Tara so UI never feels broken
      setSmileSent(true);
    } finally {
      setSendingSmile(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex flex-col items-center justify-center w-full max-w-lg mx-auto px-4 pt-16 sm:pt-20 pb-14"
    >
      {/* Golden Shockwave Expansion */}
      <AnimatePresence>
        {showShockwave && (
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 5.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, ease: 'easeOut' }}
            className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border-2 border-amber-300/80 bg-radial from-amber-300/35 via-amber-400/10 to-transparent z-30"
          />
        )}
      </AnimatePresence>

      <div className="mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium tracking-wider uppercase vision-glass-subtle text-amber-300">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Act V · Energy Capsule</span>
      </div>

      <AnimatePresence mode="wait">
        {!isUnlocked ? (
          <motion.div
            key="locked-capsule"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center text-center"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              A Quiet Note for You
            </h2>
            <p className="mt-1.5 text-sm text-slate-300/80 max-w-xs">
              Press and hold the glowing capsule for 2.5 seconds to unseal it.
            </p>

            {/* Futuristic Pulsing Glass Orb + Orbiting Stardust Rings + Radial SVG Progress Ring */}
            <div className="relative mt-8 mb-6 flex items-center justify-center select-none touch-none">
              {/* Orbiting 3D-tilted Stardust Rings */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: isHolding ? 2.4 : 11,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="pointer-events-none absolute w-48 h-48 rounded-full border border-sky-400/25 shadow-[0_0_18px_rgba(56,189,248,0.18)]"
                style={{ transform: 'rotateX(68deg) rotateY(18deg)' }}
              >
                <span className="absolute -top-1 left-1/2 w-2 h-2 rounded-full bg-sky-300 shadow-[0_0_10px_#38BDF8]" />
              </motion.div>

              <motion.div
                animate={{ rotate: -360 }}
                transition={{
                  duration: isHolding ? 3 : 14,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="pointer-events-none absolute w-52 h-52 rounded-full border border-amber-300/20"
                style={{ transform: 'rotateX(66deg) rotateY(-24deg)' }}
              >
                <span className="absolute -bottom-1 left-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#FBBF24]" />
              </motion.div>

              <svg
                width="164"
                height="164"
                viewBox="0 0 164 164"
                className="-rotate-90 pointer-events-none"
              >
                <defs>
                  <linearGradient
                    id="ringGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="50%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#FBBF24" />
                  </linearGradient>
                </defs>
                {/* Track */}
                <circle
                  cx="82"
                  cy="82"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="4"
                />
                {/* Progress */}
                <circle
                  cx="82"
                  cy="82"
                  r={radius}
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>

              {/* Heartbeat Glass Orb */}
              <motion.button
                type="button"
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onContextMenu={(e) => e.preventDefault()}
                animate={
                  isHolding
                    ? { scale: 0.94 }
                    : { scale: [1, 1.05, 1, 1.03, 1] }
                }
                transition={
                  isHolding
                    ? { duration: 0.2 }
                    : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="absolute w-28 h-28 rounded-full vision-glass border border-sky-300/40 flex flex-col items-center justify-center cursor-pointer shadow-[0_0_45px_rgba(56,189,248,0.32),inset_0_0_24px_rgba(251,191,36,0.2)]"
                aria-label="Press and hold to unlock"
              >
                <div
                  className="absolute inset-2 rounded-full bg-gradient-to-br from-sky-400/25 via-purple-400/20 to-amber-400/30 blur-sm transition-opacity duration-200"
                  style={{ opacity: 0.55 + holdProgress * 0.45 }}
                />
                <Heart
                  className={`relative z-10 w-7 h-7 transition-colors ${
                    isHolding ? 'text-amber-300 fill-amber-300/40' : 'text-sky-200'
                  }`}
                />
                <span className="relative z-10 mt-1 text-[10px] font-mono uppercase tracking-widest text-slate-200/90">
                  {isHolding
                    ? `${Math.round(holdProgress * 100)}%`
                    : 'Hold'}
                </span>
              </motion.button>
            </div>

            <span className="mt-2 text-xs font-mono tracking-wider uppercase text-slate-400">
              Press &amp; Hold to Unlock
            </span>
          </motion.div>
        ) : envelopePhase !== 'opened' ? (
          <motion.div
            key="sealed-envelope"
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05, y: -12 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex flex-col items-center text-center"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              A Letter Inside
            </h2>
            <p className="mt-1.5 text-sm text-slate-300/80 max-w-xs">
              Tap the glowing seal to open the envelope.
            </p>

            {/* Futuristic Midnight Glass Envelope (Kham) */}
            <div
              onClick={handleOpenEnvelope}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleOpenEnvelope();
              }}
              style={{ perspective: 900 }}
              className="relative mt-8 mb-6 w-72 sm:w-80 h-48 cursor-pointer select-none group"
              aria-label="Open sealed letter envelope"
            >
              {/* Rising inner letter preview when opening */}
              <motion.div
                initial={{ y: 0, opacity: 0.5 }}
                animate={
                  envelopePhase === 'opening'
                    ? { y: -56, opacity: 1 }
                    : { y: 0, opacity: 0.5 }
                }
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-4 top-4 bottom-4 rounded-2xl bg-gradient-to-b from-slate-900/95 to-slate-950/95 border border-amber-300/35 shadow-[0_0_24px_rgba(251,191,36,0.2)] flex flex-col items-center justify-start pt-4 px-4"
              >
                <div className="w-12 h-1 rounded-full bg-amber-300/50 mb-2" />
                <span className="font-bengali text-xs text-amber-200/80">
                  {LETTER_PREVIEW}
                </span>
              </motion.div>

              {/* Envelope Body */}
              <div className="relative w-full h-full rounded-2xl vision-glass border border-sky-300/35 shadow-[0_20px_55px_rgba(2,6,23,0.85),0_0_30px_rgba(56,189,248,0.18)] overflow-hidden">
                {/* Diagonal pocket creases */}
                <svg
                  viewBox="0 0 320 192"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 192 L 160 88 L 320 192"
                    fill="rgba(15, 23, 42, 0.45)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1.2"
                  />
                </svg>

                {/* Recipient Label */}
                <div className="absolute bottom-4 inset-x-0 flex flex-col items-center">
                  <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-sky-300/80">
                    For Tara · Dec 05
                  </span>
                </div>
              </div>

              {/* 3D Animated Top Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={
                  envelopePhase === 'opening' ? { rotateX: -175 } : { rotateX: 0 }
                }
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                className="absolute top-0 inset-x-0 h-28 pointer-events-none z-20"
              >
                <svg
                  viewBox="0 0 320 112"
                  className="w-full h-full drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 0 L 160 104 L 320 0 Z"
                    fill="rgba(16, 28, 62, 0.92)"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1.4"
                  />
                </svg>

                {/* Glowing Golden Star Wax Seal */}
                <motion.div
                  animate={
                    envelopePhase === 'opening'
                      ? { opacity: 0, scale: 0.6 }
                      : { scale: [1, 1.07, 1] }
                  }
                  transition={
                    envelopePhase === 'opening'
                      ? { duration: 0.25 }
                      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border border-amber-100/80 shadow-[0_0_24px_rgba(251,191,36,0.75)] flex items-center justify-center"
                >
                  <Sparkles className="w-5 h-5 text-slate-950" />
                </motion.div>
              </motion.div>
            </div>

            <button
              type="button"
              onClick={handleOpenEnvelope}
              disabled={envelopePhase === 'opening'}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(251,191,36,0.38)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
            >
              <MailOpen className="w-4 h-4" />
              <span>
                {envelopePhase === 'opening' ? 'Unsealing...' : 'Open Letter'}
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="unlocked-note"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="w-full"
          >
            {/* Ruled Midnight Diary Page */}
            <div
              onClick={() => setWrittenCount(TOTAL_GRAPHEMES)}
              title={
                writtenCount < TOTAL_GRAPHEMES
                  ? 'Tap to finish writing'
                  : undefined
              }
              className="relative vision-glass rounded-3xl border border-amber-300/30 shadow-[0_0_50px_rgba(251,191,36,0.14)] overflow-hidden cursor-pointer"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(148, 163, 184, 0.14) 31px, rgba(148, 163, 184, 0.14) 32px)',
                backgroundPosition: '0 44px',
              }}
            >
              {/* Vertical Diary Margin Line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-7 sm:left-9 w-[1.5px] bg-gradient-to-b from-rose-400/35 via-amber-300/30 to-sky-400/25"
              />

              {/* Diary Header Date & Pen Status */}
              <div className="flex items-center justify-between pl-10 sm:pl-12 pr-5 pt-3.5 pb-2 border-b border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300/85">
                  05 Dec · Midnight Diary
                </span>
                {writtenCount < TOTAL_GRAPHEMES && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-300/80">
                    <PenTool className="w-3 h-3 animate-pulse text-amber-300" />
                    <span>Writing...</span>
                  </span>
                )}
              </div>

              {/* Ruled Bengali Handwriting Content */}
              <div className="pl-10 sm:pl-12 pr-5 sm:pr-7 pt-2 pb-5 font-bengali text-[15px] sm:text-[17px] leading-[32px] text-slate-100 space-y-2">
                {(() => {
                  let runningOffset = 0;
                  const isWritingDone = writtenCount >= TOTAL_GRAPHEMES;

                  return PARAGRAPH_GRAPHEMES.map((graphemes, idx) => {
                    const start = runningOffset;
                    const end = start + graphemes.length;
                    runningOffset = end;

                    if (writtenCount <= start && idx > 0) {
                      return null;
                    }

                    const visibleSlice = graphemes
                      .slice(0, Math.max(0, writtenCount - start))
                      .join('');
                    const isActiveParagraph =
                      !isWritingDone &&
                      writtenCount >= start &&
                      writtenCount < end;

                    return (
                      <p
                        key={idx}
                        className={
                          idx === PARAGRAPH_GRAPHEMES.length - 1
                            ? 'font-semibold text-amber-300 text-lg sm:text-xl pt-1'
                            : ''
                        }
                      >
                        {visibleSlice}
                        {isActiveParagraph && (
                          <motion.span
                            aria-hidden="true"
                            animate={{ rotate: [-12, -2, -12], y: [0, -2, 0] }}
                            transition={{
                              duration: 0.35,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            className="inline-flex items-center ml-1 align-middle text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]"
                          >
                            <PenTool className="w-4 h-4 -rotate-90" />
                          </motion.span>
                        )}
                      </p>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Footer Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: writtenCount >= TOTAL_GRAPHEMES ? 1 : 0.35,
                y: 0,
              }}
              transition={{ duration: 0.45 }}
              className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={handleSendSmile}
                disabled={sendingSmile || smileSent}
                className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                  smileSent
                    ? 'vision-glass border border-emerald-400/50 text-emerald-300'
                    : 'bg-gradient-to-r from-amber-400/95 via-amber-300/95 to-yellow-300/95 text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.35)] hover:brightness-105 active:scale-[0.98]'
                }`}
              >
                {smileSent ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Smile Sent!</span>
                  </>
                ) : (
                  <span>{sendingSmile ? 'Sending...' : 'Send a Smile 😊'}</span>
                )}
              </button>

              <button
                type="button"
                onClick={onReplay}
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl vision-glass-subtle border border-white/15 text-slate-200 text-sm font-medium flex items-center justify-center gap-2 hover:border-white/30 hover:text-white active:scale-[0.98] transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-sky-300" />
                <span>Replay Experience</span>
              </button>
            </motion.div>

            {/* Optional Interactive Surprise immediately after the Birthday Letter */}
            <DreamReveal />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
