import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let currentVelocityKmh = 0;

/**
 * Initialize Lenis smooth inertia scroll synchronized with GSAP ScrollTrigger.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || activeLenis) {
    return () => {};
  }

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
  });

  activeLenis = lenis;

  lenis.on('scroll', (e: { velocity?: number }) => {
    ScrollTrigger.update();
    const rawVel = Math.abs(e.velocity ?? 0);
    const target = Math.min(99, rawVel * 2.4);
    currentVelocityKmh += (target - currentVelocityKmh) * 0.28;
  });

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
    if (Math.abs(lenis.velocity) < 0.05) {
      currentVelocityKmh *= 0.86;
    }
  };

  tickerCallback = onTick;
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    lenis.destroy();
    activeLenis = null;
    currentVelocityKmh = 0;
  };
}

export function scrollToTarget(selectorOrY: string | number, offset = -68): void {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(selectorOrY, {
      offset: typeof selectorOrY === 'string' ? offset : 0,
      duration: 1.05,
    });
    return;
  }
  if (typeof selectorOrY === 'number') {
    window.scrollTo({ top: selectorOrY, behavior: 'smooth' });
  } else {
    const el = document.querySelector(selectorOrY);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function setSmoothScrollPaused(paused: boolean): void {
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else {
    activeLenis.start();
  }
}

export function getLiveScrollSpeedKmh(): number {
  return Math.round(currentVelocityKmh);
}
