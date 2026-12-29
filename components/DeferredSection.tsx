"use client";

import { Suspense, use, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { sectionGate, sectionStarted } from "@/lib/section-gate";

const noopSubscribe = () => () => {};

function Gate({ order, children }: { order: number; children: ReactNode }) {
  // True only while React takes over the server HTML, never on in-app navigation.
  const hydrating = useSyncExternalStore(noopSubscribe, () => false, () => true);
  if (hydrating && typeof window !== "undefined") use(sectionGate(order));
  useEffect(() => sectionStarted(order), [order]);
  return children;
}

/**
 * The section's server HTML is on the page from the start; its scripts and scroll
 * animations start later, in page order (see lib/section-gate.ts).
 */
export default function DeferredSection({ order, children }: { order: number; children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Gate order={order}>{children}</Gate>
    </Suspense>
  );
}
