"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

/** Rogi, the PAINTIRO mascot: red plush, white cap and overalls. Full-quality model (GLB, gzipped). */
export const MASCOT_URL = "/rogi.bin";

/** Height of the character in the file, boots to cap button. */
const MODEL_HEIGHT = 4.03;

/** Arm joint angles, shoulder to hand (positive = up, away from the body). */
const ARM_REST = [-0.72, -0.3, -0.28, -0.22];
const ARM_UP = [0.5, 0.28, 0.22, 0.14];

export type MascotPose = {
  /** 0 = arm hanging along the body, 1 = raised. Left / right as seen on screen. */
  armLeft: number;
  armRight: number;
  /** Leg swing in radians: positive = screen-left leg forward, the other one back. */
  stride?: number;
  /** Both legs tucked backwards, in radians. */
  tuck?: number;
  /** Cap lifted off the head, 0..1. */
  cap?: number;
};

export type Mascot = {
  /** Root: its origin is on the ground, between the boots. */
  root: THREE.Group;
  /** Inner group for squash & stretch, flips and leaning (pivot at the middle of the body). */
  body: THREE.Group;
  /** Height in scene units. */
  height: number;
  /** Simple box around the character: raycasting the fur itself would be slow. */
  hitArea: THREE.Mesh;
  setPose: (pose: MascotPose) => void;
  dispose: () => void;
};

export type MascotOptions = {
  height: number;
  castShadow?: boolean;
};

/**
 * Rogi keeps his own colors in every scene: the film-like tone mapping used for the
 * buckets washes out the red fur and the grey "P", so his materials use the neutral one.
 */
function plushMaterial(base: THREE.MeshStandardMaterial, fur: boolean): THREE.MeshStandardMaterial {
  const material = base.clone();
  // Studio lights are set for the glossy buckets: matte plush and cloth need less.
  material.color.setScalar(fur ? 0.54 : 0.55);
  // Hairs are single triangles seen from both sides, lit like the body they grow on.
  if (fur) material.side = THREE.DoubleSide;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <tonemapping_fragment>",
        "#ifdef TONE_MAPPING\n  gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );\n#endif",
      )
      .replace(
        "#include <normal_fragment_begin>",
        THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"),
      );
  };
  material.customProgramCacheKey = () => "rogi";
  return material;
}

function build(source: THREE.Object3D, { height, castShadow = false }: MascotOptions): Mascot {
  const model = cloneSkinned(source);
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const skeletons = new Set<THREE.Skeleton>();

  model.traverse((child) => {
    const mesh = child as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    // Smooth low-detail body, only there to cast the shadow: no hair is drawn twice.
    const caster = mesh.name === "Shadow";
    mesh.visible = !caster || castShadow;
    // Own geometry and material, shared buffers: each WebGL context frees only its own copy.
    const geometry = new THREE.BufferGeometry();
    for (const [name, attribute] of Object.entries(mesh.geometry.attributes)) geometry.setAttribute(name, attribute);
    geometry.setIndex(mesh.geometry.getIndex());
    mesh.geometry = geometry;
    const base = mesh.material as THREE.MeshStandardMaterial;
    const fur = mesh.name === "Fur";
    if (caster) mesh.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    else mesh.material = plushMaterial(base, fur);
    mesh.castShadow = caster && castShadow;
    // Always near the camera when shown; skinned bounds would be recomputed for nothing.
    mesh.frustumCulled = false;
    geometries.push(geometry);
    materials.push(mesh.material);
    skeletons.add(mesh.skeleton);
  });

  const bone = (name: string) => {
    const found = model.getObjectByName(name);
    if (!found) throw new Error(`mascot: missing bone ${name}`);
    return found;
  };
  // The character faces the camera, so its right arm is on the left of the screen.
  const armScreenLeft = [0, 1, 2, 3].map((i) => bone(`Arm_R_${i}`));
  const armScreenRight = [0, 1, 2, 3].map((i) => bone(`Arm_L_${i}`));
  const legScreenLeft = bone("Leg_R");
  const legScreenRight = bone("Leg_L");
  const cap = bone("Cap");
  const capY = cap.position.y;

  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = height / 2;
  root.add(body);
  const scaled = new THREE.Group();
  scaled.scale.setScalar(height / MODEL_HEIGHT);
  scaled.position.y = -height / 2;
  scaled.add(model);
  body.add(scaled);

  const hitArea = new THREE.Mesh(new THREE.BoxGeometry(height * 0.72, height, height * 0.5));
  hitArea.visible = false;
  body.add(hitArea);

  const setPose = ({ armLeft, armRight, stride = 0, tuck = 0, cap: lift = 0 }: MascotPose) => {
    for (let i = 0; i < 4; i++) {
      armScreenLeft[i].rotation.z = -(ARM_REST[i] + (ARM_UP[i] - ARM_REST[i]) * armLeft);
      armScreenRight[i].rotation.z = ARM_REST[i] + (ARM_UP[i] - ARM_REST[i]) * armRight;
    }
    legScreenLeft.rotation.x = tuck - stride;
    legScreenRight.rotation.x = tuck + stride;
    cap.position.y = capY + lift * 0.3;
  };
  setPose({ armLeft: 0, armRight: 0 });

  return {
    root,
    body,
    height,
    hitArea,
    setPose,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      skeletons.forEach((s) => s.dispose());
      hitArea.geometry.dispose();
      (hitArea.material as THREE.Material).dispose();
    },
  };
}

/** Downloads and unpacks the model. */
async function fetchModel(): Promise<THREE.Object3D> {
  const response = await fetch(MASCOT_URL);
  if (!response.ok || !response.body) throw new Error("mascot: not available");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const data = await new Response(stream).arrayBuffer();
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, "");
  return gltf.scene;
}

/** One download of the model, shared by every copy (loader, hero, admin). */
let scenePromise: Promise<THREE.Object3D> | null = null;

/** Loads the model (once) and returns a fresh, independent mascot. */
export function loadMascot(options: MascotOptions): Promise<Mascot> {
  if (!scenePromise) {
    scenePromise = fetchModel();
    scenePromise.catch(() => {
      scenePromise = null; // allow a retry
    });
  }
  return scenePromise.then((scene) => build(scene, options));
}

/**
 * Loads the mascot in the background. Returned through a ref so the
 * 3D scene can pick it up whenever it is ready, without being rebuilt.
 */
export function useMascot(height: number) {
  const mascotRef = useRef<Mascot | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadMascot({ height, castShadow: true })
      .then((mascot) => {
        if (cancelled) {
          mascot.dispose();
          return;
        }
        mascotRef.current = mascot;
      })
      .catch(() => {
        // No mascot: the showcase simply plays without it.
      });
    return () => {
      cancelled = true;
      mascotRef.current?.dispose();
      mascotRef.current = null;
    };
  }, [height]);
  return mascotRef;
}
