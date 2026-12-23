import { useEffect } from 'react';
import { prefersReducedMotion } from '../../lib/env';
import { easeOutQuart } from '../../lib/math';
import {
  COUNT_DURATION_MS,
  REVEAL_STAGGER_STEP_MS,
  REVEAL_STAGGER_MAX_STEPS,
  REVEAL_THRESHOLD,
  REVEAL_BOTTOM_INSET,
  REVEAL_OFFSET_PX,
} from '../../lib/constants';

/** Animate a [data-count] element from 0 up to its target when it reveals.
 * `live` tracks the in-flight rAF id so setupReveal's cleanup can cancel a
 * count-up that's still running when the route unmounts — otherwise the
 * self-rescheduling step() closure is orphaned (retaining el/target and leaking
 * across navigations). Finished counters need no cleanup (they already stopped). */
function animateCount(el: HTMLElement, live: Set<number>): void {
  const target = Number(el.dataset.count || '0');
  const suffix = el.dataset.suffix || '';
  if (prefersReducedMotion()) {
    el.textContent = `${target}${suffix}`;
    return;
  }
  let start: number | null = null;
  let raf = 0;
  const step = (ts: number) => {
    live.delete(raf);
    if (start === null) start = ts;
    const p = Math.min(1, (ts - start) / COUNT_DURATION_MS);
    el.textContent = `${Math.round(easeOutQuart(p) * target)}${suffix}`;
    if (p < 1) {
      raf = requestAnimationFrame(step);
      live.add(raf);
    }
  };
  raf = requestAnimationFrame(step);
  live.add(raf);
}

/**
 * Observe every [data-reveal] element and add `is-in` (which the CSS animates)
 * when it scrolls into view. Elements sharing a parent get a staggered delay via
 * the --rd custom property so grids cascade. Returns a cleanup.
 */
function setupReveal(): () => void {
  const live = new Set<number>(); // in-flight count-up rAF ids, cancelled on cleanup
  // Skip elements already revealed OR already wired by an earlier pass — the hook
  // runs several passes to survive the navigation race, and this keeps re-runs
  // idempotent (no element observed/count-up'd twice).
  const targets = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal]')
  ).filter((el) => !el.classList.contains('is-in') && el.dataset.revealWired !== '1');
  if (!targets.length) return () => {}; // nothing new — don't spin up an observer

  const groupCounter = new Map<Element, number>();
  targets.forEach((el) => {
    const parent = el.parentElement || document.body;
    const idx = groupCounter.get(parent) ?? 0;
    groupCounter.set(parent, idx + 1);
    if (!el.style.getPropertyValue('--rd')) {
      const steps = Math.min(idx, REVEAL_STAGGER_MAX_STEPS);
      el.style.setProperty('--rd', `${steps * REVEAL_STAGGER_STEP_MS}ms`);
    }
  });

  const reveal = (el: HTMLElement) => {
    el.classList.add('is-in');
    el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => animateCount(n, live));
    if (el.hasAttribute('data-count')) animateCount(el, live);
  };

  // Fallback for very old browsers: reveal everything immediately.
  if (!('IntersectionObserver' in window)) {
    targets.forEach(reveal);
    return () => {
      live.forEach(cancelAnimationFrame);
      live.clear();
    };
  }

  // The observer measures the TRANSFORMED box, and a hidden element sits
  // REVEAL_OFFSET_PX below where it will rest — so one resting just above the
  // reveal line stayed below it and never revealed (the hero's last line stuck
  // blank at 768×1024, 2026-12-22). Lower the root's bottom edge by that offset.
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const bottomMargin = Math.round(REVEAL_OFFSET_PX - vh * REVEAL_BOTTOM_INSET);
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target as HTMLElement);
        obs.unobserve(entry.target);
      });
    },
    { threshold: REVEAL_THRESHOLD, rootMargin: `0px 0px ${bottomMargin}px 0px` }
  );

  // Reveal anything ALREADY in the viewport right now, synchronously. On a
  // client-side navigation the new page mounts with its above-the-fold content
  // already on screen; the IntersectionObserver's first callback can be missed
  // in that mount/scroll race (observed: content stuck at opacity:0 until a
  // reload). A direct rect check guarantees on-screen content reveals; the
  // observer still handles everything that scrolls in later.
  const claimed: HTMLElement[] = [];
  targets.forEach((el) => {
    const r = el.getBoundingClientRect();
    // same line as the observer, for the resting (un-offset) position
    const visible = r.top - REVEAL_OFFSET_PX < vh * (1 - REVEAL_BOTTOM_INSET) && r.bottom > 0;
    if (visible && r.height > 0) {
      reveal(el);
    } else {
      el.dataset.revealWired = '1'; // claim it so later passes don't double-observe
      claimed.push(el);
      observer.observe(el);
    }
  });
  return () => {
    observer.disconnect();
    // release any still-unrevealed claims so a later pass / remount can re-wire them
    claimed.forEach((el) => {
      if (!el.classList.contains('is-in')) delete el.dataset.revealWired;
    });
    live.forEach(cancelAnimationFrame); // stop any count-up still running at unmount
    live.clear();
  };
}

/**
 * Re-scan the DOM for reveal targets whenever the route changes (the new page
 * has just mounted). Deferred one frame so the page has painted first.
 */
export function useScrollReveal(routeKey: string): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // setupReveal() only observes the [data-reveal] elements present WHEN IT RUNS
    // and each observer instance is single-shot (unobserves on reveal). On a
    // client-side navigation the new page is NOT in the DOM when this effect
    // runs: PageTransition's AnimatePresence mode="wait" mounts it only after the
    // outgoing page's exit animation. The old fix guessed with passes at
    // 120/360/700ms — Firefox (and any slow device) leaving the long-scroll Home
    // mounted the new page after the last guess, so About/Skills/Contact stayed
    // invisible until a reload (reproduced 2026-12-21, scripts/verify/cross-browser.js).
    //
    // Fix: run a pass whenever reveal targets are actually inserted (one
    // MutationObserver on the page shell), plus one after first paint for the
    // initial load. Passes skip already-revealed / already-observed nodes, so
    // re-running is cheap and idempotent.
    const cleanups: Array<() => void> = [];
    const runPass = () => cleanups.push(setupReveal());

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(runPass); // after first paint
    });
    let queued = 0;
    const hasTarget = (n: Node) =>
      n instanceof Element && (n.matches('[data-reveal]') || n.querySelector('[data-reveal]') !== null);
    const mo = new MutationObserver((records) => {
      if (queued || !records.some((r) => Array.from(r.addedNodes).some(hasTarget))) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        runPass();
      });
    });
    mo.observe(document.querySelector('.page-shell') ?? document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      cleanups.forEach((fn) => fn());
    };
  }, [routeKey]);
}
