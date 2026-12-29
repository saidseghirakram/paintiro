"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { LOADER_MIN_TIME, LOADER_READY_RATIO } from "@/lib/config";
import { setSiteState, useSiteState } from "@/lib/store";
import { useReducedMotion } from "@/lib/useReducedMotion";
import LoaderMascot, { type LoaderMascotHandle } from "./LoaderMascot";

/** Time (ms) left after 100% for Rogi's last leap and backflip. */
const ARRIVAL_TIME = 1150;
const WORDMARK = "PAINTIRO";
/** Set once the intro has played: later visits in the same tab skip the waiting. */
const SEEN_KEY = "paintiro-intro";

type LoaderProps = { line: string };

/**
 * Full-screen white loader showing the real 3D product loading progress: Rogi jumps
 * from letter to letter of the wordmark and paints each one red.
 * Leaves with a slide-up once LOADER_READY_RATIO of the products are loaded
 * and LOADER_MIN_TIME has passed, then flags the intro as done.
 */
export default function Loader({ line }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const mascotRef = useRef<LoaderMascotHandle>(null);
  const displayed = useRef({ value: 0 });
  const leaving = useRef(false);
  const [gone, setGone] = useState(false);
  const progress = useSiteState((s) => s.loadProgress);
  const reducedMotion = useReducedMotion();

  const paintLetter = useCallback((index: number) => {
    const letters = wordRef.current?.querySelectorAll("[data-letter]");
    for (let i = 0; i <= index; i++) letters?.[i]?.setAttribute("data-painted", "");
  }, []);

  // Animate the counter and Rogi towards the real progress.
  useEffect(() => {
    const tween = gsap.to(displayed.current, {
      value: progress * 100,
      duration: 0.4,
      ease: "power2.out",
      onUpdate: () => {
        const value = displayed.current.value;
        if (counterRef.current) counterRef.current.textContent = String(Math.round(value));
        mascotRef.current?.setProgress(value / 100);
      },
    });
    return () => {
      tween.kill();
    };
  }, [progress]);

  // Leave when enough products are ready and the minimum time has passed.
  useEffect(() => {
    if (leaving.current || progress < LOADER_READY_RATIO) return;

    // performance.now() counts from the start of the page load.
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // Storage blocked: the intro just plays every time.
    }
    const wait = seen || reducedMotion ? 0 : Math.max(LOADER_MIN_TIME - performance.now(), ARRIVAL_TIME);
    const timer = window.setTimeout(() => {
      leaving.current = true;
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Storage blocked.
      }
      setSiteState({ revealing: true });
      mascotRef.current?.leave();
      const finish = () => {
        setSiteState({ introDone: true });
        setGone(true);
      };
      if (reducedMotion) {
        finish();
        return;
      }
      gsap.to(rootRef.current, {
        yPercent: -100,
        duration: 0.8,
        ease: "power3.inOut",
        onStart: () => {
          // Start the intros while the curtain is moving, so the hand-off feels continuous.
          gsap.delayedCall(0.35, () => setSiteState({ introDone: true }));
        },
        onComplete: finish,
      });
    }, wait);

    return () => window.clearTimeout(timer);
  }, [progress, reducedMotion]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={line}
      className="fixed inset-0 z-[100] overflow-hidden bg-white text-red will-change-transform"
    >
      <LoaderMascot ref={mascotRef} reducedMotion={reducedMotion} wordRef={wordRef} onPaint={paintLetter} />
      <div className="absolute inset-x-0 top-[56%] flex flex-col items-center">
        {/* Pale wordmark; every letter Rogi lands on is painted red from the top. */}
        <p
          ref={wordRef}
          aria-hidden="true"
          className="flex items-baseline whitespace-nowrap font-heading text-[clamp(56px,15.5vw,230px)] font-medium leading-none tracking-[0.01em]"
        >
          {[...WORDMARK].map((letter, i) => (
            <span key={i} data-letter className="loader-letter">
              {letter}
              <span className="loader-letter-paint">{letter}</span>
            </span>
          ))}
          <span data-baseline className="inline-block h-0 w-0" />
        </p>
        <p className="mt-4 font-heading text-[clamp(20px,1.7vw,28px)] leading-none">{line}</p>
        <p className="tabular mt-4 font-body text-[13px] font-medium tracking-[0.14em]">
          <span ref={counterRef}>0</span>%
        </p>
      </div>
    </div>
  );
}
