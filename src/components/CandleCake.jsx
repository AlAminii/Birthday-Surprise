import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Mic, MicOff, Wind, ArrowRight, Sparkles, Flame } from 'lucide-react';

export default function CandleCake({ onComplete }) {
  const flameCanvasRef = useRef(null);
  const [isLit, setIsLit] = useState(false);
  const [isLighting, setIsLighting] = useState(false);
  const [isExtinguished, setIsExtinguished] = useState(false);
  const [micState, setMicState] = useState('idle'); // 'idle' | 'listening' | 'denied' | 'unsupported'
  const [blowProgress, setBlowProgress] = useState(0);

  const litRef = useRef(false);
  const extinguishedRef = useRef(false);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafAudioRef = useRef(null);

  const handleLightCandle = useCallback(() => {
    if (isLit || isLighting) return;
    setIsLighting(true);
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }
    setTimeout(() => {
      litRef.current = true;
      setIsLit(true);
      if (navigator.vibrate) {
        navigator.vibrate([25, 30]);
      }
    }, 580);
    setTimeout(() => {
      setIsLighting(false);
    }, 950);
  }, [isLit, isLighting]);

  const stopAudio = useCallback(() => {
    if (rafAudioRef.current) {
      cancelAnimationFrame(rafAudioRef.current);
      rafAudioRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const triggerExtinguish = useCallback(() => {
    if (extinguishedRef.current) return;
    extinguishedRef.current = true;
    setIsExtinguished(true);
    setBlowProgress(100);
    stopAudio();

    if (navigator.vibrate) {
      navigator.vibrate([30, 40, 60]);
    }

    // Celebratory confetti burst after smoke rises into stars
    setTimeout(() => {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.52 },
        colors: ['#FBBF24', '#38BDF8', '#C084FC', '#FEF3C7'],
        disableForReducedMotion: true,
      });
    }, 650);
  }, [stopAudio]);

  // Request microphone and listen for blow sound via Web Audio API
  const startListening = useCallback(async () => {
    if (extinguishedRef.current) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicState('unsupported');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setMicState('listening');

      let sustainedFrames = 0;

      const detectBlow = () => {
        if (extinguishedRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        // Blowing produces strong energy across low-to-mid frequencies
        let sum = 0;
        const binLimit = Math.min(40, dataArray.length);
        for (let i = 0; i < binLimit; i++) {
          sum += dataArray[i];
        }
        const avgEnergy = sum / binLimit;

        if (avgEnergy > 52) {
          sustainedFrames += 2.2;
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1.2);
        }

        const pct = Math.min(100, Math.round((sustainedFrames / 22) * 100));
        setBlowProgress(pct);

        if (sustainedFrames >= 22) {
          triggerExtinguish();
          return;
        }

        rafAudioRef.current = requestAnimationFrame(detectBlow);
      };

      detectBlow();
    } catch {
      setMicState('denied');
    }
  }, [triggerExtinguish]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // HTML5 Canvas: Realistic flickering flame + smoke-to-stars transition
  useEffect(() => {
    const canvas = flameCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 220;
    const h = 210;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const wickX = w / 2;
    const wickY = h - 22;

    let tick = 0;
    let smokeSpawned = false;
    const particles = [];
    let rafId;

    const draw = () => {
      tick += 1;
      ctx.clearRect(0, 0, w, h);

      if (!litRef.current && !extinguishedRef.current) {
        // Candle is unlit; draw nothing on the flame canvas
      } else if (litRef.current && !extinguishedRef.current) {
        // Procedural flickering flame
        const sway =
          Math.sin(tick * 0.14) * 2.4 + Math.cos(tick * 0.27) * 1.2;
        const heightFlicker = Math.sin(tick * 0.21) * 3.5;
        const flameH = 44 + heightFlicker;

        // Warm ambient halo
        const halo = ctx.createRadialGradient(
          wickX + sway * 0.4,
          wickY - flameH * 0.45,
          2,
          wickX,
          wickY - flameH * 0.4,
          62
        );
        halo.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
        halo.addColorStop(0.45, 'rgba(245, 158, 11, 0.14)');
        halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(wickX, wickY - flameH * 0.4, 62, 0, Math.PI * 2);
        ctx.fill();

        // Outer golden-orange flame
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(wickX, wickY);
        ctx.bezierCurveTo(
          wickX - 15,
          wickY - flameH * 0.35,
          wickX - 9 + sway * 0.5,
          wickY - flameH * 0.78,
          wickX + sway,
          wickY - flameH
        );
        ctx.bezierCurveTo(
          wickX + 9 + sway * 0.5,
          wickY - flameH * 0.78,
          wickX + 15,
          wickY - flameH * 0.35,
          wickX,
          wickY
        );
        const outerGrad = ctx.createLinearGradient(
          wickX,
          wickY,
          wickX + sway,
          wickY - flameH
        );
        outerGrad.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
        outerGrad.addColorStop(0.25, '#F59E0B');
        outerGrad.addColorStop(0.7, '#FBBF24');
        outerGrad.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = outerGrad;
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#FBBF24';
        ctx.fill();
        ctx.restore();

        // Inner bright white-gold core
        ctx.beginPath();
        ctx.moveTo(wickX, wickY - 2);
        ctx.bezierCurveTo(
          wickX - 6,
          wickY - flameH * 0.28,
          wickX - 4 + sway * 0.4,
          wickY - flameH * 0.55,
          wickX + sway * 0.55,
          wickY - flameH * 0.68
        );
        ctx.bezierCurveTo(
          wickX + 4 + sway * 0.4,
          wickY - flameH * 0.55,
          wickX + 6,
          wickY - flameH * 0.28,
          wickX,
          wickY - 2
        );
        ctx.fillStyle = '#FFFBEB';
        ctx.fill();
      } else {
        // Spawn smoke particles rising and morphing into stars
        if (!smokeSpawned) {
          smokeSpawned = true;
          for (let i = 0; i < 34; i++) {
            particles.push({
              x: wickX + (Math.random() - 0.5) * 6,
              y: wickY - 4 - Math.random() * 10,
              vx: (Math.random() - 0.5) * 1.4,
              vy: -(1.1 + Math.random() * 1.8),
              size: 3.5 + Math.random() * 5.5,
              age: 0,
              morphAge: 28 + Math.random() * 24,
              starColor:
                i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#38BDF8' : '#C084FC',
              twinkleOffset: Math.random() * Math.PI * 2,
            });
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.age += 1;
          p.x += p.vx + Math.sin(p.age * 0.1 + p.twinkleOffset) * 0.45;
          p.y += p.vy;

          if (p.age < p.morphAge) {
            // Soft rising white smoke puff
            const progress = p.age / p.morphAge;
            const alpha = 0.48 * (1 - progress * 0.35);
            ctx.save();
            ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 + progress * 0.9), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            // Morphed into bright twinkling star!
            p.vy *= 0.985;
            const starAge = p.age - p.morphAge;
            const alpha = Math.max(0, 1 - starAge / 110);
            const twinkle =
              0.7 + 0.3 * Math.sin(tick * 0.15 + p.twinkleOffset);
            const r = Math.max(1.4, 3.2 * twinkle);

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.starColor;
            ctx.shadowBlur = 12;
            ctx.shadowColor = p.starColor;

            // 4-point star sparkle
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            if (alpha <= 0.01) {
              particles.splice(i, 1);
            }
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex flex-col items-center justify-center w-full max-w-md mx-auto px-4 pt-16 pb-10"
    >
      {/* Header badge */}
      <div className="mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium tracking-wider uppercase vision-glass-subtle text-sky-300">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span>Act II · Make a Wish</span>
      </div>

      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center text-white tracking-tight">
        {isExtinguished
          ? 'Wish Sent to the Stars'
          : isLit
            ? 'Blow Out the Candle'
            : 'Light the Birthday Candle'}
      </h2>
      <p className="mt-1.5 text-sm text-slate-300/80 text-center max-w-xs">
        {isExtinguished
          ? 'The smoke drifted upward and became part of tonight’s constellation.'
          : isLit
            ? 'Enable your mic and blow gently, or tap the button below.'
            : 'Tap the button below to strike the lighter and ignite the wick.'}
      </p>

      {/* 3D Glass & Neon Cake Container */}
      <div className="relative mt-2 flex flex-col items-center justify-center select-none">
        {/* Flame & Smoke Canvas positioned directly above wick */}
        <canvas
          ref={flameCanvasRef}
          className="w-[220px] h-[210px] -mb-6 pointer-events-none z-20"
        />

        {/* Sleek Matchstick / Spark Lighter beside the candle */}
        <AnimatePresence>
          {(!isLit || isLighting) && (
            <motion.div
              initial={{ opacity: 0, x: 74, y: 8, rotate: 28 }}
              animate={
                isLighting
                  ? {
                      opacity: 1,
                      x: [74, 18, 18, 84],
                      y: [8, -28, -28, 16],
                      rotate: [28, -32, -32, 35],
                    }
                  : { opacity: 1, x: 74, y: 8, rotate: 28 }
              }
              exit={{ opacity: 0, x: 96, y: 20, transition: { duration: 0.25 } }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-[146px] left-1/2 z-30 flex flex-col items-center origin-bottom"
              aria-hidden="true"
            >
              {/* Lighter spark / match flame */}
              <motion.div
                animate={
                  isLighting
                    ? { scale: [0.3, 1.35, 1.1, 0], opacity: [0, 1, 1, 0] }
                    : { scale: 0, opacity: 0 }
                }
                transition={{ duration: 1.05 }}
                className="w-4 h-6 -mb-1 rounded-full bg-gradient-to-t from-amber-500 via-amber-300 to-white shadow-[0_0_20px_#FBBF24]"
              />
              {/* Match head / igniter tip */}
              <div className="w-2.5 h-3.5 rounded-full bg-gradient-to-b from-amber-400 to-rose-500 shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
              {/* Sleek metallic-glass stick */}
              <div className="w-1.5 h-16 rounded-b-full bg-gradient-to-b from-amber-100/90 via-slate-300/75 to-slate-600/80 border border-white/25" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Candle Body */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Wick */}
          <div className="w-[2.5px] h-3 bg-slate-300 rounded-full -mb-0.5" />
          {/* Sleek Neon-Glass Candle Cylinder */}
          <div className="w-4 h-16 rounded-t-md rounded-b-sm bg-gradient-to-b from-amber-100/85 via-sky-200/40 to-purple-300/35 border border-white/30 shadow-[0_0_18px_rgba(251,191,36,0.35)] backdrop-blur-md relative overflow-hidden">
            <div className="absolute inset-y-0 left-0.5 w-1 bg-white/40 rounded-full" />
          </div>
        </div>

        {/* Top Tier — Frosted Glass & Neon Cyan Rim */}
        <div className="relative -mt-1 w-36 h-12 rounded-2xl vision-glass border border-sky-300/35 shadow-[0_0_28px_rgba(56,189,248,0.22)] flex items-center justify-center overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-sky-400/30 via-purple-400/30 to-amber-300/30 border-b border-white/20" />
          <div className="absolute inset-y-0 left-2 w-3 bg-white/10 blur-[2px] -skew-x-12" />
          <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-sky-200/70 mt-1">
            DEC 05
          </span>
        </div>

        {/* Bottom Tier — Frosted Glass & Lavender/Gold Rim */}
        <div className="relative -mt-1.5 w-52 h-16 rounded-2xl vision-glass border border-purple-300/30 shadow-[0_14px_40px_rgba(192,132,252,0.18)] flex items-center justify-center overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-r from-purple-400/25 via-sky-400/30 to-amber-400/25 border-b border-white/20" />
          <div className="absolute inset-y-0 left-3 w-4 bg-white/10 blur-[3px] -skew-x-12" />
          <span className="font-display text-xs tracking-[0.3em] uppercase text-amber-200/80 mt-1">
            TARA
          </span>
        </div>

        {/* Glowing Glass Pedestal Plate */}
        <div className="w-64 h-3.5 -mt-1 rounded-full bg-gradient-to-r from-sky-400/25 via-white/30 to-purple-400/25 border border-white/25 shadow-[0_8px_32px_rgba(56,189,248,0.3)] backdrop-blur-xl" />
      </div>

      {/* Controls */}
      <div className="mt-7 w-full flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {!isLit ? (
            <motion.button
              key="light-candle-btn"
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={handleLightCandle}
              disabled={isLighting}
              className="w-full max-w-xs py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(251,191,36,0.42)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer disabled:opacity-80"
            >
              <Flame className="w-4 h-4" />
              <span>{isLighting ? 'Igniting Wick...' : 'Light the Candle'}</span>
            </motion.button>
          ) : !isExtinguished ? (
            <motion.div
              key="blow-controls"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex flex-col items-center gap-3"
            >
              {/* Mic button & live blow progress */}
              {micState === 'idle' && (
                <button
                  type="button"
                  onClick={startListening}
                  className="w-full max-w-xs py-3 px-5 rounded-2xl vision-glass border border-sky-400/35 text-sky-200 font-medium text-sm flex items-center justify-center gap-2.5 hover:border-sky-300/60 hover:bg-sky-400/10 active:scale-[0.98] transition cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-sky-400" />
                  <span>Use Microphone to Blow</span>
                </button>
              )}

              {micState === 'listening' && (
                <div className="w-full max-w-xs p-3 rounded-2xl vision-glass-subtle border border-sky-400/30">
                  <div className="flex items-center justify-between text-xs text-sky-200 mb-2">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                      Listening for your breath...
                    </span>
                    <span className="font-mono text-sky-300">
                      {blowProgress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800/80 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-amber-300 transition-all duration-100"
                      style={{ width: `${blowProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {(micState === 'denied' || micState === 'unsupported') && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MicOff className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {micState === 'denied'
                      ? 'Mic access declined — use the button below'
                      : 'Mic unavailable — use the button below'}
                  </span>
                </div>
              )}

              {/* Instant seamless fallback button ALWAYS available */}
              <button
                type="button"
                onClick={triggerExtinguish}
                className="w-full max-w-xs py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400/90 via-amber-300/90 to-yellow-300/90 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(251,191,36,0.38)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                <span>Tap to Blow Candle</span>
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="continue-act3"
              type="button"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, duration: 0.45 }}
              onClick={onComplete}
              className="w-full max-w-xs py-3.5 px-6 rounded-2xl vision-glass border border-sky-400/45 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(56,189,248,0.28)] hover:border-sky-300/75 active:scale-[0.98] transition cursor-pointer"
            >
              <span>Explore the Constellation</span>
              <ArrowRight className="w-4 h-4 text-sky-300" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
