import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as topojson from 'topojson-client';
import worldLand from 'world-atlas/land-50m.json';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';
import { MeridianPillCTA } from './MeridianPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface GlobeCity {
  code: string;
  label: string;
  lat: number;
  lon: number;
  shipmentId: string;
  cargoNote: string;
}

const CORRIDOR_HUBS: GlobeCity[] = [
  {
    code: 'HYD',
    label: 'HYDERABAD · RGIA',
    lat: 17.385,
    lon: 78.4867,
    shipmentId: 'EWL-HYD-8492',
    cargoNote: 'RGIA Air Cargo · ICD Sanathnagar & Thimmapur',
  },
  {
    code: 'FRA',
    label: 'FRANKFURT',
    lat: 50.1109,
    lon: 8.6821,
    shipmentId: 'EWL-HYD-8492',
    cargoNote: 'BOE-4920184 · Calibration Servers (640 KG)',
  },
  {
    code: 'SZX',
    label: 'SHENZHEN',
    lat: 22.5431,
    lon: 114.0579,
    shipmentId: 'EWL-HYD-7319',
    cargoNote: 'BOE-4889310 · 40ft HC CNC Dies (ICD SNF)',
  },
  {
    code: 'JEA',
    label: 'JEBEL ALI',
    lat: 25.0112,
    lon: 55.0612,
    shipmentId: 'EWL-HYD-6841',
    cargoNote: 'SB-7741092 · Export Cleared & Released',
  },
  {
    code: 'SIN',
    label: 'SINGAPORE',
    lat: 1.3521,
    lon: 103.8198,
    shipmentId: 'EWL-HYD-9024',
    cargoNote: 'BOE-4951105 · Biopharma Reagents (Air Express)',
  },
];

const TRADE_ARCS: [number, number][] = [
  [1, 0], // FRA -> HYD
  [2, 0], // SZX -> HYD
  [4, 0], // SIN -> HYD
  [0, 3], // HYD -> JEA
];

function degToVec(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cl = Math.cos(lat);
  return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
}

function buildLandDots(targetSamples = 9200): { x: number; y: number; z: number }[] {
  const w = 720;
  const h = 360;
  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const octx = offscreen.getContext('2d');
  if (!octx) return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landGeo = topojson.feature(worldLand as any, (worldLand as any).objects.land) as any;

  octx.fillStyle = '#000';
  const drawRing = (ring: number[][]) => {
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const px = ((lon + 180) / 360) * w;
      const py = ((90 - lat) / 180) * h;
      if (i === 0) octx.moveTo(px, py);
      else octx.lineTo(px, py);
    }
    octx.closePath();
  };

  const drawGeom = (geom: { type: string; coordinates: unknown }) => {
    octx.beginPath();
    if (geom.type === 'Polygon') {
      const coords = geom.coordinates as number[][][];
      coords.forEach(drawRing);
    } else if (geom.type === 'MultiPolygon') {
      const polys = geom.coordinates as number[][][][];
      polys.forEach((poly) => poly.forEach(drawRing));
    }
    octx.fill('evenodd');
  };

  if (landGeo.type === 'FeatureCollection') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    landGeo.features.forEach((f: any) => drawGeom(f.geometry));
  } else if (landGeo.geometry) {
    drawGeom(landGeo.geometry);
  }

  const pixels = octx.getImageData(0, 0, w, h).data;
  const dots: { x: number; y: number; z: number }[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < targetSamples; i++) {
    const t = (i + 0.5) / targetSamples;
    const phi = Math.acos(1 - 2 * t);
    const theta = (2 * Math.PI * i) / goldenRatio;

    const latRad = Math.PI / 2 - phi;
    const lonRad = (((theta % (2 * Math.PI)) + Math.PI * 3) % (2 * Math.PI)) - Math.PI;
    const latDeg = (latRad * 180) / Math.PI;
    const lonDeg = (lonRad * 180) / Math.PI;

    const px = Math.min(w - 1, Math.max(0, Math.floor(((lonDeg + 180) / 360) * w)));
    const py = Math.min(h - 1, Math.max(0, Math.floor(((90 - latDeg) / 180) * h)));
    const alpha = pixels[(py * w + px) * 4 + 3];
    if (alpha > 100) {
      const [x, y, z] = degToVec(latDeg, lonDeg);
      dots.push({ x, y, z });
    }
  }
  return dots;
}

