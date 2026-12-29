import * as THREE from "three";

/**
 * Studio reflections shared by every 3D scene. It is three's RoomEnvironment, already
 * filtered (PMREM) and saved to a file: computing it in the browser froze the page for
 * 1 to 3 seconds on the first visit. RGBE bytes in four planes, gzipped.
 */
const URL = "/studio-env.bin";

type Pixels = { width: number; height: number; data: Uint16Array<ArrayBuffer> };
let pixels: Promise<Pixels> | null = null;

async function decode(): Promise<Pixels> {
  const response = await fetch(URL);
  if (!response.ok || !response.body) throw new Error("studio environment: not available");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const width = bytes[0] | (bytes[1] << 8);
  const height = bytes[2] | (bytes[3] << 8);
  const count = width * height;
  if (bytes.length !== 4 + count * 4) throw new Error("studio environment: unexpected size");
  const data = new Uint16Array(count * 4);
  const one = THREE.DataUtils.toHalfFloat(1);
  for (let i = 0; i < count; i++) {
    const scale = 2 ** (bytes[4 + count * 3 + i] - 128) / 255;
    for (let k = 0; k < 3; k++) data[i * 4 + k] = THREE.DataUtils.toHalfFloat(bytes[4 + count * k + i] * scale);
    data[i * 4 + 3] = one;
  }
  return { width, height, data };
}

/** Environment texture for one renderer (dispose it with the scene). */
export async function loadStudioEnvironment(renderer: THREE.WebGLRenderer): Promise<THREE.Texture> {
  try {
    pixels ??= decode();
    const { width, height, data } = await pixels;
    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
    texture.mapping = THREE.CubeUVReflectionMapping;
    texture.magFilter = texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.colorSpace = THREE.LinearSRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  } catch {
    // Old browser or missing file: compute it here, slower but identical.
    pixels = null;
    const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
    const pmrem = new THREE.PMREMGenerator(renderer);
    const { texture } = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    return texture;
  }
}
