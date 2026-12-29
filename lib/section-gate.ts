import { getSiteState, subscribeSiteState } from "./store";

/**
 * Decides when each section below the hero starts (hydrates). Starting all of them at
 * once meant building every scroll animation in one block, which froze the loader for
 * several seconds on phones. They now start after the intro, one after the other.
 */
type Gate = { promise: Promise<void>; open: () => void; mounted: boolean };

const gates = new Map<number, Gate>();
const waiting = new Set<() => void>();
/** Lets the hero intro play before the first section starts. */
const AFTER_INTRO = 1100;
/** Free time left to scrolling and animation between two sections. */
const BETWEEN = 350;
/** A section never starts while the visitor is scrolling (ms since the last scroll)... */
const SCROLL_REST = 250;
let started = false;
let rushed = false;
/** True while a section is on its way (opened or scheduled). */
let running = false;
/** True once the one-by-one start has begun. */
let begun = false;
let lastScroll = -Infinity;

const inOrder = () => [...gates.entries()].sort((a, b) => a[0] - b[0]).map(([, gate]) => gate);

export function sectionGate(order: number): Promise<void> {
  let gate = gates.get(order);
  if (!gate) {
    let open = () => {};
    const promise = new Promise<void>((resolve) => {
      open = resolve;
    });
    gate = { promise, open, mounted: false };
    gates.set(order, gate);
    if (rushed) open();
    else if (begun && !running) schedule(BETWEEN);
    if (!started) {
      started = true;
      window.setTimeout(start, 0);
    }
  }
  return gate.promise;
}

function schedule(delay: number): void {
  running = true;
  window.setTimeout(openNext, delay);
}

function openNext(): void {
  // ...unless the end of the hero is getting close and it is needed soon.
  const heroEnd = document.getElementById("hero")?.getBoundingClientRect().bottom ?? 0;
  if (performance.now() - lastScroll < SCROLL_REST && heroEnd > window.innerHeight * 3.5) {
    schedule(SCROLL_REST);
    return;
  }
  const next = inOrder().find((gate) => !gate.mounted);
  running = Boolean(next);
  next?.open();
}

/** Called by a section once it is running. */
export function sectionStarted(order: number): void {
  const gate = gates.get(order);
  if (!gate || gate.mounted) return;
  gate.mounted = true;
  if (waiting.size) settle();
  if (!rushed) schedule(BETWEEN);
}

/** Tells whoever is waiting, unless another section registered in the meantime. */
function settle(): void {
  window.setTimeout(() => {
    if (!inOrder().every((gate) => gate.mounted)) return;
    waiting.forEach((callback) => callback());
    waiting.clear();
  }, 200);
}

function openAll(): void {
  rushed = true;
  inOrder().forEach((gate) => gate.open());
}

/** Runs the callback once every section has its final height (starting them now if needed). */
export function whenSectionsReady(callback: () => void): void {
  if (inOrder().every((gate) => gate.mounted)) return callback();
  waiting.add(callback);
  openAll();
}

/** Links such as /en#contact: go there once every section has its final height. */
function jumpToHash(): void {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target) return;
  waiting.add(() => {
    const { lenis } = getSiteState();
    lenis?.resize();
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView({ block: "start" });
  });
  settle();
}

function start(): void {
  // Opened on an anchor, or reloaded further down: the sections are needed right away.
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const returning = navigation?.type === "back_forward" || (navigation?.type === "reload" && window.scrollY > 0);
  if (window.location.hash || window.scrollY > 0 || returning) {
    openAll();
    if (navigation?.type === "navigate") jumpToHash();
    return;
  }
  window.addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });

  // Pressing an in-page link: get the heights right before the jump.
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target instanceof Element && event.target.closest('a[href*="#"]')) openAll();
    },
    { capture: true, passive: true },
  );

  const begin = () => {
    begun = true;
    schedule(AFTER_INTRO);
  };
  if (getSiteState().introDone) {
    begin();
    return;
  }
  const unsubscribe = subscribeSiteState(() => {
    if (!getSiteState().introDone) return;
    unsubscribe();
    begin();
  });
}
