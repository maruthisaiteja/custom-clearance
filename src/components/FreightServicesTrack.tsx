import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AirplaneTilt,
  ArrowLeft,
  ArrowRight,
  Bank,
  FileText,
  Scales,
  ShieldCheck,
  Truck,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { getLiveScrollSpeedKmh, scrollToTarget } from '../lib/motion';
import { MeridianPillCTA } from './MeridianPrimitives';

const SERVICE_ICONS = [FileText, Scales, ShieldCheck, Bank, AirplaneTilt, Truck];

function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface CutoutAssets {
  stack: HTMLImageElement | null;
  reach: HTMLImageElement | null;
  container: HTMLImageElement | null;
  truck: HTMLImageElement | null;
  ready: boolean;
}

export const FreightServicesTrack: React.FC = () => {
  const { t, locale } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const apronRef = useRef<HTMLDivElement>(null);
  const backdropWordRef = useRef<HTMLDivElement>(null);
  const telemetryRef = useRef<HTMLDivElement>(null);
  const speedTextRef = useRef<HTMLSpanElement>(null);
  const bottomControlsRef = useRef<HTMLDivElement>(null);
  const prepHintRef = useRef<HTMLDivElement>(null);
  const prepBarRef = useRef<HTMLDivElement>(null);
  const phaseBadgeRef = useRef<HTMLSpanElement>(null);

  const metricsRef = useRef({ phaseA: 1800, phaseB: 1800, stripWidth: 2400 });
  const animRef = useRef({ q: 0, r: 0, wheelAngle: 0, lastTs: performance.now() });
  const [manualStep, setManualStep] = useState(0);

  // Compute exact sticky runway height cleanly in layout phase
  useLayoutEffect(() => {
    const recompute = () => {
      const sectionEl = sectionRef.current;
      const stripEl = stripRef.current;
      if (!sectionEl || !stripEl) return;

      if (window.innerWidth < 1024) {
        sectionEl.style.height = 'auto';
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight || 900;
      const stripW = stripEl.scrollWidth || 2400;

      const phaseA = Math.round(vh * 2.05);
      const travel = Math.max(vw * 0.9, stripW - vw * 0.48 + 140);
      const phaseB = Math.round(Math.max(vh * 1.65, travel * 1.04));

      metricsRef.current = { phaseA, phaseB, stripWidth: stripW };
      sectionEl.style.height = `${vh + phaseA + phaseB}px`;
    };

    recompute();
    window.addEventListener('resize', recompute, { passive: true });
    document.fonts?.ready?.then(recompute);

    const ro = stripRef.current && 'ResizeObserver' in window
      ? new ResizeObserver(recompute)
      : null;
    if (ro && stripRef.current) ro.observe(stripRef.current);

    return () => {
      window.removeEventListener('resize', recompute);
      ro?.disconnect();
    };
  }, [locale]);

  // Preload transparent RGBA cutouts + drive 60fps damped Canvas2D & horizontal services rail
  useEffect(() => {
    const assets: CutoutAssets = {
      stack: null,
      reach: null,
      container: null,
      truck: null,
      ready: false,
    };

    const loadImg = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });

    let alive = true;
    Promise.all([
      loadImg('/images/rig-container-stack.png'),
      loadImg('/images/rig-reach-stacker.png'),
      loadImg('/images/rig-container-navy.png'),
      loadImg('/images/rig-truck-empty.png'),
    ]).then(([stack, reach, container, truck]) => {
      if (!alive) return;
      assets.stack = stack;
      assets.reach = reach;
      assets.container = container;
      assets.truck = truck;
      assets.ready = true;
    });

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let rafId = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);

      const vw = window.innerWidth;
      const vh = window.innerHeight || 900;
      if (vw < 1024) return;

      const sectionEl = sectionRef.current;
      const canvas = canvasRef.current;
      const apronEl = apronRef.current;
      const stripEl = stripRef.current;
      const wordEl = backdropWordRef.current;
      if (!sectionEl || !canvas || !apronEl || !stripEl) return;

      const rect = sectionEl.getBoundingClientRect();
      // Skip expensive redraw when far off-screen
      if (rect.bottom < -300 || rect.top > vh + 300) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - animRef.current.lastTs) / 1000));
      animRef.current.lastTs = now;

      const { phaseA, phaseB, stripWidth } = metricsRef.current;
      const scrolledIn = clamp(-rect.top, 0, phaseA + phaseB);
      const targetQ = clamp(scrolledIn / Math.max(1, phaseA), 0, 1);
      const targetR = clamp((scrolledIn - phaseA) / Math.max(1, phaseB), 0, 1);

      // Exponential smoothing for butter-smooth mechanical interpolation on wheel ticks
      const damp = 1 - Math.exp(-13 * dt);
      animRef.current.q += (targetQ - animRef.current.q) * damp;
      animRef.current.r += (targetR - animRef.current.r) * damp;

      const q = animRef.current.q;
      const r = animRef.current.r;
      const isRtl = document.documentElement.dir === 'rtl';

      // Smooth horizon elevation (80% viewport during yard pickup -> 46% for horizontal freight corridor)
      const pullT = smoothstep(0.60, 0.94, q);
      const yHorizon = lerp(vh * 0.80, vh * 0.46, pullT);
      const camScale = lerp(1.20, 1.0, pullT);

      // Speedometer readout
      const kmh = getLiveScrollSpeedKmh();
      if (speedTextRef.current) {
        speedTextRef.current.textContent = String(kmh).padStart(2, '0');
      }
      if (telemetryRef.current) {
        const telOp = smoothstep(0.55, 0.88, q);
        telemetryRef.current.style.opacity = telOp.toFixed(3);
      }
      if (phaseBadgeRef.current) {
        phaseBadgeRef.current.textContent =
          q < 0.54
            ? 'PHASE 01 · REACH-STACKER LOADING'
            : q < 0.92
              ? 'PHASE 02 · CHASSIS TWIST-LOCK'
              : '06 CHA DISCIPLINES · SCROLLING';
      }

      // 1. Update Dark Tarmac Apron position (top aligns to wheel ground contact yHorizon)
      apronEl.style.top = `${yHorizon.toFixed(1)}px`;

      // Cross-fade preparation hint out & horizontal strip in seamlessly during camera pull-back
      const cardsAlpha = smoothstep(0.76, 0.98, q);
      const prepAlpha = 1 - smoothstep(0.68, 0.90, q);

      if (prepHintRef.current) {
        prepHintRef.current.style.opacity = prepAlpha.toFixed(3);
        prepHintRef.current.style.pointerEvents = prepAlpha > 0.1 ? 'auto' : 'none';
      }
      if (prepBarRef.current) {
        prepBarRef.current.style.width = `${(clamp(q / 0.85, 0, 1) * 100).toFixed(1)}%`;
      }

      // 2. Monumental Watermark behind transparent canvas (z-[8] < canvas z-[12])
      if (wordEl) {
        const wordSpan = wordEl.firstElementChild as HTMLElement | null;
        const wordH = wordSpan ? wordSpan.offsetHeight : 140;
        const wordOp = smoothstep(0.72, 0.98, q);
        wordEl.style.opacity = wordOp.toFixed(3);
        wordEl.style.top = `${(yHorizon - wordH * 0.82).toFixed(1)}px`;
        const wTravel = Math.max(vw * 0.9, (wordSpan?.offsetWidth || vw) + vw * 0.4);
        const wx = isRtl
          ? lerp(-vw * 0.4, wTravel * 0.45, r)
          : lerp(vw * 0.24, -wTravel * 0.48, r);
        wordEl.style.transform = `translate3d(${wx.toFixed(1)}px, 0, 0)`;
      }

      // 3. Horizontal Services Card Strip + per-card cobalt-to-white text sweep
      const startX = isRtl ? -vw * 0.56 : vw * 0.56;
      const endX = isRtl ? Math.max(vw * 0.65, stripWidth - vw + 100) : -Math.max(vw * 0.65, stripWidth - vw + 100);
      const curX = lerp(startX, endX, r);

      stripEl.style.opacity = cardsAlpha.toFixed(3);
      stripEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${(1 - cardsAlpha) * 26}px, 0)`;

      if (bottomControlsRef.current) {
        bottomControlsRef.current.style.opacity = cardsAlpha.toFixed(3);
        bottomControlsRef.current.style.transform = `translate3d(0, ${((1 - cardsAlpha) * 18).toFixed(1)}px, 0)`;
      }

      const cards = stripEl.querySelectorAll<HTMLElement>('.freight-service-card');
      cards.forEach((card) => {
        const cRect = card.getBoundingClientRect();
        const frac = isRtl
          ? (cRect.right - vw * 0.04) / (vw * 0.34)
          : (vw * 0.96 - cRect.left) / (vw * 0.34);
        const clampedSweep = Math.max(-0.35, Math.min(1.65, frac)) * 100;
        card.style.setProperty('--sweep', `${clampedSweep.toFixed(1)}%`);
      });

      // 4. Draw Transparent 60fps Reach-Stacker + Container + Truck Stage on <canvas>
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      ctx.clearRect(0, 0, cw, ch);

      const rigH = Math.min(ch * 0.225, cw * 0.138) * camScale;
      const rigW = rigH * (1304 / 388);
      const truckX = lerp(cw * 0.35, (cw - rigW) * 0.45, pullT);

      // Subtle touchdown suspension squish & rebound + live highway hum during scroll
      const tTouch = clamp((q - 0.50) / 0.09, 0, 1);
      const squishPx = Math.sin(tTouch * Math.PI) * 3.2 * Math.exp(-tTouch * 1.2);
      const roadHumY = Math.sin(now * 0.025) * Math.min(1.2, kmh * 0.025) * smoothstep(0.8, 1, q);

      const truckGroundY = yHorizon + roadHumY;
      const deckY = truckGroundY - 0.299 * rigH + squishPx;
      const deckLeft = truckX + 0.015 * rigW;
      const deckW = 0.717 * rigW;

      const contW = deckW;
      const contH = contW / (1134 / 356);

      // Update wheel rotation proportional to scroll speed & vehicle slide
      animRef.current.wheelAngle += (kmh * 0.035 + Math.abs(targetQ - q) * 8) * dt;

      // Ground contact shadows right along tarmac line yHorizon
      const drawAxleShadow = (cxPos: number, radiusX: number, opacity: number) => {
        if (opacity <= 0.01) return;
        const grad = ctx.createRadialGradient(cxPos, yHorizon, 1, cxPos, yHorizon, radiusX);
        grad.addColorStop(0, `rgba(11, 14, 20, ${(0.34 * opacity).toFixed(2)})`);
        grad.addColorStop(0.6, `rgba(11, 14, 20, ${(0.12 * opacity).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(11, 14, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cxPos, yHorizon - 1, radiusX, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      };

      // A. Left Yard Container Stack (visible during yard pickup q = 0 -> 0.42)
      const stackFadeOut = 1 - smoothstep(0.18, 0.42, q);
      if (assets.stack && assets.stack.complete && stackFadeOut > 0.01) {
        const stackH = contH * 2.02;
        const stackW = stackH * (1141 / 622);
        const stackSlide = easeInOutCubic(smoothstep(0.06, 0.40, q)) * (stackW + cw * 0.14);
        const stackX = cw * 0.04 - stackSlide;
        const stackY = yHorizon - stackH;

        ctx.save();
        ctx.globalAlpha = stackFadeOut;
        ctx.drawImage(assets.stack, stackX, stackY, stackW, stackH);
        ctx.restore();
      }

      // B. Base Semi-Truck Chassis + Tractor Cab
      drawAxleShadow(truckX + rigW * 0.16, rigW * 0.11, 1);
      drawAxleShadow(truckX + rigW * 0.56, rigW * 0.08, 1);
      drawAxleShadow(truckX + rigW * 0.84, rigW * 0.09, 1);

      if (assets.truck && assets.truck.complete) {
        ctx.drawImage(assets.truck, truckX, truckGroundY - rigH, rigW, rigH);
      }

      // C. Reach-Stacker Motion + Lowering Navy Container
      const approachT = easeInOutCubic(smoothstep(0.0, 0.25, q));
      const dropT = easeInOutCubic(smoothstep(0.25, 0.54, q));
      const hoistUpT = easeInOutCubic(smoothstep(0.55, 0.66, q));
      const retractT = easeInOutCubic(smoothstep(0.58, 0.86, q));

      const flatbedCenterX = deckLeft + contW * 0.5;
      const carryCenterX = lerp(cw * 0.22 + contW * 0.25, flatbedCenterX, approachT);

      const rsH = rigH * 2.18;
      const rsW = rsH * (1105 / 685);
      // Reach-stacker spreader tip is at x=0.871*rsW, y=0.451*rsH
      const spreaderRestY = yHorizon - (1 - 0.451) * rsH;
      const rsRestX = carryCenterX - 0.871 * rsW;
      const rsX = rsRestX - retractT * (cw * 0.92);
      const rsOpacity = 1 - smoothstep(0.72, 0.86, q);

      // Elevated carry position right below hazard spreader beam vs seated flush onto flatbed deck beam
      const carryContY = spreaderRestY + 4;
      const seatedContY = deckY - contH + Math.max(5, rigH * 0.032);
      const currentContY = lerp(carryContY, seatedContY, dropT);
      const currentContX = lerp(carryCenterX - contW * 0.5, deckLeft, approachT);

      // Draw Reach-Stacker behind hanging/seated container when still active
      if (assets.reach && assets.reach.complete && rsOpacity > 0.01) {
        drawAxleShadow(rsX + rsW * 0.20, rsW * 0.14, rsOpacity);
        drawAxleShadow(rsX + rsW * 0.62, rsW * 0.15, rsOpacity);

        ctx.save();
        ctx.globalAlpha = rsOpacity;

        // Articulated hydraulic lift neck & twin corner steel spreader clamps bridging boom to container
        const spreaderBeamX = rsX + 0.871 * rsW;
        const neckTopY = spreaderRestY - 8;
        const activeHeadY = lerp(currentContY, neckTopY, hoistUpT);
        const spanW = Math.min(rsW * 0.24, contW * 0.86);

        if (activeHeadY > neckTopY + 4) {
          ctx.strokeStyle = '#181c24';
          ctx.lineWidth = Math.max(3, 4.5 * camScale);
          // Central steel telescoping mast
          ctx.beginPath();
          ctx.moveTo(spreaderBeamX, neckTopY);
          ctx.lineTo(spreaderBeamX, activeHeadY);
          ctx.stroke();

          // Stabilizer hoist cables to outer container locks
          ctx.lineWidth = Math.max(1.5, 2.2 * camScale);
          ctx.strokeStyle = '#2c3340';
          ctx.beginPath();
          ctx.moveTo(spreaderBeamX - spanW * 0.36, neckTopY + 2);
          ctx.lineTo(currentContX + contW * 0.06, activeHeadY + 4);
          ctx.moveTo(spreaderBeamX + spanW * 0.36, neckTopY + 2);
          ctx.lineTo(currentContX + contW * 0.94, activeHeadY + 4);
          ctx.stroke();

          // Horizontal lock beam at container top
          ctx.fillStyle = '#d4a017';
          ctx.fillRect(currentContX + contW * 0.04, activeHeadY - 3, contW * 0.92, 5);
        }

        ctx.drawImage(assets.reach, rsX, yHorizon - rsH, rsW, rsH);
        ctx.restore();
      }

      // Draw Deep Navy 40ft Container (first lifted cleanly, then locked flush onto flatbed chassis)
      if (assets.container && assets.container.complete) {
        ctx.drawImage(assets.container, currentContX, currentContY, contW, contH);
      }

      // Twist-lock cobalt status pins on flatbed once container settles
      if (dropT > 0.92) {
        const lockAlpha = smoothstep(0.92, 0.99, dropT);
        ctx.save();
        ctx.fillStyle = `rgba(47, 99, 255, ${(0.85 * lockAlpha).toFixed(2)})`;
        const pinW = Math.max(5, 6 * camScale);
        ctx.fillRect(deckLeft + 4, deckY - 2, pinW, 4);
        ctx.fillRect(deckLeft + contW - pinW - 4, deckY - 2, pinW, 4);
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [locale]);

  const nudgeHorizontal = (dir: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(3, manualStep + dir));
    setManualStep(nextIdx);
    const el = sectionRef.current;
    if (!el) return;
    const { phaseA, phaseB } = metricsRef.current;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const targetY = sectionTop + phaseA + (nextIdx / 3) * phaseB * 0.92;
    scrollToTarget(targetY);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="scroll-mt-[68px] relative z-20 w-full bg-white"
    >
      {/* DESKTOP STICKY 2-PHASE INDUSTRIAL YARD + HORIZONTAL SERVICES STAGE */}
      <div className="hidden lg:block sticky top-0 h-screen w-full overflow-hidden bg-white">
        {/* Top Telemetry Bar (clears fixed Navbar safely) */}
        <div
          ref={telemetryRef}
          className="relative z-20 max-w-[1440px] w-full mx-auto px-10 pt-[78px] flex items-center justify-between transition-opacity duration-200"
        >
          <div className="inline-flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.08em] text-[#0d1117]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#2f63ff]" />
            <span>
              <span ref={speedTextRef} className="tabular-nums">
                00
              </span>{' '}
              KM/H
            </span>
            <span className="text-[#687385]">HYD CLEARANCE CORRIDOR</span>
          </div>
          <span
            ref={phaseBadgeRef}
            className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-[#687385]"
          >
            PHASE 01 · REACH-STACKER LOADING
          </span>
        </div>

        {/* Monumental Display Watermark gliding behind pure transparent vehicle canvas */}
        <div
          ref={backdropWordRef}
          aria-hidden="true"
          className="track-darken-word absolute left-0 z-[8] whitespace-nowrap will-change-transform opacity-0"
        >
          <span className="font-monument text-[140px] xl:text-[185px] leading-[0.8] uppercase tracking-[-0.01em] block">
            {t.services.giantWord}
          </span>
        </div>

        {/* 60fps Transparent HiDPI Reach-Stacker + Semi-Truck Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Animated reach-stacker loading 40ft container onto EasyWay Customs semi-truck chassis"
          className="absolute inset-0 z-[12] w-full h-full pointer-events-none select-none block"
        />

        {/* Dynamic Dark Tarmac Apron (#0b0e14) elevating smoothly from 80% -> 46% height */}
        <div
          ref={apronRef}
          className="dark-surface absolute inset-x-0 bottom-0 z-[14] bg-[#0b0e14] text-white border-t border-white/10 flex flex-col justify-between overflow-hidden"
          style={{ top: '80%' }}
        >
          {/* Yard Load Progress Indicator (visible while tarmac is at 80% yard depth) */}
          <div
            ref={prepHintRef}
            className="absolute inset-0 px-10 flex items-center justify-between max-w-[1440px] mx-auto"
          >
            <div className="space-y-1.5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#78a2ff]">
                RGIA / ICD YARD TRANSFER IN PROGRESS
              </p>
              <p className="font-body text-[14px] text-white/75">
                Keep scrolling to seat the 40ft container onto the flatbed and open our six CHA disciplines.
              </p>
            </div>
            <div className="w-[240px] space-y-1.5 shrink-0">
              <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  ref={prepBarRef}
                  className="h-full bg-[#2f63ff] rounded-full transition-none"
                  style={{ width: '0%' }}
                />
              </div>
              <p className="font-mono-tech text-[10px] tracking-[0.08em] text-white/45 text-end uppercase">
                CHASSIS LOCK SEQUENCE
              </p>
            </div>
          </div>

          {/* Horizontal Services Rail (fades & glides across once camera pulls back) */}
          <div className="relative flex-1 flex flex-col justify-between pt-8 pb-6">
            <div className="overflow-hidden w-full">
              <div
                ref={stripRef}
                className="px-10 lg:px-14 flex flex-row items-start w-max will-change-transform opacity-0"
              >
                {/* Lead Headline Column */}
                <div className="w-[480px] pe-12 shrink-0 space-y-4">
                  <h2 className="font-monument text-[44px] xl:text-[52px] uppercase leading-[0.96]">
                    {t.services.trackLeadLines.map((line, idx) => (
                      <span
                        key={`${idx}-${line}`}
                        className={`block ${
                          idx === t.services.trackLeadLines.length - 1
                            ? 'text-[#4f83ff]'
                            : 'text-white'
                        }`}
                      >
                        {line}
                      </span>
                    ))}
                  </h2>

                  <p className="font-body text-[15px] leading-[1.55] text-white/70 max-w-[400px]">
                    {t.services.trackSummary}
                  </p>

                  <div className="pt-1">
                    <MeridianPillCTA
                      label={t.services.cta}
                      variant="outline-dark"
                      onClick={() => scrollToTarget('#contact', -72)}
                    />
                  </div>
                </div>

                {/* 6 EasyWay CHA Service Cards */}
                <div className="flex flex-row">
                  {t.services.items.map((service, idx) => {
                    const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                    return (
                      <article
                        key={service.title}
                        className="freight-service-card w-[295px] shrink-0 border-s border-white/12 px-7 py-2 flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="w-7 h-7 text-[#4f83ff]" weight="regular" />
                          <span className="font-mono-tech text-[11px] text-white/40">
                            0{idx + 1}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="sweep-text font-monument text-[24px] uppercase leading-[1.06]">
                            {service.title}
                          </h3>
                          <p className="sweep-text-sub font-body text-[13.5px] leading-[1.52]">
                            {service.description}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Rail Controls */}
            <div
              ref={bottomControlsRef}
              className="px-10 max-w-[1440px] w-full mx-auto flex items-center justify-between gap-4 opacity-0"
            >
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => nudgeHorizontal(-1)}
                  aria-label="Scroll services backward"
                  className="w-9 h-9 rounded-full border border-white/20 hover:border-white text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeHorizontal(1)}
                  aria-label="Scroll services forward"
                  className="w-9 h-9 rounded-full border border-white/20 hover:border-white text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-tech text-[10.5px] text-white/45 ms-2">
                  06 HYDERABAD CHA DISCIPLINES
                </span>
              </div>

              <button
                type="button"
                onClick={() => scrollToTarget('#why-us', -72)}
                className="px-5 py-2 rounded-full border border-white/25 hover:border-white text-white/85 hover:text-white font-mono-tech text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer"
              >
                {t.process.eyebrow} · 05 STEPS
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET CLEAN STUDIO STACK (< 1024px) */}
      <div className="lg:hidden w-full bg-white">
        <div className="relative pt-10 pb-2 px-5 overflow-hidden">
          <p className="font-mono-tech text-[11px] tracking-[0.08em] text-[#2f63ff] uppercase mb-2">
            HYD CLEARANCE CORRIDOR · 06 CHA DISCIPLINES
          </p>
          <div className="relative h-[160px] flex items-end justify-center">
            <span
              aria-hidden="true"
              className="font-monument text-[54px] text-[#e6eaf3] uppercase leading-none absolute inset-x-0 bottom-5 text-center whitespace-nowrap select-none pointer-events-none"
            >
              {t.services.giantWord}
            </span>
            <img
              src="/images/rig-truck-loaded.png"
              alt="EasyWay Customs intermodal cargo truck"
              className="relative z-10 w-full max-w-[440px] h-auto object-contain object-bottom"
            />
          </div>
        </div>

        <div className="dark-surface bg-[#0b0e14] text-white px-5 py-10 space-y-8 border-t border-white/10">
          <div className="space-y-3">
            <h2 className="font-monument text-[34px] sm:text-[42px] uppercase leading-[0.98]">
              {t.services.trackLeadLines.map((line, idx) => (
                <span
                  key={`${idx}-${line}`}
                  className={`block ${
                    idx === t.services.trackLeadLines.length - 1 ? 'text-[#4f83ff]' : 'text-white'
                  }`}
                >
                  {line}
                </span>
              ))}
            </h2>
            <p className="font-body text-[14.5px] leading-[1.55] text-white/70 max-w-[460px]">
              {t.services.trackSummary}
            </p>
            <div className="pt-1">
              <MeridianPillCTA
                label={t.services.cta}
                variant="outline-dark"
                onClick={() => scrollToTarget('#contact', -72)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {t.services.items.map((service, idx) => {
              const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
              return (
                <article
                  key={service.title}
                  className="pt-4 border-t border-white/12 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-6 h-6 text-[#4f83ff]" weight="regular" />
                    <span className="font-mono-tech text-[11px] text-white/40">0{idx + 1}</span>
                  </div>
                  <h3 className="font-monument text-[22px] uppercase leading-[1.08] text-white">
                    {service.title}
                  </h3>
                  <p className="font-body text-[13.5px] leading-[1.5] text-white/68">
                    {service.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
