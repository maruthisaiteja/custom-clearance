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

// Verified exact pixel anchors from split_reach_stacker.py
const RS_FULL_H = 685;
const RS_BASE_TURRET = { x: 164, y: 22 };
const RS_BASE_H = 421;
const RS_BASE_LUG_REL = { x: 569 - 164, y: 250 - 22 }; // (+405, +228)
const RS_BOOM_PIVOT = { x: 122, y: 282 };
const RS_BOOM_LUG_REL = { x: 326 - 122, y: 176 - 282 }; // (+204, -106)
const RS_BOOM_TIP_REL = { x: 917 - 122, y: 150 - 282 }; // (+795, -132)
const RS_SPREADER_PIVOT = { x: 128, y: 22 };
const RS_SPREADER_H = 186;
const RS_SPREADER_FORK_BELOW_TIP = RS_SPREADER_H - RS_SPREADER_PIVOT.y; // 164

interface RigAssets {
  stack: HTMLImageElement | null;
  rsBase: HTMLImageElement | null;
  rsBoom: HTMLImageElement | null;
  rsSpreader: HTMLImageElement | null;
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

  const metricsRef = useRef({ phaseA: 600, phaseB: 1350, stripWidth: 2300 });
  const animRef = useRef({ q: 0, r: 0, lastTs: performance.now() });
  const [manualStep, setManualStep] = useState(0);

  // Fast, tightly paced sticky runway (~50%+ faster than before while keeping smooth physics)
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
      const stripW = stripEl.scrollWidth || 2300;

      // Fast-paced Phase A (~0.68 * vh) + agile horizontal card travel (~0.88x ratio)
      const phaseA = Math.round(vh * 0.68);
      const travel = Math.max(vw * 0.72, stripW - vw * 0.45 + 110);
      const phaseB = Math.round(Math.max(vh * 1.1, travel * 0.84));

