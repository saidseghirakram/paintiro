"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import { gsap } from "gsap";
import * as THREE from "three";
import { loadMascot, type Mascot } from "@/lib/mascot";
import { loadStudioEnvironment } from "@/lib/studioEnvironment";

export type LoaderMascotHandle = {
  /** Displayed loading progress (0..1): how many letters may be painted. */
  setProgress: (progress: number) => void;
  /** The curtain is leaving: the mascot launches upward with it. */
  leave: () => void;
};

type LoaderMascotProps = {
  reducedMotion: boolean;
  /** The wordmark: its [data-letter] children are the platforms, [data-baseline] their baseline. */
  wordRef: RefObject<HTMLElement | null>;
  /** Rogi landed on (or flew over) this letter. */
  onPaint: (index: number) => void;
  ref?: Ref<LoaderMascotHandle>;
};

/** Model height in scene units; its size on screen is set in pixels below. */
const HEIGHT = 1.35;
const FOV = 20;
const DISTANCE = 12;
const DROPS = 48;
const RED = 0xe8372c;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Move = {
  kind: "drop" | "hop" | "idle" | "finale" | "cheer";
  from: number;
  to: number;
  start: number;
  duration: number;
  /** Height of the jump, in mascot heights. */
  height: number;
  /** Full turns in the air: negative = front flip, positive = backflip. */
  flips: number;
  /** Full turns around himself. */
  twirl: number;
  wave: boolean;
};

/**
 * Splash screen star: Rogi jumps from letter to letter of the wordmark and paints each one
 * he lands on, in step with the real loading progress. He flips on the way, waves or twirls
 * while he has to wait, and ends on a big backflip before leaving with the curtain.
 */
