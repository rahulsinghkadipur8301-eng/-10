import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type QualityTier = 'high' | 'standard' | 'low' | '2d';

/**
 * Detects software WebGL rasterizers (SwiftShader/llvmpipe/softpipe) strictly to
 * tune rendering cost (pixel ratio, AA, shadows, particle counts) — never to alter
 * scene geometry, lighting setup, layout, or UI.
 */
export function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Creates a clean procedural studio IBL environment using RoomEnvironment + PMREMGenerator
 * on every device so metallic copper/brass and wet granite reflect accurately.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): {
  texture: THREE.Texture;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const rt = pmrem.fromScene(envScene, 0.04);
  envScene.dispose();
  pmrem.dispose();
  return {
    texture: rt.texture,
    dispose: () => rt.dispose(),
  };
}

/**
 * Schedules the next animation tick cleanly AFTER the GPU finishes rendering on
 * software WebGL (using WebGL2 fenceSync + 80ms pause), avoiding main-thread starvation.
 */
export function afterDraw(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  isSoftwareGl: boolean,
  tick: () => void
): () => void {
  let cancelled = false;
  let rafId = 0;
  let timeoutId = 0;

  if (!isSoftwareGl) {
    rafId = requestAnimationFrame(() => {
      if (!cancelled) tick();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }

  // Software WebGL2 fence pacing
  const gl2 = gl as WebGL2RenderingContext;
  if (typeof gl2.fenceSync === 'function') {
    const fence = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl2.flush();
    const poll = () => {
      if (cancelled) {
        if (fence) gl2.deleteSync(fence);
        return;
      }
      if (!fence) {
        timeoutId = window.setTimeout(() => !cancelled && tick(), 80);
        return;
      }
      const status = gl2.getSyncParameter(fence, gl2.SYNC_STATUS);
      if (status === gl2.SIGNALED || status === gl2.ALREADY_SIGNALED) {
        gl2.deleteSync(fence);
        timeoutId = window.setTimeout(() => !cancelled && tick(), 80);
      } else {
        timeoutId = window.setTimeout(poll, 16);
      }
    };
    timeoutId = window.setTimeout(poll, 16);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (fence) gl2.deleteSync(fence);
    };
  }

  timeoutId = window.setTimeout(() => {
    if (!cancelled) tick();
  }, 90);
  return () => {
    cancelled = true;
    window.clearTimeout(timeoutId);
  };
}

/** Simple deterministic hash for procedural surface textures */
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates paired procedural CanvasTextures (albedo SRGB + bump linear) for natural
 * deeply grooved five-faced (Panchmukhi) Rudraksha beads.
 */
export function createRudrakshaTextures(anisotropy: number = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const poleFade = Math.sin(v * Math.PI);
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // 5 deep vertical mukhi ridges + irregular organic bark bumps
      const mukhi = Math.pow(Math.abs(Math.sin(u * Math.PI * 5)), 0.55);
      const ridge =
        Math.sin(u * Math.PI * 22 + Math.sin(v * Math.PI * 10) * 1.4) * 0.25 +
        Math.cos(v * Math.PI * 28 + Math.sin(u * Math.PI * 14) * 1.2) * 0.2;
      const grain = (hash2(x * 0.45, y * 0.45) - 0.5) * 0.25;
      const h = Math.max(0, Math.min(1, (0.35 + mukhi * 0.45 + ridge + grain) * (0.55 + poleFade * 0.45)));

      const i = (y * size + x) * 4;
      // Warm deep reddish-brown Rudraksha hues (#2b1408 crevices to #8b4c26 ridges)
      aImg.data[i] = Math.round(44 + h * 104);
      aImg.data[i + 1] = Math.round(20 + h * 58);
      aImg.data[i + 2] = Math.round(9 + h * 30);
      aImg.data[i + 3] = 255;

      const bVal = Math.round(h * 255);
      bImg.data[i] = bVal;
      bImg.data[i + 1] = bVal;
      bImg.data[i + 2] = bVal;
      bImg.data[i + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = anisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates paired hammered copper textures for the Abhishek Kalash/Lota.
 */
export function createHammeredCopperTextures(anisotropy: number = 4): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  const rCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = rCanvas.width = bCanvas.width = size;
  aCanvas.height = rCanvas.height = bCanvas.height = size;

  const aCtx = aCanvas.getContext('2d')!;
  const rCtx = rCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  aCtx.fillStyle = '#b96e3d';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5a5a5a';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Hammered dimples
  for (let i = 0; i < 160; i++) {
    const cx = hash2(i, 1.3) * size;
    const cy = hash2(i, 7.9) * size;
    const rad = 10 + hash2(i, 4.1) * 14;

    const aGrad = aCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    aGrad.addColorStop(0, 'rgba(232,162,108,0.22)');
    aGrad.addColorStop(0.8, 'rgba(130,68,32,0.16)');
    aGrad.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = aGrad;
    aCtx.beginPath();
    aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    aCtx.fill();

    const bGrad = bCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    bGrad.addColorStop(0, 'rgba(95,95,95,0.6)');
    bGrad.addColorStop(0.85, 'rgba(175,175,175,0.5)');
    bGrad.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    bCtx.fill();

    const rGrad = rCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    rGrad.addColorStop(0, 'rgba(65,65,65,0.4)');
    rGrad.addColorStop(1, 'rgba(110,110,110,0)');
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.anisotropy = anisotropy;
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = anisotropy;

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates dark basalt granite texture for Shivling & Jalhari with optional sacred Tripundra + Chandan tilak.
 */
export function createGraniteTextures(
  anisotropy: number = 4,
  withTripundra: boolean = false
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;
  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n1 = hash2(Math.floor(x / 3), Math.floor(y / 3));
      const n2 = hash2(x * 0.7, y * 0.7);
      const grain = n1 * 0.65 + n2 * 0.35;
      const base = 24 + grain * 26;
      const i = (y * size + x) * 4;
      aImg.data[i] = Math.round(base);
      aImg.data[i + 1] = Math.round(base * 0.98);
      aImg.data[i + 2] = Math.round(base * 1.04);
      aImg.data[i + 3] = 255;

      const b = Math.round(grain * 255);
      bImg.data[i] = b;
      bImg.data[i + 1] = b;
      bImg.data[i + 2] = b;
      bImg.data[i + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  if (withTripundra) {
    // Draw authentic white vibhuti Tripundra lines + kumkum dot centered on the front face
    const cx = size * 0.5;
    const cy = size * 0.42;
    aCtx.strokeStyle = 'rgba(245, 240, 228, 0.92)';
    aCtx.lineCap = 'round';
    [-20, 0, 20].forEach((offset, idx) => {
      aCtx.lineWidth = idx === 1 ? 8 : 7;
      aCtx.beginPath();
      aCtx.moveTo(cx - 58, cy + offset + 3);
      aCtx.quadraticCurveTo(cx, cy + offset - 4, cx + 58, cy + offset + 3);
      aCtx.stroke();
    });
    // Vermilion bindu (tilak dot)
    aCtx.fillStyle = '#cc291f';
    aCtx.beginPath();
    aCtx.arc(cx, cy, 8, 0, Math.PI * 2);
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = anisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates warm carved temple sandstone texture for sanctum walls, pillars, and floor.
 */
export function createSandstoneTexture(anisotropy: number = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 256;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;
  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const band = Math.sin(y * 0.08 + Math.sin(x * 0.04) * 2) * 0.12;
      const g = hash2(x * 0.6, y * 0.6) * 0.25 + band;
      const i = (y * size + x) * 4;
      aImg.data[i] = Math.max(0, Math.min(255, Math.round(126 + g * 68)));
      aImg.data[i + 1] = Math.max(0, Math.min(255, Math.round(92 + g * 50)));
      aImg.data[i + 2] = Math.max(0, Math.min(255, Math.round(62 + g * 35)));
      aImg.data[i + 3] = 255;

      const bv = Math.max(0, Math.min(255, Math.round(128 + g * 180)));
      bImg.data[i] = bv;
      bImg.data[i + 1] = bv;
      bImg.data[i + 2] = bv;
      bImg.data[i + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Subtle carved ashlar stone courses
  aCtx.strokeStyle = 'rgba(42, 26, 14, 0.35)';
  aCtx.lineWidth = 2;
  for (let y = 0; y <= size; y += 64) {
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(size, y);
    aCtx.stroke();
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = anisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates veined fresh green Belpatra leaf texture.
 */
export function createBelpatraTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, '#1e5020');
  grad.addColorStop(0.5, '#2f7a2c');
  grad.addColorStop(1, '#58a83e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Central rib & lateral veins
  ctx.strokeStyle = 'rgba(190, 232, 130, 0.52)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size / 2, size);
  ctx.lineTo(size / 2, 0);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  for (let y = 40; y < size - 20; y += 28) {
    ctx.beginPath();
    ctx.moveTo(size / 2, y);
    ctx.quadraticCurveTo(size * 0.25, y - 10, 8, y - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size / 2, y);
    ctx.quadraticCurveTo(size * 0.75, y - 10, size - 8, y - 26);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial glow texture for diya flame halo / divine aura / contact shadows */
export function createRadialGlowTexture(
  innerColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
