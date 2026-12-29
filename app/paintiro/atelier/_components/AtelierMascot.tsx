"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import * as THREE from "three";
import { loadMascot, type Mascot } from "@/lib/mascot";
import { loadStudioEnvironment } from "@/lib/studioEnvironment";

const FOV = 30;
const DROPS = 40;
const HOP_RATE = 1.7;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The mascot hops along a line and paints it white behind itself. The painted length is
 * the real catalog completeness. It looks at the cursor and flips when clicked.
 * Scene units are CSS pixels (camera distance is derived from the canvas height).
 */
export default function AtelierMascot({ progress, padX = 56, baseY = 52 }: { progress: number; padX?: number; baseY?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const environment = loadStudioEnvironment(renderer);
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(300, 500, 800);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);

    const trackMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 });
    const strokeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const track = new THREE.Mesh(new THREE.BoxGeometry(1, 6, 6), trackMaterial);
    const strokeGeometry = new THREE.BoxGeometry(1, 10, 10);
    strokeGeometry.translate(0.5, 0, 0);
    const stroke = new THREE.Mesh(strokeGeometry, strokeMaterial);
    scene.add(track, stroke);

    const dropGeometry = new THREE.SphereGeometry(4, 12, 8);
    const dropMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const drops = Array.from({ length: DROPS }, () => {
      const mesh = new THREE.Mesh(dropGeometry, dropMaterial);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, velocity: new THREE.Vector3(), life: 0 };
    });
    let nextDrop = 0;

    const s = {
      w: 0, h: 0, size: 110, groundY: 0, trackLeft: 0, trackWidth: 1,
      mascot: null as Mascot | null, bornAt: -1,
      x: 0, vx: 0, painted: 0, phase: 0, gait: 0, lastHop: 0, lastTime: -1,
      tuck: 0, squash: 0, squashV: 0, yaw: 0, pitch: 0, lean: 0, armL: 0.06, armR: 0.06,
      jumpAt: -1, landed: false, hover: false, pointerX: 0, pointerY: 0, hasPointer: false,
    };

    const splash = (x: number, count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        const d = drops[nextDrop++ % DROPS];
        const angle = Math.PI * (0.15 + Math.random() * 0.7);
        const speed = (0.9 + Math.random() * 1.2) * power * s.size * 1.5;
        d.velocity.set(Math.cos(angle) * speed, Math.sin(angle) * speed * 1.4, (Math.random() - 0.5) * speed);
        d.mesh.position.set(x + (Math.random() - 0.5) * s.size * 0.6, s.groundY + 8, 0);
        d.mesh.scale.setScalar(0.6 + Math.random() * 0.9);
        d.mesh.visible = true;
        d.life = 1;
      }
    };

    let disposed = false;
    loadMascot({ height: 1 })
      .then(async (mascot) => {
        if (disposed) return mascot.dispose();
        scene.environment = await environment;
        if (disposed) return mascot.dispose();
        mascot.root.scale.setScalar(0);
        scene.add(mascot.root);
        try { await renderer.compileAsync(scene, camera); } catch { /* compiled on first draw */ }
        if (disposed) return mascot.dispose();
        s.mascot = mascot;
      })
      .catch(() => { /* no mascot: the stroke still shows the progress */ });

    const resize = () => {
      s.w = canvas.clientWidth;
      s.h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(s.w, s.h, false);
      camera.aspect = s.w / Math.max(1, s.h);
      camera.position.set(0, 0, s.h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
      camera.updateProjectionMatrix();
      s.size = Math.min(180, Math.max(120, s.h * 0.46));
      s.groundY = -s.h / 2 + baseY;
      s.trackLeft = -s.w / 2 + padX;
      s.trackWidth = Math.max(40, s.w - padX * 2);
      track.scale.x = s.trackWidth;
      track.position.set(s.trackLeft + s.trackWidth / 2, s.groundY, 0);
      stroke.position.set(s.trackLeft, s.groundY, 0);
      if (!s.painted) s.x = s.trackLeft;
    };

    const toScene = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      return { x: clientX - r.left - r.width / 2, y: r.height / 2 - (clientY - r.top) };
    };
    const overMascot = (p: { x: number; y: number }, cy: number) => Math.hypot(p.x - s.x, p.y - cy) < s.size * 0.62;

    const onMove = (e: PointerEvent) => {
      const p = toScene(e.clientX, e.clientY);
      s.pointerX = p.x;
      s.pointerY = p.y;
      s.hasPointer = true;
      s.hover = overMascot(p, s.groundY + s.size * 0.5);
      canvas.style.cursor = s.hover ? "pointer" : "default";
    };
    const onDown = (e: PointerEvent) => {
      const p = toScene(e.clientX, e.clientY);
      if (overMascot(p, s.groundY + s.size * 0.5) && s.jumpAt < 0) s.jumpAt = performance.now() / 1000;
    };

    const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

    const tick = (time: number) => {
      const dt = s.lastTime < 0 ? 0 : Math.min(1 / 30, time - s.lastTime);
      s.lastTime = time;
      const motion = reduced ? 0 : 1;

      const target = s.trackLeft + s.trackWidth * clamp01(progress);
      if (reduced) {
        s.x = target;
        s.vx = 0;
      } else {
        const omega = 2.1;
        s.vx += (omega * omega * (target - s.x) - 2 * omega * s.vx) * dt;
        s.x += s.vx * dt;
      }
      s.painted = Math.max(s.painted, s.x - s.trackLeft);
      stroke.scale.x = Math.max(0.0001, s.painted);

      for (const d of drops) {
        if (!d.mesh.visible) continue;
        d.life -= dt * 1.1;
        d.velocity.y -= 1500 * dt;
        d.mesh.position.addScaledVector(d.velocity, dt);
        if (d.mesh.position.y < s.groundY + 6) {
          d.mesh.position.y = s.groundY + 6;
          d.velocity.set(0, 0, 0);
        }
        if (d.life < 0.3) d.mesh.scale.multiplyScalar(Math.pow(0.002, dt));
        d.mesh.visible = d.life > 0;
      }

      const m = s.mascot;
      if (m) {
        if (s.bornAt < 0) s.bornAt = time;
        const born = clamp01((time - s.bornAt) / 0.7);
        const appear = born >= 1 ? 1 : Math.pow(2, -10 * born) * Math.sin((born * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;

        const distance = Math.abs(target - s.x);
        s.gait += (clamp01(distance / (s.size * 0.3)) - s.gait) * ease(4, dt);
        s.phase += dt * HOP_RATE * (0.6 + 0.4 * s.gait) * motion;
        const hopIndex = Math.floor(s.phase);
        const t = s.phase - hopIndex;

        let height = Math.sin(t * Math.PI) * s.size * 0.24 * s.gait * motion;
        let flip = 0;
        let airMax = s.size * 0.24;

        // Click: a high backflip, splash on landing.
        const nowSec = performance.now() / 1000;
        if (s.jumpAt >= 0) {
          const k = clamp01((nowSec - s.jumpAt) / 1.0);
          airMax = s.size * 0.8;
          height = Math.sin(k * Math.PI) * airMax * motion;
          flip = Math.PI * 2 * easeInOut(k) * motion;
          if (k >= 1) {
            s.jumpAt = -1;
            s.squashV += 5;
            splash(s.x, 12, 1.2);
          }
        } else if (hopIndex !== s.lastHop && s.gait > 0.25 && motion) {
          s.squashV += 3 + 1.5 * s.gait;
          splash(s.x, Math.round(2 + 3 * s.gait), 0.9);
        }
        s.lastHop = hopIndex;

        s.squashV += (-170 * s.squash - 11 * s.squashV) * dt;
        s.squash = Math.max(-0.35, Math.min(0.45, s.squash + s.squashV * dt));
        const breathe = Math.sin(time * 2.2) * 0.012 * (1 - s.gait) * motion;

        const unit = s.size;
        const cy = s.groundY + 5 + s.size * 0.5;
        m.root.position.set(s.x, s.groundY + 5 + height, 0);
        m.root.scale.setScalar(appear * unit);

        // Looks at the cursor (or where it is heading when travelling).
        const lookX = s.hasPointer ? THREE.MathUtils.clamp((s.pointerX - s.x) / (s.w * 0.35), -1, 1) * 0.7 : 0;
        const lookY = s.hasPointer ? THREE.MathUtils.clamp((s.pointerY - cy) / (s.h * 0.6), -1, 1) * -0.25 : 0;
        const yawGoal = (lookX * (1 - 0.5 * s.gait) + 0.3 * s.gait) * motion;
        s.yaw += (yawGoal - s.yaw) * ease(5, dt);
        s.pitch += (lookY * motion - s.pitch) * ease(5, dt);
        s.lean += (THREE.MathUtils.clamp(-s.vx * 0.0025, -0.3, 0.3) * motion - s.lean) * ease(8, dt);
        m.root.rotation.set(s.pitch, s.yaw, s.lean, "YXZ");
        m.body.rotation.set(flip, 0, 0);
        m.body.scale.set(1 + (s.squash + breathe) * 0.6, 1 - (s.squash + breathe), 1 + (s.squash + breathe) * 0.6);
        m.body.position.y = (m.height / 2) * (1 - s.squash);

        const air = clamp01(height / Math.max(1e-6, airMax));
        const left = 0.06 + air * 0.85 + Math.sin(time * 1.8) * 0.03;
        let right = 0.06 + air * 0.85 + Math.sin(time * 1.8 + 1) * 0.03;
        if (s.hover && s.jumpAt < 0) right = 0.95 + Math.sin(time * 9) * 0.16;
        const scale = motion ? 1 : 0.2;
        s.armL += (left * scale - s.armL) * ease(14, dt);
        s.armR += (right * scale - s.armR) * ease(14, dt);
        s.tuck += (air * 0.45 * motion - s.tuck) * ease(12, dt);
        m.setPose({ armLeft: s.armL, armRight: s.armR, tuck: s.tuck, stride: s.tuck * 0.5 });
      }

      renderer.render(scene, camera);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      if (s.mascot) {
        scene.remove(s.mascot.root);
        s.mascot.dispose();
      }
      track.geometry.dispose();
      strokeGeometry.dispose();
      trackMaterial.dispose();
      strokeMaterial.dispose();
      dropGeometry.dispose();
      dropMaterial.dispose();
      void environment.then((texture) => texture.dispose());
      renderer.dispose();
    };
  }, [progress, padX, baseY]);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}