      metricsRef.current = { phaseA, phaseB, stripWidth: stripW };
      sectionEl.style.height = `${vh + phaseA + phaseB}px`;
    };

    recompute();
    window.addEventListener('resize', recompute, { passive: true });
    document.fonts?.ready?.then(recompute);

    const ro =
      stripRef.current && 'ResizeObserver' in window
        ? new ResizeObserver(recompute)
        : null;
    if (ro && stripRef.current) ro.observe(stripRef.current);

    return () => {
      window.removeEventListener('resize', recompute);
      ro?.disconnect();
    };
  }, [locale]);

  // Preload articulated RGBA cutouts + run 60fps mechanical kinematics & horizontal track
  useEffect(() => {
    const assets: RigAssets = {
      stack: null,
      rsBase: null,
      rsBoom: null,
      rsSpreader: null,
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
      loadImg('/images/rig-stacker-base.png'),
      loadImg('/images/rig-stacker-boom.png'),
      loadImg('/images/rig-stacker-spreader.png'),
      loadImg('/images/rig-container-navy.png'),
      loadImg('/images/rig-truck-empty.png'),
    ]).then(([stack, rsBase, rsBoom, rsSpreader, container, truck]) => {
      if (!alive) return;
      assets.stack = stack;
      assets.rsBase = rsBase;
      assets.rsBoom = rsBoom;
      assets.rsSpreader = rsSpreader;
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
      if (rect.bottom < -300 || rect.top > vh + 300) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - animRef.current.lastTs) / 1000));
      animRef.current.lastTs = now;

      const { phaseA, phaseB, stripWidth } = metricsRef.current;

      // Seamless pre-roll: reach-stacker begins driving forward with boom elevated even as #services scrolls into view
      const preRoll =
        rect.top > 0
          ? clamp((vh * 0.72 - rect.top) / Math.max(1, vh * 0.72), 0, 1) * 0.22
          : 0.22;
      const scrolledIn = clamp(-rect.top, 0, phaseA + phaseB);
      const targetQ =
        rect.top > 0
          ? preRoll
          : clamp(0.22 + (scrolledIn / Math.max(1, phaseA)) * 0.78, 0, 1);
      const targetR = clamp((scrolledIn - phaseA) / Math.max(1, phaseB), 0, 1);

      // Responsive damping (faster response for snappy kinetic scroll feel)
      const damp = 1 - Math.exp(-16 * dt);
      animRef.current.q += (targetQ - animRef.current.q) * damp;
      animRef.current.r += (targetR - animRef.current.r) * damp;

      const q = animRef.current.q;
      const r = animRef.current.r;
      const isRtl = document.documentElement.dir === 'rtl';

      // Fast pull-back & apron rise starting at q=0.62 -> 0.94
      const pullT = smoothstep(0.62, 0.94, q);
      const yHorizon = lerp(vh * 0.75, vh * 0.455, pullT);
      const camScale = lerp(1.06, 0.96, pullT);

      // Telemetry readout & badge
      const kmh = getLiveScrollSpeedKmh();
      if (speedTextRef.current) {
        speedTextRef.current.textContent = String(kmh).padStart(2, '0');
      }
      if (telemetryRef.current) {
        telemetryRef.current.style.opacity = smoothstep(0.42, 0.82, q).toFixed(3);
      }
      if (phaseBadgeRef.current) {
        phaseBadgeRef.current.textContent =
          q < 0.62
            ? 'PHASE 01 · ARTICULATED BOOM TRANSFER'
            : q < 0.92
              ? 'PHASE 02 · TWIST-LOCK ENGAGED'
              : '06 CHA DISCIPLINES · SCROLLING';
      }

      // 1. Update Dark Tarmac Apron position flush to wheels
      apronEl.style.top = `${yHorizon.toFixed(1)}px`;

      const cardsAlpha = smoothstep(0.68, 0.94, q);
      const prepAlpha = 1 - smoothstep(0.58, 0.80, q);

      if (prepHintRef.current) {
        prepHintRef.current.style.opacity = prepAlpha.toFixed(3);
        prepHintRef.current.style.pointerEvents = prepAlpha > 0.08 ? 'auto' : 'none';
      }
      if (prepBarRef.current) {
        prepBarRef.current.style.width = `${(clamp(q / 0.72, 0, 1) * 100).toFixed(1)}%`;
      }

      // 2. Monumental Watermark behind pure transparent rig canvas (z-[8])
      if (wordEl) {
        const wordSpan = wordEl.firstElementChild as HTMLElement | null;
        const wordH = wordSpan ? wordSpan.offsetHeight : 140;
        const wordOp = smoothstep(0.66, 0.92, q);
        wordEl.style.opacity = wordOp.toFixed(3);
        wordEl.style.top = `${(yHorizon - wordH * 0.82).toFixed(1)}px`;
        const wTravel = Math.max(vw * 0.9, (wordSpan?.offsetWidth || vw) + vw * 0.35);
        const wx = isRtl
          ? lerp(-vw * 0.4, wTravel * 0.45, r)
          : lerp(vw * 0.22, -wTravel * 0.48, r);
        wordEl.style.transform = `translate3d(${wx.toFixed(1)}px, 0, 0)`;
      }

      // 3. Horizontal Services Cards Strip & Cobalt Sweep
      const startX = isRtl ? -vw * 0.52 : vw * 0.52;
      const endX = isRtl
        ? Math.max(vw * 0.65, stripWidth - vw + 100)
        : -Math.max(vw * 0.65, stripWidth - vw + 100);
      const curX = lerp(startX, endX, r);

      stripEl.style.opacity = cardsAlpha.toFixed(3);
      stripEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${(1 - cardsAlpha) * 20}px, 0)`;

      if (bottomControlsRef.current) {
        bottomControlsRef.current.style.opacity = cardsAlpha.toFixed(3);
        bottomControlsRef.current.style.transform = `translate3d(0, ${((1 - cardsAlpha) * 16).toFixed(1)}px, 0)`;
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

      // 4. Articulated Reach-Stacker + Semi-Truck Canvas Render
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      ctx.clearRect(0, 0, cw, ch);

      // Well-proportioned scale keeping full reach-stacker, stack & trailer clearly framed inside viewport margins
      const rigH = Math.min(ch * 0.195, cw * 0.122) * camScale;
      const rigW = rigH * (1304 / 388);
      const truckX = lerp(cw * 0.44, (cw - rigW) * 0.46, pullT);

      // Tactile flatbed compression bump on exact container touchdown (q = 0.60 -> 0.69)
      const tTouch = clamp((q - 0.60) / 0.09, 0, 1);
      const squishPx = Math.sin(tTouch * Math.PI) * 3.0 * Math.exp(-tTouch * 1.4);
      const roadHumY = Math.sin(now * 0.024) * Math.min(1.1, kmh * 0.025) * smoothstep(0.85, 1, q);

      const truckGroundY = yHorizon + roadHumY;
      const deckY = truckGroundY - 0.299 * rigH + squishPx;
      const deckLeft = truckX + 0.015 * rigW;
      const deckW = 0.717 * rigW;

      const contW = deckW;
      const contH = contW / (1134 / 356);

      // Ground contact shadows right along tarmac line yHorizon
      const drawAxleShadow = (cxPos: number, radiusX: number, opacity: number) => {
        if (opacity <= 0.01) return;
        const grad = ctx.createRadialGradient(cxPos, yHorizon, 1, cxPos, yHorizon, radiusX);
        grad.addColorStop(0, `rgba(11, 14, 20, ${(0.34 * opacity).toFixed(2)})`);
        grad.addColorStop(0.6, `rgba(11, 14, 20, ${(0.11 * opacity).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(11, 14, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cxPos, yHorizon - 1, radiusX, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      };

      // A. Left 3-Container Yard Stack fades cleanly out before hitting left margin
      const stackFade = 1 - smoothstep(0.14, 0.28, q);
      if (assets.stack && assets.stack.complete && stackFade > 0.01) {
        const stackH = contH * 2.02;
        const stackW = stackH * (1141 / 622);
        const stackSlide = easeInOutCubic(smoothstep(0.02, 0.28, q)) * (stackW * 0.42);
        const stackX = cw * 0.035 - stackSlide;
        const stackY = yHorizon - stackH;

        ctx.save();
        ctx.globalAlpha = stackFade;
        ctx.drawImage(assets.stack, stackX, stackY, stackW, stackH);
        ctx.restore();
      }

      // B. Base Semi-Truck Tractor + Trailer Frame
      drawAxleShadow(truckX + rigW * 0.16, rigW * 0.11, 1);
      drawAxleShadow(truckX + rigW * 0.56, rigW * 0.08, 1);
      drawAxleShadow(truckX + rigW * 0.84, rigW * 0.09, 1);

      if (assets.truck && assets.truck.complete) {
        ctx.drawImage(assets.truck, truckX, truckGroundY - rigH, rigW, rigH);
      }

      // C. Articulated Reach-Stacker Kinematics (Rotating Boom + Extending Piston + Self-Leveling Spreader)
      const s = (rigH * 1.98) / RS_FULL_H;
      const driveT = easeInOutCubic(smoothstep(0.00, 0.36, q));
      const arcLowerT = easeInOutCubic(smoothstep(0.06, 0.62, q));
      const releaseT = easeInOutCubic(smoothstep(0.64, 0.74, q));
      const retractT = easeInOutCubic(smoothstep(0.68, 0.94, q));

      // Smooth boom elevation curve: high carry (-13.5 deg) -> flatbed lock (+0.4 deg) -> release lift (-9.0 deg)
      const boomDeg = lerp(-13.5, 0.4, arcLowerT) - releaseT * 9.4;
      const boomRad = (boomDeg * Math.PI) / 180;
      const cosB = Math.cos(boomRad);
      const sinB = Math.sin(boomRad);

      // Compute exact spreader tip offset relative to turret pivot at target lock angle (+0.4 deg) so truck twist-locks align cleanly
      const lockRad = (0.4 * Math.PI) / 180;
      const lockTipRelX =
        (RS_BOOM_TIP_REL.x * Math.cos(lockRad) - RS_BOOM_TIP_REL.y * Math.sin(lockRad)) * s;

      const flatbedCenterX = deckLeft + contW * 0.5;
      const targetTurretX = flatbedCenterX - lockTipRelX;
      const startTurretX = cw * 0.145 + RS_BASE_TURRET.x * s;
      const turretWorldX =
        lerp(startTurretX, targetTurretX, driveT) - retractT * (cw * 0.78);
      const turretWorldY = yHorizon - (RS_BASE_H - RS_BASE_TURRET.y) * s;

      // Exact rotated tip & piston lug positions in canvas pixels
      const tipWorldX =
        turretWorldX + (RS_BOOM_TIP_REL.x * cosB - RS_BOOM_TIP_REL.y * sinB) * s;
      const tipWorldY =
        turretWorldY + (RS_BOOM_TIP_REL.x * sinB + RS_BOOM_TIP_REL.y * cosB) * s;

      const boomLugWorldX =
        turretWorldX + (RS_BOOM_LUG_REL.x * cosB - RS_BOOM_LUG_REL.y * sinB) * s;
      const boomLugWorldY =
        turretWorldY + (RS_BOOM_LUG_REL.x * sinB + RS_BOOM_LUG_REL.y * cosB) * s;

      const baseLugWorldX = turretWorldX + RS_BASE_LUG_REL.x * s;
      const baseLugWorldY = turretWorldY + RS_BASE_LUG_REL.y * s;

      const spreaderForkY = tipWorldY + RS_SPREADER_FORK_BELOW_TIP * s;
      const seatedContY = deckY - contH + Math.max(4, rigH * 0.032);

      // Container stays locked squarely under horizontal self-leveling spreader until q = 0.62 touchdown
      const isSeated = q >= 0.62;
      const contX = isSeated ? deckLeft : tipWorldX - contW * 0.5;
      const contY = isSeated ? seatedContY : spreaderForkY - 3;

      const rsOpacity = 1 - smoothstep(0.78, 0.94, q);

      if (rsOpacity > 0.01) {
        const baseX = turretWorldX - RS_BASE_TURRET.x * s;
        const baseY = turretWorldY - RS_BASE_TURRET.y * s;
        const baseW = (assets.rsBase?.width || 770) * s;
        const baseH = (assets.rsBase?.height || 421) * s;

        drawAxleShadow(baseX + baseW * 0.25, baseW * 0.16, rsOpacity);
        drawAxleShadow(baseX + baseW * 0.75, baseW * 0.16, rsOpacity);

        ctx.save();
        ctx.globalAlpha = rsOpacity;

        // 1. Dynamic Two-Stage Hydraulic Cylinder connecting Chassis Bracket -> Rotating Boom Lug
        const mx = lerp(baseLugWorldX, boomLugWorldX, 0.54);
        const my = lerp(baseLugWorldY, boomLugWorldY, 0.54);

        // Sleek chrome upper piston rod
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(boomLugWorldX, boomLugWorldY);
        ctx.strokeStyle = '#c8d1de';
        ctx.lineWidth = Math.max(4, 11 * s);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(boomLugWorldX, boomLugWorldY);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = Math.max(1.5, 4 * s);
        ctx.stroke();

        // Heavy matte-black lower cylinder barrel
        ctx.beginPath();
        ctx.moveTo(baseLugWorldX, baseLugWorldY);
        ctx.lineTo(mx, my);
        ctx.strokeStyle = '#1b2029';
        ctx.lineWidth = Math.max(6, 17 * s);
        ctx.stroke();

        // Steel pivot pins at both lugs
        ctx.fillStyle = '#2d3544';
        ctx.beginPath();
        ctx.arc(baseLugWorldX, baseLugWorldY, Math.max(3, 6.5 * s), 0, Math.PI * 2);
        ctx.fill();

        // 2. Sky-Blue Reach-Stacker Chassis & Operator Cab
        if (assets.rsBase && assets.rsBase.complete) {
          ctx.drawImage(assets.rsBase, baseX, baseY, baseW, baseH);
        }

        // 3. Pivoting Matte-Black Telescopic Boom around Rear Turret Hinge
        if (assets.rsBoom && assets.rsBoom.complete) {
          ctx.save();
          ctx.translate(turretWorldX, turretWorldY);
          ctx.rotate(boomRad);
          ctx.drawImage(
            assets.rsBoom,
            -RS_BOOM_PIVOT.x * s,
            -RS_BOOM_PIVOT.y * s,
            (assets.rsBoom.width || 972) * s,
            (assets.rsBoom.height || 333) * s
          );
          ctx.restore();
        }

        // Upper boom lug pin cap
        ctx.fillStyle = '#384152';
        ctx.beginPath();
        ctx.arc(boomLugWorldX, boomLugWorldY, Math.max(3, 6 * s), 0, Math.PI * 2);
        ctx.fill();

        // 4. Telescoping Steel Twist-Lock End Clamps reaching out cleanly to 40ft Container Corners
        if (releaseT < 0.75) {
          const clampOpacity = 1 - smoothstep(0.25, 0.75, releaseT);
          const spW = (assets.rsSpreader?.width || 266) * s;
          const beamY = spreaderForkY - 7 * s;
          const leftReachX = Math.min(tipWorldX - spW * 0.42, contX + contW * 0.03);
          const rightReachX = Math.max(tipWorldX + spW * 0.42, contX + contW * 0.97);

          ctx.save();
          ctx.globalAlpha = rsOpacity * clampOpacity;
          ctx.fillStyle = '#1b2028';
          ctx.fillRect(leftReachX, beamY - 2.5 * s, rightReachX - leftReachX, 5.5 * s);
          // Safety amber corner twist-lock latches
          ctx.fillStyle = '#d6a419';
          ctx.fillRect(leftReachX, beamY - 1.5 * s, 9 * s, 9 * s);
          ctx.fillRect(rightReachX - 9 * s, beamY - 1.5 * s, 9 * s, 9 * s);
          ctx.restore();
        }

        // 5. Self-Leveling Yellow/Black Hazard Spreader Head (always stays horizontal at tip!)
        if (assets.rsSpreader && assets.rsSpreader.complete) {
          const spW = (assets.rsSpreader.width || 266) * s;
          const spH = (assets.rsSpreader.height || 186) * s;
          ctx.drawImage(
            assets.rsSpreader,
            tipWorldX - RS_SPREADER_PIVOT.x * s,
            tipWorldY - RS_SPREADER_PIVOT.y * s,
            spW,
            spH
          );
        }

        ctx.restore();
      }

      // D. Deep Navy 40ft Container (locked under hazard spreader or seated cleanly on flatbed bolster)
      if (assets.container && assets.container.complete) {
        ctx.drawImage(assets.container, contX, contY, contW, contH);
      }

      // Cobalt corner lock light flash on exact chassis lockdown
      if (isSeated) {
        const lockAlpha = smoothstep(0.62, 0.72, q);
        ctx.save();
        ctx.fillStyle = `rgba(47, 99, 255, ${(0.88 * lockAlpha).toFixed(2)})`;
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
      {/* DESKTOP STICKY ARTICULATED REACH-STACKER + HORIZONTAL SERVICES STAGE */}
      <div className="hidden lg:block sticky top-0 h-screen w-full overflow-hidden bg-white">
        {/* Top Telemetry Bar */}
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
            PHASE 01 · ARTICULATED BOOM TRANSFER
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

        {/* 60fps Transparent Articulated Reach-Stacker + Semi-Truck Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Animated reach-stacker pivoting its boom to load a 40ft container onto the EasyWay semi-truck chassis"
          className="absolute inset-0 z-[12] w-full h-full pointer-events-none select-none block"
        />

        {/* Dynamic Dark Tarmac Apron (#0b0e14) elevating smoothly from 75% -> 45.5% height */}
        <div
          ref={apronRef}
          className="dark-surface absolute inset-x-0 bottom-0 z-[14] bg-[#0b0e14] text-white border-t border-white/10 flex flex-col justify-between overflow-hidden"
          style={{ top: '75%' }}
        >
          {/* Quick Yard Load Progress Bar during short Phase 01 boom arc */}
          <div
            ref={prepHintRef}
            className="absolute inset-0 px-10 flex items-center justify-between max-w-[1440px] mx-auto"
          >
            <div className="space-y-1.5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#78a2ff]">
                RGIA / ICD YARD TRANSFER
              </p>
              <p className="font-body text-[14px] text-white/75">
                Articulated reach-stacker locking container onto flatbed — continue scrolling for CHA services.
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

          {/* Horizontal Services Rail */}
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