export const HeroGlobe: React.FC = () => {
  const { t, locale, setSelectedShipmentId } = useApp();
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyInnerRef = useRef<HTMLDivElement>(null);
  const stationsRef = useRef<HTMLDivElement>(null);
  const globeStageRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredHub, setHoveredHub] = useState<GlobeCity | null>(null);

  const dragRef = useRef({
    active: false,
    lastX: 0,
    yawOffset: -1.05,
    velocity: 0,
    hoverTilt: 0,
    targetTilt: 0,
  });
  const scrollProgressRef = useRef(0);

  // Smooth architectural entrance for Hero typography
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-overline', { opacity: 0, y: 10, duration: 0.48 }, 0.04)
        .fromTo(
          '.hero-line',
          { clipPath: 'inset(0 0 100% 0)', y: 26, opacity: 0.15 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.09,
            ease: 'power4.out',
          },
          0.1
        )
        .from(
          '.hero-lede, .hero-ctas, .hero-lane-pill',
          { opacity: 0, y: 14, duration: 0.54, stagger: 0.06, ease: 'power3.out' },
          0.34
        );
    },
    { scope: wrapperRef, dependencies: [locale] }
  );

  // Fast, Sleek Cobalt Horizon Wave transitioning smoothly into Section 2 (#about) across 136vh
  useEffect(() => {
    const updateHorizon = () => {
      const wrapperEl = wrapperRef.current;
      const stageEl = stageRef.current;
      const horizonEl = horizonRef.current;
      const copyInnerEl = copyInnerRef.current;
      const stationsEl = stationsRef.current;
      if (!wrapperEl || !stageEl || !horizonEl) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight || 900;

      if (vw < 1024) {
        stageEl.style.visibility = 'visible';
        horizonEl.style.display = 'none';
        scrollProgressRef.current = 0;
        if (copyInnerEl) {
          copyInnerEl.style.transform = '';
          copyInnerEl.style.opacity = '';
        }
        if (stationsEl) stationsEl.style.opacity = '';
        wrapperEl.querySelectorAll<HTMLElement>('.hero-line').forEach((el) => {
          el.style.clipPath = '';
          el.style.transform = '';
          el.style.textShadow = '';
        });
        return;
      }

      const wrapH = wrapperEl.offsetHeight;
      const y = window.scrollY;
      // Tightened 136vh coordinate curve -> ~2x faster handoff directly into #about
      const e = (wrapH - y) / vh - 0.17;

      stageEl.style.visibility = e < -0.02 ? 'hidden' : 'visible';

      const dimProgress = Math.max(0, Math.min(1, (1.0 - e) / 0.65));
      scrollProgressRef.current = dimProgress;

      const k = Math.max(0, Math.min(1, (1.0 - e) / 0.42));
      if (copyInnerEl) {
        copyInnerEl.style.transform = k > 0.002 ? `translate3d(0, ${(-4.5 * k).toFixed(2)}vh, 0)` : '';
        copyInnerEl.style.opacity = k > 0.002 ? String(Math.max(0, 1 - k * 1.1)) : '';
      }
      if (stationsEl) {
        const stationOp = Math.max(0, Math.min(1, 1 - (0.95 - e) / 0.32));
        stationsEl.style.opacity = stationOp < 0.995 ? String(stationOp) : '';
      }

      const lines = wrapperEl.querySelectorAll<HTMLElement>('.hero-line');
      if (k <= 0.015) {
        lines.forEach((line) => {
          line.style.clipPath = '';
          line.style.transform = '';
          line.style.textShadow = '';
        });
      } else {
        lines.forEach((line, idx) => {
          const clipB = Math.min(100, (k * k + idx * 0.04) * 100);
          line.style.clipPath = `inset(0 0 ${clipB.toFixed(1)}% 0)`;
          line.style.transform = '';
          line.style.textShadow = '';
        });
      }

      if (e > 1.04) {
        horizonEl.style.display = 'none';
        return;
      }

      const edge = e > 0.14 ? e : -0.02 + 0.16 * Math.exp((e - 0.14) / 0.14);
      const tFade = Math.max(0, Math.min(1, (-0.06 - e) / 0.34));
      const easeFade = tFade < 0.5 ? 2 * tFade * tFade : 1 - Math.pow(-2 * tFade + 2, 2) / 2;
      const op = 1 - easeFade;

      if (op <= 0.002) {
        horizonEl.style.display = 'none';
        return;
      }

      // Slimmer, crisper sapphire-to-white arch rim (31% Rx band instead of 66% Rx fog wall)
      const Rx = Math.max(0.75 * vw, 0.9 * vh);
      const Ry = 0.68 * vh;
      const centreY = edge * vh - Ry;

      horizonEl.style.display = 'block';
      horizonEl.style.opacity = op.toFixed(3);
      horizonEl.style.background = `radial-gradient(${Rx.toFixed(1)}px ${Ry.toFixed(1)}px at 50% ${centreY.toFixed(1)}px, rgba(255,255,255,0) 0px, rgba(238,242,255,0) ${(0.995 * Rx).toFixed(1)}px, rgba(185,204,255,0.58) ${(1.015 * Rx).toFixed(1)}px, #5a80ff ${(1.070 * Rx).toFixed(1)}px, #2f63ff ${(1.125 * Rx).toFixed(1)}px, #7fa0ff ${(1.185 * Rx).toFixed(1)}px, #dce6ff ${(1.250 * Rx).toFixed(1)}px, #ffffff ${(1.320 * Rx).toFixed(1)}px, #ffffff 3600px)`;
    };

    updateHorizon();
    gsap.ticker.add(updateHorizon);
    window.addEventListener('resize', updateHorizon, { passive: true });
    return () => {
      gsap.ticker.remove(updateHorizon);
      window.removeEventListener('resize', updateHorizon);
    };
  }, [locale]);

  // Upgraded High-Density 3D Globe with Graticule Lines, Moving Cargo Light Packets & Inertial Drag
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const landDots = buildLandDots(9200);
    const cityVectors = CORRIDOR_HUBS.map((c) => ({ ...c, vec: degToVec(c.lat, c.lon) }));

    // Subtle longitude/latitude graticule lines for navigational aerospace depth
    const parallels = [-30, 0, 30, 60];
    const meridians = [-120, -60, 0, 60, 120, 180];

    const baseTiltX = (14 * Math.PI) / 180;
    let cosTilt = Math.cos(baseTiltX);
    let sinTilt = Math.sin(baseTiltX);

    let raf = 0;
    const startTime = performance.now();
    const screenPins: { hub: GlobeCity; sx: number; sy: number; visible: boolean }[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(280, rect.width * dpr);
      canvas.height = Math.max(280, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const project = (vx: number, vy: number, vz: number, yaw: number) => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = vx * cy + vz * sy;
      const z1 = -vx * sy + vz * cy;
      const y2 = vy * cosTilt - z1 * sinTilt;
      const z2 = vy * sinTilt + z1 * cosTilt;
      return { x: x1, y: y2, z: z2 };
    };

    const render = (now: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (width < 16 || height < 16) {
        raf = requestAnimationFrame(render);
        return;
      }
      ctx.clearRect(0, 0, width, height);

      if (!dragRef.current.active && Math.abs(dragRef.current.velocity) > 0.0001) {
        dragRef.current.yawOffset += dragRef.current.velocity;
        dragRef.current.velocity *= 0.94;
      }

      dragRef.current.hoverTilt += (dragRef.current.targetTilt - dragRef.current.hoverTilt) * 0.08;
      const frameTilt = baseTiltX + dragRef.current.hoverTilt;
      cosTilt = Math.cos(frameTilt);
      sinTilt = Math.sin(frameTilt);

      const elapsed = Math.max(0, (now - startTime) / 1000);
      // Bounded gentle East-West corridor pan keeps FRA, JEA, HYD & SZX crisp on the front hemisphere while supporting full 360° user drag
      const idleSweep = Math.sin(elapsed * 0.22) * 0.14;
      const yaw = dragRef.current.yawOffset + idleSweep;

      const isDesktop = window.innerWidth >= 1024;
      const R = isDesktop
        ? Math.min(width * 0.268, height * 0.42)
        : Math.min(width * 0.41, height * 0.42);
      const cx = isDesktop ? width * 0.76 : width * 0.5;
      const cy = isDesktop ? height * 0.515 : height * 0.5;
      const dim = isDesktop ? Math.max(0.28, 1 - scrollProgressRef.current * 0.72) : 1;

      ctx.save();
      ctx.globalAlpha = dim;

      // 1. Outer Atmospheric Sapphire Halo surrounding Earth sphere
      const corona = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.15);
      corona.addColorStop(0, 'rgba(47, 99, 255, 0.16)');
      corona.addColorStop(0.55, 'rgba(130, 162, 255, 0.08)');
      corona.addColorStop(1, 'rgba(47, 99, 255, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = corona;
      ctx.fill();

      // 2. Sphere Cobalt Depth Gradient + crisp upper-left solar sheen
      const grad = ctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.24,
        R * 0.08,
        cx + R * 0.08,
        cy + R * 0.08,
        R * 1.05
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.99)');
      grad.addColorStop(0.58, 'rgba(236, 241, 255, 0.96)');
      grad.addColorStop(0.86, 'rgba(162, 184, 255, 0.56)');
      grad.addColorStop(1, 'rgba(47, 99, 255, 0.18)');
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // 3. Rotating Inclined 3D Orbital Freight Ring at altitude 1.055 * R
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -(elapsed * 18);
      ctx.strokeStyle = 'rgba(47, 99, 255, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      let ringActive = false;
      const ringRot = elapsed * 0.15;
      for (let lon = -180; lon <= 180; lon += 4) {
        const rad = (lon * Math.PI) / 180;
        const rx0 = Math.sin(rad);
        const rz0 = Math.cos(rad);
        const tiltOrb = 0.36;
        const oy = rx0 * Math.sin(tiltOrb);
        const ox = rx0 * Math.cos(tiltOrb);
        const oz = rz0;
        const p = project(ox * 1.055, oy * 1.055, oz * 1.055, yaw + ringRot);
        if (p.z < 0.02) {
          ringActive = false;
          continue;
        }
        const sx = cx + p.x * R;
        const sy = cy - p.y * R;
        if (!ringActive) {
          ctx.moveTo(sx, sy);
          ringActive = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Delicate lat/lon orbital graticule wireframe
      ctx.strokeStyle = 'rgba(47, 99, 255, 0.085)';
      ctx.lineWidth = 0.85;
      parallels.forEach((lat) => {
        ctx.beginPath();
        let active = false;
        for (let lon = -180; lon <= 180; lon += 10) {
          const [vx, vy, vz] = degToVec(lat, lon);
          const p = project(vx, vy, vz, yaw);
          if (p.z < 0) {
            active = false;
            continue;
          }
          const sx = cx + p.x * R;
          const sy = cy - p.y * R;
          if (!active) {
            ctx.moveTo(sx, sy);
            active = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
      });

      meridians.forEach((lon) => {
        ctx.beginPath();
        let active = false;
        for (let lat = -85; lat <= 85; lat += 10) {
          const [vx, vy, vz] = degToVec(lat, lon);
          const p = project(vx, vy, vz, yaw);
          if (p.z < 0) {
            active = false;
            continue;
          }
          const sx = cx + p.x * R;
          const sy = cy - p.y * R;
          if (!active) {
            ctx.moveTo(sx, sy);
            active = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
      });

      // Crisp sphere horizon rim
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(47, 99, 255, 0.25)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // High-density land dots across 4 depth buckets
      const buckets: { x: number; y: number; r: number }[][] = [[], [], [], []];
      for (let i = 0; i < landDots.length; i++) {
        const d = landDots[i];
        const p = project(d.x, d.y, d.z, yaw);
        if (p.z < -0.16) continue;
        const bucketIdx = p.z > 0.62 ? 0 : p.z > 0.28 ? 1 : p.z > 0 ? 2 : 3;
        const sx = cx + p.x * R;
        const sy = cy - p.y * R;
        const dotR = p.z > 0.58 ? 1.45 : p.z > 0.2 ? 1.2 : 0.95;
        buckets[bucketIdx].push({ x: sx, y: sy, r: dotR });
      }

      const bucketColors = [
        'rgba(13, 17, 23, 0.88)',
        'rgba(13, 17, 23, 0.56)',
        'rgba(47, 99, 255, 0.36)',
        'rgba(47, 99, 255, 0.14)',
      ];
      buckets.forEach((pts, bi) => {
        ctx.fillStyle = bucketColors[bi];
        ctx.beginPath();
        for (let j = 0; j < pts.length; j++) {
          const pt = pts[j];
          ctx.moveTo(pt.x + pt.r, pt.y);
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        }
        ctx.fill();
      });

      // Great-circle trade arcs bounded strictly within front sphere surface (no orphan horizon lines)
      const arcProgress = Math.min(1, elapsed / 1.1);
      TRADE_ARCS.forEach(([fromIdx, toIdx], idx) => {
        const a = cityVectors[fromIdx].vec;
        const b = cityVectors[toIdx].vec;
        const steps = 48;
        const maxStep = Math.floor(steps * arcProgress);
        if (maxStep < 2) return;

        ctx.beginPath();
        let drawing = false;
        for (let s = 0; s <= maxStep; s++) {
          const tStep = s / steps;
          const lx = a[0] * (1 - tStep) + b[0] * tStep;
          const ly = a[1] * (1 - tStep) + b[1] * tStep;
          const lz = a[2] * (1 - tStep) + b[2] * tStep;
          const len = Math.hypot(lx, ly, lz) || 1;
          const loft = 1 + Math.sin(tStep * Math.PI) * 0.075;
          const p = project((lx / len) * loft, (ly / len) * loft, (lz / len) * loft, yaw);
          const radialSq = p.x * p.x + p.y * p.y;
          if (p.z < 0.02 || radialSq > 1.03) {
            drawing = false;
            continue;
          }
          const sx = cx + p.x * R;
          const sy = cy - p.y * R;
          if (!drawing) {
            ctx.moveTo(sx, sy);
            drawing = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.strokeStyle = idx === 3 ? 'rgba(47, 99, 255, 0.55)' : 'rgba(47, 99, 255, 0.85)';
        ctx.lineWidth = idx === 0 ? 2.0 : 1.5;
        ctx.stroke();

        // Luminous Comet-Tail Cargo Pulse streaking cleanly across the corridor arc
        if (arcProgress > 0.92) {
          const phase = (elapsed * 0.42 + idx * 0.27) % 1;
          // 10-step fading glowing comet tail behind active pulse
          for (let k = 10; k >= 0; k--) {
            const tp = phase - k * 0.015;
            if (tp < 0 || tp > 1) continue;
            const lx = a[0] * (1 - tp) + b[0] * tp;
            const ly = a[1] * (1 - tp) + b[1] * tp;
            const lz = a[2] * (1 - tp) + b[2] * tp;
            const len = Math.hypot(lx, ly, lz) || 1;
            const loft = 1 + Math.sin(tp * Math.PI) * 0.075;
            const pkt = project((lx / len) * loft, (ly / len) * loft, (lz / len) * loft, yaw);
            if (pkt.z > 0.02 && pkt.x * pkt.x + pkt.y * pkt.y <= 1.03) {
              const px = cx + pkt.x * R;
              const py = cy - pkt.y * R;
              const ratio = 1 - k / 11;
              if (k === 0) {
                // Lead glowing beacon sphere
                ctx.beginPath();
                ctx.arc(px, py, 6.2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(47, 99, 255, 0.25)';
                ctx.fill();

                ctx.beginPath();
                ctx.arc(px, py, 3.6, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#2f63ff';
                ctx.stroke();
              } else {
                ctx.beginPath();
                ctx.arc(px, py, 1.2 + ratio * 1.8, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(47, 99, 255, ${(ratio * 0.72).toFixed(2)})`;
                ctx.fill();
              }
            }
          }
        }
      });

      // Port Pins & High-Contrast Frosted Pill Labels (zero text collision over dots)
      screenPins.length = 0;
      cityVectors.forEach((hub) => {
        const p = project(hub.vec[0], hub.vec[1], hub.vec[2], yaw);
        const visible = p.z > 0.02;
        const sx = cx + p.x * R;
        const sy = cy - p.y * R;
        screenPins.push({ hub, sx, sy, visible });

        if (!visible) return;
        const isHyd = hub.code === 'HYD';

        if (isHyd) {
          const pulseA = (elapsed % 2.2) / 2.2;
          const pulseB = ((elapsed + 1.1) % 2.2) / 2.2;
          [pulseA, pulseB].forEach((pv) => {
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1, 6 + pv * 21), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(47, 99, 255, ${(1 - pv) * 0.55})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          });
        }

        ctx.beginPath();
        ctx.arc(sx, sy, isHyd ? 5.6 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = isHyd ? '#2f63ff' : '#0d1117';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        const nearRightEdge = sx > width - 148;
        const fontPx = isDesktop ? 10.5 : 9;
        ctx.font = `600 ${fontPx}px "JetBrains Mono", monospace`;
        const metrics = ctx.measureText(hub.label);
        const pillW = metrics.width + 14;
        const pillH = fontPx + 9;
        const pillX = nearRightEdge ? sx - 10 - pillW : sx + 10;
        const pillY = sy - pillH * 0.5;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 6);
        ctx.fillStyle = isHyd ? 'rgba(47, 99, 255, 0.95)' : 'rgba(255, 255, 255, 0.92)';
        ctx.fill();
        ctx.strokeStyle = isHyd ? '#2f63ff' : 'rgba(13, 17, 23, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = isHyd ? '#ffffff' : '#0d1117';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(hub.label, pillX + 7, sy + 0.5);
        ctx.restore();
      });

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.velocity = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        const step = dx * 0.0055;
        dragRef.current.yawOffset += step;
        dragRef.current.velocity = step;
      }
      if (rect.height > 0) {
        dragRef.current.targetTilt = ((my / rect.height) - 0.5) * 0.11;
      }

      const hit = screenPins.find(
        (sp) => sp.visible && Math.hypot(sp.sx - mx, sp.sy - my) < 28
      );
      setHoveredHub(hit ? hit.hub : null);
      canvas.style.cursor = dragRef.current.active
        ? 'grabbing'
        : hit
          ? 'pointer'
          : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragRef.current.active) {
        dragRef.current.active = false;
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = screenPins.find(
        (sp) => sp.visible && Math.hypot(sp.sx - mx, sp.sy - my) < 28
      );
      if (hit) {
        setSelectedShipmentId(hit.hub.shipmentId);
        scrollToTarget('#operations', -72);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('click', onClick);
    };
  }, [setSelectedShipmentId]);

  return (
    <section
      ref={wrapperRef}
      id="hero"
      className="relative w-full lg:h-[136vh] bg-white"
    >
      {/* Fixed 100vh Stage on Desktop -> Hidden once Section 2 (#about) owns viewport */}
      <div
        ref={stageRef}
        className="lg:fixed lg:inset-0 lg:z-[1] w-full lg:h-screen bg-white overflow-hidden"
      >
        {/* Bold, Balanced Flagship Copy Column */}
        <div className="relative z-20 max-w-[1440px] mx-auto lg:h-full px-5 sm:px-10 pt-[88px] sm:pt-[96px] lg:pt-[92px] pb-6 lg:pb-8 flex flex-col justify-between lg:pointer-events-none">
          <div
            ref={copyInnerRef}
            className="my-auto max-w-[780px] pointer-events-auto py-3 lg:py-0 will-change-transform"
          >
            <p className="hero-overline font-mono-tech text-[12px] sm:text-[13.5px] font-semibold tracking-[0.14em] uppercase text-[#2f63ff] mb-3.5">
              {t.hero.overline}
            </p>

            <h1 className="font-monument text-[clamp(56px,min(7.5vw,11.8vh),124px)] leading-[0.92] tracking-[-0.015em] text-[#0d1117] uppercase mb-5">
              {t.hero.globeHeadline.map((line, idx) => (
                <span key={`${idx}-${line}`} className="hero-line block overflow-hidden">
                  {line}
                </span>
              ))}
            </h1>

            <p className="hero-lede font-body text-[clamp(16.5px,1.26vw,19.5px)] font-medium leading-[1.5] text-[#2c3444] max-w-[44ch] mb-7">
              {t.hero.globeSubtitle}
            </p>

            <div className="hero-ctas flex flex-wrap items-center gap-4">
              <MeridianPillCTA
                label={t.hero.primaryCta}
                variant="blue"
                onClick={() => scrollToTarget('#contact', -72)}
              />
              <MeridianPillCTA
                label={t.hero.secondaryCta}
                variant="outline-blue"
                onClick={() => scrollToTarget('#operations', -72)}
              />
            </div>
          </div>

          {/* Bottom Station Focus Strip */}
          <div
            ref={stationsRef}
            className="hero-lane-pill flex flex-wrap items-center justify-between gap-4 pointer-events-auto pt-3"
          >
            <div className="inline-flex flex-wrap items-center gap-x-6 gap-y-1.5 font-mono-tech text-[12px] font-medium tracking-[0.06em] text-[#4c5565]">
              <span className="inline-flex items-center gap-2 text-[#0d1117]">
                <span className="w-2 h-2 rounded-full bg-[#2f63ff]" />
                RGIA AIR CARGO (HYD)
              </span>
              <span>ICD SANATHNAGAR</span>
              <span>ICD THIMMAPUR</span>
            </div>

            {hoveredHub && (
              <div className="hidden lg:inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0d1117] text-white font-mono-tech text-[11px] shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{hoveredHub.cargoNote}</span>
              </div>
            )}
          </div>
        </div>

        {/* Interactive 3D Globe Stage */}
        <div
          ref={globeStageRef}
          className="relative w-full h-[320px] sm:h-[380px] lg:absolute lg:inset-0 lg:h-full z-10"
        >
          <canvas
            ref={canvasRef}
            aria-label="Interactive 3D customs route globe centered on Hyderabad RGIA and ICD corridors"
            className="w-full h-full touch-pan-y block"
          />
        </div>
      </div>

      {/* Fixed Cobalt Horizon Arch Curtain (z-[2] above Fixed Hero z-[1], below Section 2 z-[3]) */}
      <div
        ref={horizonRef}
        aria-hidden="true"
        className="pointer-events-none hidden lg:block fixed inset-0 z-[2]"
        style={{ display: 'none' }}
      />
    </section>
  );
};