export default function LoaderMascot({ reducedMotion, wordRef, onPaint, ref }: LoaderMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const control = useRef({ progress: 0, leaving: false, running: false });
  const paint = useRef(onPaint);
  useEffect(() => {
    paint.current = onPaint;
  }, [onPaint]);

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress: number) {
        control.current.progress = clamp01(progress);
        // Without WebGL or motion the letters simply follow the progress.
        if (!control.current.running) {
          const count = wordRef.current?.querySelectorAll("[data-letter]").length ?? 0;
          const last = Math.floor(progress * count + 0.001) - 1;
          if (last >= 0) paint.current(last);
        }
      },
      leave() {
        control.current.leaving = true;
      },
    }),
    [wordRef],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const word = wordRef.current;
    if (!canvas || !word || reducedMotion) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the wordmark alone still shows the progress.
    }
    const shared = control.current;
    shared.running = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.setClearColor(0x000000, 0);
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

    const scene = new THREE.Scene();
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(-3, 6, 5);
    const rim = new THREE.DirectionalLight(0xffffff, 1);
    rim.position.set(4, 3, -4);
    scene.add(key, rim);

    // Straight-on camera: at z = 0 one CSS pixel is always `perPixel` scene units.
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
    camera.position.set(0, 0, DISTANCE);
    let perPixel = 0.005;
    /** Mascot height on screen, scene units. */
    let size = 1;
    /** Where he stands on each letter. */
    let spots: { x: number; y: number }[] = [];

    const resize = () => {
      const width = canvas.clientWidth;
      const height = Math.max(1, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      perPixel = (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DISTANCE) / height;
      size = Math.min(height * 0.3, width * 0.42, 290) * perPixel;

      const box = canvas.getBoundingClientRect();
      const letters = Array.from(word.querySelectorAll<HTMLElement>("[data-letter]"));
      const baseline = word.querySelector("[data-baseline]")?.getBoundingClientRect().bottom ?? 0;
      const style = getComputedStyle(word);
      const pen = document.createElement("canvas").getContext("2d");
      let capHeight = parseFloat(style.fontSize) * 0.63;
      if (pen) {
        pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        capHeight = pen.measureText("I").actualBoundingBoxAscent || capHeight;
      }
      const y = (height / 2 - (baseline - box.top - capHeight)) * perPixel;
      spots = letters.map((letter) => {
        const r = letter.getBoundingClientRect();
        return { x: (r.left + r.width / 2 - box.left - width / 2) * perPixel, y };
      });
    };
    resize();
    // The brand font may arrive after the first measure.
    void document.fonts?.ready.then(() => !disposed && resize());

    // Paint drops: a small pool of spheres recycled for every splash.
    const dropGeometry = new THREE.SphereGeometry(1, 12, 8);
    const dropMaterial = new THREE.MeshBasicMaterial({ color: RED });
    const drops = Array.from({ length: DROPS }, () => {
      const mesh = new THREE.Mesh(dropGeometry, dropMaterial);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, velocity: new THREE.Vector3(), life: 0, radius: 0 };
    });
    let nextDrop = 0;
    const splash = (x: number, y: number, count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        const drop = drops[nextDrop++ % DROPS];
        // Mostly sideways and up, like a boot in a puddle.
        const angle = Math.PI * (Math.random() < 0.5 ? 0.12 + Math.random() * 0.25 : 0.63 + Math.random() * 0.25);
        const speed = (1 + Math.random() * 1.4) * power * size;
        drop.velocity.set(Math.cos(angle) * speed, Math.sin(angle) * speed * 1.7, (Math.random() - 0.3) * speed * 0.5);
        drop.mesh.position.set(x + (Math.random() - 0.5) * size * 0.35, y, size * 0.15);
        drop.radius = size * (0.012 + Math.random() * 0.026);
        drop.mesh.scale.setScalar(drop.radius);
        drop.mesh.visible = true;
        drop.life = 1;
      }
    };

    let disposed = false;
    let mascot: Mascot | null = null;
    const environment = loadStudioEnvironment(renderer);
    Promise.all([loadMascot({ height: HEIGHT }), environment])
      .then(async ([loaded, texture]) => {
        if (disposed) return loaded.dispose();
        scene.environment = texture;
        loaded.root.visible = false;
        try {
          // Compile his shaders first, so the entrance never hitches.
          await renderer.compileAsync(loaded.root, camera, scene);
        } catch {
          // Compiles on first draw instead.
        }
        if (disposed) return loaded.dispose();
        scene.add(loaded.root);
        mascot = loaded;
      })
      .catch(() => {
        // No mascot: the letters go on with the progress.
        shared.running = false;
      });

    const state = {
      last: -1,
      /** Letter he stands on, letters painted so far. */
      at: -1,
      painted: -1,
      idles: 0,
      celebrated: false,
      squash: 0,
      squashVelocity: 0,
      yaw: 0,
      lean: 0,
      armLeft: 1,
      armRight: 1,
      tuck: 0,
      cap: 0,
      lastY: 0,
      launchAt: -1,
    };
    let move: Move | null = null;

    const paintUpTo = (index: number) => {
      while (state.painted < index) paint.current(++state.painted);
    };

    const nextMove = (time: number): Move => {
      const end = spots.length - 1;
      const base = { from: state.at, to: state.at, start: time, flips: 0, twirl: 0, wave: false };
      if (state.at < 0) return { ...base, kind: "drop", from: 0, to: 0, duration: 0.42, height: 0 };

      const loaded = shared.progress >= 0.999;
      const target = loaded ? end : Math.min(end, Math.floor(shared.progress * spots.length));
      if (target > state.at) {
        // Two letters at a time at most, unless everything is loaded: then one long leap.
        const to = loaded ? end : Math.min(target, state.at + 2);
        const length = to - state.at;
        const flip = length > 2 || Math.floor(to / 2.6) > Math.floor(state.at / 2.6);
        return {
          ...base,
          kind: "hop",
          to,
          duration: 0.34 + 0.05 * length + (flip ? 0.08 : 0),
          height: flip ? 0.85 : 0.42 + 0.08 * length,
          flips: flip ? -1 : 0,
        };
      }
      if (loaded && !state.celebrated) {
        state.celebrated = true;
        return { ...base, kind: "finale", duration: 0.62, height: 1.1, flips: 1 };
      }
      if (state.celebrated) return { ...base, kind: "cheer", duration: 0.3, height: 0.12 };
      // Waiting for the next files: small bounces, with a wave or a twirl now and then.
      const turn = state.idles++ % 4;
      return {
        ...base,
        kind: "idle",
        duration: turn === 2 ? 0.56 : 0.4,
        height: turn === 2 ? 0.4 : 0.1,
        twirl: turn === 2 ? 1 : 0,
        wave: turn < 2,
      };
    };

    const land = (done: Move) => {
      const spot = spots[done.to];
      state.at = done.to;
      paintUpTo(done.to);
      const power = { drop: 1, hop: 0.85, idle: 0, finale: 1.5, cheer: 0 }[done.kind];
      state.squashVelocity += { drop: 6, hop: 4.6, idle: 1.4, finale: 7, cheer: 1.6 }[done.kind];
      if (power) splash(spot.x, spot.y, done.kind === "finale" ? 26 : 9, power);
    };

    /** Frame-rate independent easing factor towards a target. */
    const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

    const tick = (time: number) => {
      const dt = state.last < 0 ? 0 : Math.min(1 / 30, time - state.last);
      state.last = time;

      for (const drop of drops) {
        if (!drop.mesh.visible) continue;
        drop.life -= dt * 1.25;
        drop.velocity.y -= 9 * size * dt;
        drop.mesh.position.addScaledVector(drop.velocity, dt);
        drop.mesh.scale.setScalar(drop.radius * Math.min(1, drop.life * 3));
        drop.mesh.visible = drop.life > 0;
      }

      if (mascot && spots.length) {
        const rig = mascot;
        rig.root.visible = true;
        if (!move) move = nextMove(time);
        // A long frame may end several moves at once: never skip a letter.
        for (let guard = 0; guard < 4 && time >= move.start + move.duration; guard++) {
          const end: number = move.start + move.duration;
          land(move);
          move = nextMove(time - end > 0.1 ? time : end);
        }
        const k = clamp01((time - move.start) / move.duration);
        const from = spots[move.from];
        const to = spots[move.to];
        const x = from.x + (to.x - from.x) * k;
        let y = from.y + Math.sin(k * Math.PI) * move.height * size;
        if (move.kind === "drop") y = to.y + (1 - k * k) * size * 2.6;
        if (move.kind === "hop") {
          for (let i = move.from + 1; i < move.to; i++) if (x >= spots[i].x) paintUpTo(i);
        }

        // Leaves with the curtain: shoots straight up, arms high.
        if (shared.leaving && state.launchAt < 0) state.launchAt = time;
        const flight = state.launchAt < 0 ? 0 : time - state.launchAt;
        if (flight) y += (flight * 1.2 + flight * flight * 7) * size;

        state.squashVelocity += (-210 * state.squash - 13 * state.squashVelocity) * dt;
        state.squash = Math.max(-0.28, Math.min(0.34, state.squash + state.squashVelocity * dt));
        // Crouches just before he takes off, stretches in the air.
        const jumping = move.kind === "hop" || move.kind === "finale";
        const stretch = jumping ? Math.sin(k * Math.PI) * 0.07 : 0;
        const crouch = jumping && k < 0.14 ? Math.sin((k / 0.14) * Math.PI) * 0.16 : 0;
        const squash = state.squash + crouch - stretch;

        const scale = size / HEIGHT;
        rig.root.position.set(x, y, 0);
        rig.root.scale.setScalar(scale);
        const travelling = move.kind === "hop" ? 1 : 0;
        const yawGoal = travelling ? 0.55 : Math.sin(time * 2.1) * 0.16;
        state.yaw += (yawGoal - state.yaw) * ease(12, dt);
        state.lean += (-0.16 * travelling * (1 - 2 * k) - state.lean) * ease(14, dt);
        rig.root.rotation.set(0, state.yaw + move.twirl * Math.PI * 2 * easeInOut(k), state.lean, "ZYX");
        rig.body.rotation.x = move.flips * Math.PI * 2 * easeInOut(clamp01((k - 0.06) / 0.88));
        rig.body.scale.set(1 + squash * 0.55, 1 - squash, 1 + squash * 0.55);
        rig.body.position.y = (rig.height / 2) * (1 - squash);

        // Arms fly up in the air, wave or cheer on the ground.
        const air = move.kind === "drop" || flight ? 1 : Math.sin(k * Math.PI) * clamp01(move.height / 0.4);
        let left = 0.12 + air * 0.9 + Math.sin(time * 20) * 0.1 * air;
        let right = 0.12 + air * 0.9 - Math.sin(time * 20) * 0.1 * air;
        if (move.wave) right = 0.95 + Math.sin(time * 13) * 0.22;
        if (move.kind === "cheer") {
          left = 0.95 + Math.sin(time * 16) * 0.18;
          right = 0.95 - Math.sin(time * 16) * 0.18;
        }
        state.armLeft += (left - state.armLeft) * ease(20, dt);
        state.armRight += (right - state.armRight) * ease(20, dt);
        const speed = dt > 0 ? (y - state.lastY) / dt / size : 0;
        state.lastY = y;
        state.tuck += ((move.flips ? 0.9 : 0.45) * air - state.tuck) * ease(16, dt);
        state.cap += (clamp01(-speed * 0.22) - state.cap) * ease(14, dt);
        rig.setPose({
          armLeft: state.armLeft,
          armRight: state.armRight,
          tuck: state.tuck,
          stride: travelling * Math.sin(k * Math.PI) * 0.55,
          cap: state.cap,
        });
      }

      renderer.render(scene, camera);
    };

    window.addEventListener("resize", resize);
    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      shared.running = false;
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", resize);
      mascot?.dispose();
      void environment.then((texture) => texture.dispose());
      dropGeometry.dispose();
      dropMaterial.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, wordRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-10 block h-full w-full" />;
}
