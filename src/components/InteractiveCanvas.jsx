import React, { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 250;
const PALETTE = ['#38BDF8', '#C084FC', '#FBBF24', '#E0F2FE'];

/**
 * Generates target [x, y] positions for 250 particles based on the active morph mode.
 */
function computeTargets(mode, width, height) {
  const targets = new Array(PARTICLE_COUNT);
  const cx = width / 2;
  const skyHeight = height * 0.62;

  if (mode === 'mountains') {
    // Three-peak mountain range silhouette + ridge stars
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = i / (PARTICLE_COUNT - 1);
      const x = width * 0.08 + t * width * 0.84;
      // Piecewise mountain profile
      let ridgeY;
      if (t < 0.34) {
        const lt = t / 0.34;
        ridgeY =
          skyHeight * 0.78 -
          Math.sin(lt * Math.PI) * (skyHeight * 0.32);
      } else if (t < 0.68) {
        const mt = (t - 0.34) / 0.34;
        ridgeY =
          skyHeight * 0.76 -
          Math.sin(mt * Math.PI) * (skyHeight * 0.48);
      } else {
        const rt = (t - 0.68) / 0.32;
        ridgeY =
          skyHeight * 0.78 -
          Math.sin(rt * Math.PI) * (skyHeight * 0.28);
      }
      // Scatter slightly below the ridge to give depth
      const depthOffset = (i % 5) * 8;
      targets[i] = { x, y: ridgeY + depthOffset };
    }
    return targets;
  }

  if (mode === 'ocean') {
    // Multi-crest sweeping wave ribbons
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const band = i % 3;
      const t = Math.floor(i / 3) / Math.ceil(PARTICLE_COUNT / 3);
      const x = width * 0.06 + t * width * 0.88;
      const baseY = skyHeight * (0.42 + band * 0.14);
      const amp = skyHeight * (0.14 - band * 0.025);
      const y =
        baseY +
        Math.sin(t * Math.PI * 3.2 + band * 0.9) * amp +
        Math.cos(t * Math.PI * 1.6) * (amp * 0.35);
      targets[i] = { x, y };
    }
    return targets;
  }

  if (mode === 'constellation') {
    // Sample "TARA" from an offscreen canvas for crisp, responsive star lettering
    const off = document.createElement('canvas');
    const offW = Math.min(Math.max(Math.floor(width * 0.86), 280), 760);
    const offH = Math.floor(offW * 0.34);
    off.width = offW;
    off.height = offH;
    const octx = off.getContext('2d');

    if (octx) {
      octx.clearRect(0, 0, offW, offH);
      const fontSize = Math.floor(offH * 0.72);
      octx.font = `700 ${fontSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText('TARA', offW / 2, offH / 2);

      const imgData = octx.getImageData(0, 0, offW, offH).data;
      const candidates = [];
      const step = Math.max(2, Math.floor(offW / 140));
      for (let py = 0; py < offH; py += step) {
        for (let px = 0; px < offW; px += step) {
          const alpha = imgData[(py * offW + px) * 4 + 3];
          if (alpha > 140) {
            candidates.push({ px, py });
          }
        }
      }

      if (candidates.length > 0) {
        const offsetX = cx - offW / 2;
        // Position TARA in the clear upper-sky window between string lights and Act 3 UI
        const offsetY = Math.max(82, Math.min(115, height * 0.11));
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const sample =
            candidates[Math.floor((i / PARTICLE_COUNT) * candidates.length)];
          targets[i] = {
            x: offsetX + sample.px,
            y: offsetY + sample.py,
          };
        }
        return targets;
      }
    }
  }

  // Default: 'ambient' night sky distribution
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Deterministic pseudo-random spread so particles settle smoothly
    const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const ry = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
    targets[i] = {
      x: rx * width,
      y: 24 + ry * (skyHeight * 0.88),
    };
  }
  return targets;
}

export default function InteractiveCanvas({
  morphMode = 'ambient',
  oceanIlluminated = false,
}) {
  const canvasRef = useRef(null);
  const morphModeRef = useRef(morphMode);
  const illuminatedRef = useRef(oceanIlluminated);
  const particlesRef = useRef([]);
  const targetsRef = useRef([]);
  const ripplesRef = useRef([]);
  const shootingStarsRef = useRef([]);
  const stardustRef = useRef([]);
  const firefliesRef = useRef([]);
  const sizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    morphModeRef.current = morphMode;
    const { width, height } = sizeRef.current;
    if (width > 0 && height > 0) {
      targetsRef.current = computeTargets(morphMode, width, height);
    }
  }, [morphMode]);

  useEffect(() => {
    illuminatedRef.current = oceanIlluminated;
  }, [oceanIlluminated]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const initSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newTargets = computeTargets(morphModeRef.current, width, height);
      targetsRef.current = newTargets;

      if (particlesRef.current.length === 0) {
        particlesRef.current = newTargets.map((t, i) => ({
          x: t.x,
          y: t.y,
          vx: 0,
          vy: 0,
          size: 1.1 + (i % 4) * 0.45,
          color: PALETTE[i % PALETTE.length],
          phase: i * 0.37,
          twinkleSpeed: 0.015 + (i % 5) * 0.004,
        }));
      }

      if (firefliesRef.current.length === 0) {
        firefliesRef.current = Array.from({ length: 18 }, (_, i) => ({
          x: Math.random() * width,
          y: height * (0.52 + Math.random() * 0.3),
          vy: -(0.22 + Math.random() * 0.35),
          driftPhase: i * 0.8,
          size: 1.6 + Math.random() * 1.8,
          color: i % 2 === 0 ? '#FBBF24' : '#38BDF8',
        }));
      }
    };

    initSize();
    window.addEventListener('resize', initSize);

    let lastRippleTime = 0;
    const spawnRipple = (x, y) => {
      const now = performance.now();
      if (now - lastRippleTime < 45) return;
      lastRippleTime = now;

      ripplesRef.current.push({
        x,
        y,
        radius: 4,
        maxRadius: 68 + Math.random() * 34,
        alpha: illuminatedRef.current ? 0.65 : 0.32,
      });
      if (ripplesRef.current.length > 24) {
        ripplesRef.current.shift();
      }
    };

    const spawnShootingStar = (startX, startY) => {
      const { width, height } = sizeRef.current;
      const x = startX ?? width * (0.15 + Math.random() * 0.7);
      const y = startY ?? height * (0.06 + Math.random() * 0.25);
      const angle = Math.PI * (0.16 + Math.random() * 0.14);
      const speed = 9 + Math.random() * 4;
      shootingStarsRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 75 + Math.random() * 45,
        alpha: 1,
        color: Math.random() > 0.45 ? '#FDE68A' : '#7DD3FC',
      });
      if (shootingStarsRef.current.length > 8) {
        shootingStarsRef.current.shift();
      }
    };

    const spawnStardustBurst = (x, y) => {
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
        const spd = 1.2 + Math.random() * 2.2;
        stardustRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          alpha: 0.95,
          size: 1.5 + Math.random() * 1.6,
          color: PALETTE[i % PALETTE.length],
        });
      }
      if (stardustRef.current.length > 96) {
        stardustRef.current.splice(0, stardustRef.current.length - 96);
      }
    };

    const handlePointerMove = (e) => {
      spawnRipple(e.clientX, e.clientY);
    };

    const handlePointerDown = (e) => {
      spawnRipple(e.clientX, e.clientY);
      if (e.clientY < sizeRef.current.height * 0.65) {
        spawnShootingStar(e.clientX, e.clientY);
        spawnStardustBurst(e.clientX, e.clientY);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        spawnRipple(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let tick = 0;

    const render = () => {
      tick += 1;
      const { width, height } = sizeRef.current;
      const isLit = illuminatedRef.current;
      const mode = morphModeRef.current;

      // Deep starry sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#040711');
      skyGrad.addColorStop(0.55, isLit ? '#08122B' : '#050A19');
      skyGrad.addColorStop(1, isLit ? '#0A1A3A' : '#040814');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle aurora / bioluminescent nebula glow
      if (isLit) {
        const aurora = ctx.createRadialGradient(
          width * 0.5,
          height * 0.68,
          10,
          width * 0.5,
          height * 0.68,
          width * 0.65
        );
        aurora.addColorStop(0, 'rgba(56, 189, 248, 0.11)');
        aurora.addColorStop(0.5, 'rgba(192, 132, 252, 0.05)');
        aurora.addColorStop(1, 'rgba(4, 7, 17, 0)');
        ctx.fillStyle = aurora;
        ctx.fillRect(0, 0, width, height);
      }

      // 1. Update & Draw 250 Sky Particles with Spring Physics
      const stiffness = mode === 'ambient' ? 0.018 : 0.055;
      const damping = mode === 'ambient' ? 0.88 : 0.78;
      const particles = particlesRef.current;
      const targets = targetsRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const target = targets[i] || { x: width / 2, y: height / 3 };

        const floatX =
          mode === 'ambient'
            ? Math.sin(tick * 0.012 + p.phase) * 10
            : Math.sin(tick * 0.025 + p.phase) * 1.4;
        const floatY =
          mode === 'ambient'
            ? Math.cos(tick * 0.01 + p.phase) * 8
            : Math.cos(tick * 0.022 + p.phase) * 1.4;

        const dx = target.x + floatX - p.x;
        const dy = target.y + floatY - p.y;

        p.vx = (p.vx + dx * stiffness) * damping;
        p.vy = (p.vy + dy * stiffness) * damping;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle =
          0.52 + 0.48 * Math.sin(tick * p.twinkleSpeed + p.phase);
        const radius =
          mode === 'constellation' ? p.size * 1.25 : p.size;

        ctx.save();
        ctx.globalAlpha = twinkle * (isLit ? 0.95 : 0.72);
        ctx.fillStyle = mode === 'constellation' ? '#FEF3C7' : p.color;
        ctx.shadowBlur = mode === 'constellation' ? 12 : 8;
        ctx.shadowColor = mode === 'constellation' ? '#FBBF24' : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1b. Delicate constellation lines when spelling "TARA"
      if (mode === 'constellation') {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
        ctx.lineWidth = 0.7;
        for (let i = 0; i < particles.length; i += 2) {
          const a = particles[i];
          for (let j = i + 1; j < Math.min(i + 10, particles.length); j++) {
            const b = particles[j];
            const distSq = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
            if (distSq < 625) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      // 1c. Periodic Shooting Stars & Tap Stardust
      if (isLit && tick % 210 === 40) {
        spawnShootingStar();
      }
      for (let i = shootingStarsRef.current.length - 1; i >= 0; i--) {
        const s = shootingStarsRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha *= 0.965;
        if (s.alpha < 0.03) {
          shootingStarsRef.current.splice(i, 1);
          continue;
        }
        const tailX = s.x - s.vx * (s.length / 10);
        const tailY = s.y - s.vy * (s.length / 10);
        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(254, 243, 199, ${s.alpha})`);
        grad.addColorStop(0.35, `rgba(56, 189, 248, ${s.alpha * 0.6})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = stardustRef.current.length - 1; i >= 0; i--) {
        const d = stardustRef.current[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.96;
        d.vy *= 0.96;
        d.alpha *= 0.94;
        if (d.alpha < 0.03) {
          stardustRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 1d. Bioluminescent Fireflies rising from the ocean when illuminated
      if (isLit) {
        firefliesRef.current.forEach((f, idx) => {
          f.y += f.vy;
          f.x += Math.sin(tick * 0.02 + f.driftPhase) * 0.35;
          if (f.y < height * 0.15) {
            f.y = height * (0.72 + Math.random() * 0.15);
            f.x = Math.random() * width;
          }
          const glowAlpha = 0.3 + 0.5 * Math.sin(tick * 0.04 + idx);
          ctx.save();
          ctx.globalAlpha = Math.max(0.08, glowAlpha);
          ctx.fillStyle = f.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = f.color;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // 2. Minimalist Mountain Silhouettes above the ocean horizon
      const horizonY = height * 0.74;

      // Far mountain layer
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width * 0.16, horizonY - height * 0.09);
      ctx.lineTo(width * 0.34, horizonY - height * 0.03);
      ctx.lineTo(width * 0.54, horizonY - height * 0.13);
      ctx.lineTo(width * 0.76, horizonY - height * 0.04);
      ctx.lineTo(width * 0.9, horizonY - height * 0.08);
      ctx.lineTo(width, horizonY - height * 0.02);
      ctx.lineTo(width, horizonY + 12);
      ctx.lineTo(0, horizonY + 12);
      ctx.closePath();
      ctx.fillStyle = isLit
        ? 'rgba(12, 22, 50, 0.88)'
        : 'rgba(8, 13, 28, 0.9)';
      ctx.fill();

      // Near mountain layer
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 6);
      ctx.lineTo(width * 0.12, horizonY - height * 0.04);
      ctx.lineTo(width * 0.28, horizonY - height * 0.01);
      ctx.lineTo(width * 0.45, horizonY - height * 0.075);
      ctx.lineTo(width * 0.65, horizonY - height * 0.015);
      ctx.lineTo(width * 0.84, horizonY - height * 0.06);
      ctx.lineTo(width, horizonY);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = isLit
        ? 'rgba(7, 14, 34, 0.96)'
        : 'rgba(5, 9, 20, 0.98)';
      ctx.fill();

      // 3. Multi-layered Bioluminescent Ocean Waves
      const waveLayers = [
        {
          yOffset: 0,
          amp: 7,
          freq: 0.008,
          speed: 0.022,
          color: isLit
            ? 'rgba(56, 189, 248, 0.14)'
            : 'rgba(15, 23, 42, 0.55)',
          stroke: isLit ? 'rgba(56, 189, 248, 0.45)' : 'rgba(148,163,184,0.1)',
        },
        {
          yOffset: height * 0.055,
          amp: 9,
          freq: 0.011,
          speed: -0.018,
          color: isLit
            ? 'rgba(14, 116, 144, 0.22)'
            : 'rgba(10, 17, 40, 0.72)',
          stroke: isLit ? 'rgba(192, 132, 252, 0.35)' : 'rgba(148,163,184,0.08)',
        },
        {
          yOffset: height * 0.12,
          amp: 11,
          freq: 0.007,
          speed: 0.015,
          color: isLit
            ? 'rgba(6, 18, 44, 0.88)'
            : 'rgba(4, 7, 17, 0.92)',
          stroke: isLit ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148,163,184,0.06)',
        },
      ];

      waveLayers.forEach((layer, idx) => {
        const baseWaveY = horizonY + layer.yOffset;
        const getWaveY = (x) =>
          baseWaveY +
          Math.sin(x * layer.freq + tick * layer.speed + idx * 1.5) *
            layer.amp +
          Math.cos(x * layer.freq * 0.5 - tick * layer.speed * 0.8) *
            (layer.amp * 0.45);

        ctx.beginPath();
        ctx.moveTo(0, getWaveY(0));
        for (let x = 14; x < width; x += 14) {
          ctx.lineTo(x, getWaveY(x));
        }
        ctx.lineTo(width, getWaveY(width));
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = layer.color;
        ctx.fill();

        // Bioluminescent crest line
        ctx.beginPath();
        ctx.moveTo(0, getWaveY(0));
        for (let x = 14; x < width; x += 14) {
          ctx.lineTo(x, getWaveY(x));
        }
        ctx.lineTo(width, getWaveY(width));
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = isLit ? 1.5 : 0.8;
        if (isLit) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = idx === 1 ? '#C084FC' : '#38BDF8';
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // 4. Cursor / Touch Bioluminescent Water Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const r = ripplesRef.current[i];
        r.radius += 1.65;
        r.alpha *= 0.955;

        if (r.alpha < 0.02 || r.radius >= r.maxRadius) {
          ripplesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#38BDF8';
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', initSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
