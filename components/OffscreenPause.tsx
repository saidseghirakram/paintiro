"use client";

import { useEffect } from "react";

/**
 * Marks every section that is far from the screen with `data-offscreen`; globals.css
 * pauses its looping CSS animations. Browsers keep animating rain, sand or map pulses
 * several screens away, which cost phones about half of their frame rate.
 */
export default function OffscreenPause() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
      },
      // Wakes up a little before it scrolls into view.
      { rootMargin: "25% 0px" },
    );
    document.querySelectorAll("main section, footer").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return null;
}
