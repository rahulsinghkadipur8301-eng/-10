import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MALA_SIZE } from '../utils/japLogic';
import {
  checkWebGLSupport,
  createRudrakshaTextures,
  createStudioEnvironment,
  detectSoftwareGl,
  afterDraw,
  type QualityTier,
} from '../three/webglUtils';

interface RudrakshaMala3DProps {
  /** Number of completed beads in the current unfinished mala (0..107) */
  remainingJap: number;
  /** Incrementing trigger whenever user taps so the mala rotates/pulses */
  tapPulseKey: number;
  /** Accent tint for lit beads matching active mantra theme */
  accent: 'gold' | 'rose' | 'amber';
  /** Quality preference */
  quality?: QualityTier;
  /** Callback when user taps the mala area directly */
  onTap?: () => void;
  /** Optional center content overlaid cleanly (no backdrop-blur over WebGL) */
  children?: React.ReactNode;
}

const ACCENT_HEX: Record<'gold' | 'rose' | 'amber', { lit: number; rim: number; tassel: number }> = {
  gold: { lit: 0xf4c553, rim: 0xffe49c, tassel: 0xb81c22 },
  rose: { lit: 0xf28cb1, rim: 0xffd2e4, tassel: 0xa41c4e },
  amber: { lit: 0xf5a638, rim: 0xffe0a3, tassel: 0xb33012 },
};

// Pre-allocated math helpers at module scope
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _unlitColor = new THREE.Color(0xffffff);
const _litColor = new THREE.Color();
const _activeColor = new THREE.Color();

export const RudrakshaMala3D: React.FC<RudrakshaMala3DProps> = ({
  remainingJap,
  tapPulseKey,
  accent,
  quality = 'standard',
  onTap,
  children,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback2D, setFallback2D] = useState<boolean>(() => quality === '2d' || !checkWebGLSupport());

  const stateRef = useRef({
    remainingJap,
    accent,
    targetAngle: 0,
    currentAngle: 0,
    pulse: 0,
  });

  useEffect(() => {
    stateRef.current.remainingJap = remainingJap;
    stateRef.current.accent = accent;
  }, [remainingJap, accent]);

  useEffect(() => {
    if (tapPulseKey > 0) {
      stateRef.current.targetAngle += (Math.PI * 2) / MALA_SIZE;
      stateRef.current.pulse = 1;
    }
  }, [tapPulseKey]);

  useEffect(() => {
    setFallback2D(quality === '2d' || !checkWebGLSupport());
  }, [quality]);

  useEffect(() => {
    if (fallback2D) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: quality === 'high',
        powerPreference: 'default',
      });
    } catch {
      setFallback2D(true);
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareGl(gl);
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      isSoftwareGl ? 1 : quality === 'high' ? 2 : quality === 'standard' ? 1.5 : 1
    );
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const w = Math.max(240, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setFallback2D(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    const env = createStudioEnvironment(renderer);
    scene.environment = env.texture;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, -0.15, 10.6);

    // Warm temple lighting
    const hemi = new THREE.HemisphereLight(0xffe8c2, 0x2d1a0d, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.1);
    keyLight.position.set(3.5, 5.2, 6.0);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xf6b954, 1.0);
    rimLight.position.set(-4.5, -2.5, 3.0);
    scene.add(rimLight);

    // Build grooved 108-bead Rudraksha Mala ring
    const ringGroup = new THREE.Group();
    ringGroup.position.y = 0.24;
    scene.add(ringGroup);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 4);
    const rudraTex = createRudrakshaTextures(maxAniso);

    // Sacred crimson/gold braided thread torus
    const ringRadius = 2.42;
    const threadGeo = new THREE.TorusGeometry(ringRadius, 0.032, 8, 96);
    const threadMat = new THREE.MeshStandardMaterial({
      color: 0x7d161b,
      roughness: 0.78,
      metalness: 0.08,
    });
    const threadMesh = new THREE.Mesh(threadGeo, threadMat);
    ringGroup.add(threadMesh);

    // 108 grooved Rudraksha beads via InstancedMesh
    const beadSegs = quality === 'low' || isSoftwareGl ? 10 : 14;
    const beadGeo = new THREE.SphereGeometry(0.118, beadSegs, beadSegs);
    const beadMat = new THREE.MeshStandardMaterial({
      map: rudraTex.map,
      bumpMap: rudraTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.78,
      metalness: 0.04,
      color: 0xffffff,
    });
    const beadInst = new THREE.InstancedMesh(beadGeo, beadMat, MALA_SIZE);
    beadInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const beadPositions: THREE.Vector3[] = [];
    for (let i = 0; i < MALA_SIZE; i++) {
      // Arrange clockwise starting just after bottom Meru bead
      const t = (i + 1) / (MALA_SIZE + 1);
      const angle = -Math.PI / 2 + t * Math.PI * 2;
      const x = Math.cos(angle) * ringRadius;
      const y = Math.sin(angle) * ringRadius;
      const z = Math.sin(angle * 4) * 0.025;
      beadPositions.push(new THREE.Vector3(x, y, z));

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(i * 0.65, i * 1.13, angle);
      const s = i % 27 === 0 ? 1.09 : 0.96 + (i % 3) * 0.03;
      _dummy.scale.set(s, s * 0.94, s);
      _dummy.updateMatrix();
      beadInst.setMatrixAt(i, _dummy.matrix);
      beadInst.setColorAt(i, _unlitColor);
    }
    beadInst.instanceMatrix.needsUpdate = true;
    if (beadInst.instanceColor) beadInst.instanceColor.needsUpdate = true;
    beadInst.computeBoundingSphere();
    ringGroup.add(beadInst);

    // Distinct larger Guru / Meru bead at bottom (6 o'clock)
    const meruGroup = new THREE.Group();
    meruGroup.position.set(0, -ringRadius + 0.12, 0.08);
    scene.add(meruGroup);

    const meruGeo = new THREE.SphereGeometry(0.21, 18, 16);
    const meruMat = new THREE.MeshStandardMaterial({
      map: rudraTex.map,
      bumpMap: rudraTex.bumpMap,
      bumpScale: 0.055,
      color: 0xdca14c,
      roughness: 0.42,
      metalness: 0.45,
    });
    const meruMesh = new THREE.Mesh(meruGeo, meruMat);
    meruMesh.scale.set(1, 0.9, 1);
    meruGroup.add(meruMesh);

    // Decorative gold cap on Meru bead
    const capGeo = new THREE.ConeGeometry(0.14, 0.16, 14);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6b95e,
      roughness: 0.28,
      metalness: 0.88,
    });
    const capMesh = new THREE.Mesh(capGeo, goldMat);
    capMesh.position.y = -0.18;
    capMesh.rotation.x = Math.PI;
    meruGroup.add(capMesh);

    // Sacred crimson-gold tassel below Meru bead
    const tasselGeo = new THREE.ConeGeometry(0.13, 0.56, 14);
    const tasselMat = new THREE.MeshStandardMaterial({
      color: ACCENT_HEX[accent].tassel,
      roughness: 0.85,
      metalness: 0.05,
    });
    const tasselMesh = new THREE.Mesh(tasselGeo, tasselMat);
    tasselMesh.position.y = -0.46;
    meruGroup.add(tasselMesh);

    const tasselRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 20), goldMat);
    tasselRing.position.y = -0.26;
    tasselRing.rotation.x = Math.PI / 2;
    meruGroup.add(tasselRing);

    // Subtle glowing marker at the active bead slot (top/bottom position)
    const activeGlowGeo = new THREE.RingGeometry(0.14, 0.21, 24);
    const activeGlowMat = new THREE.MeshBasicMaterial({
      color: ACCENT_HEX[accent].rim,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    const activeGlow = new THREE.Mesh(activeGlowGeo, activeGlowMat);
    activeGlow.position.z = 0.2;
    ringGroup.add(activeGlow);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const nw = Math.max(240, container.clientWidth);
      const nh = Math.max(240, container.clientHeight);
      renderer.setSize(nw, nh, false);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(container);

    let cancelNext: (() => void) | null = null;
    let lastMs = performance.now();
    const startMs = lastMs;

    const updateVisuals = () => {
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      const st = stateRef.current;
      const pal = ACCENT_HEX[st.accent];

      // Smooth subtle ring tilt + gentle floating motion
      st.currentAngle += (st.targetAngle - st.currentAngle) * Math.min(1, dt * 10);
      st.pulse = Math.max(0, st.pulse - dt * 4.2);

      const scalePulse = 1 + st.pulse * 0.035;
      ringGroup.scale.setScalar(scalePulse);
      ringGroup.rotation.z = st.currentAngle * 0.14;
      ringGroup.rotation.x = Math.sin(elapsed * 0.55) * 0.06;
      ringGroup.rotation.y = Math.cos(elapsed * 0.4) * 0.06;

      tasselMat.color.setHex(pal.tassel);
      activeGlowMat.color.setHex(pal.rim);

      _litColor.setHex(pal.lit);
      _activeColor.setHex(pal.rim);

      const activeIdx = Math.min(MALA_SIZE - 1, Math.max(0, st.remainingJap - 1));
      for (let i = 0; i < MALA_SIZE; i++) {
        const isLit = i < st.remainingJap;
        const isCurrent = i === activeIdx && st.remainingJap > 0;
        if (isCurrent) {
          beadInst.setColorAt(i, _activeColor);
          const pos = beadPositions[i];
          activeGlow.position.set(pos.x, pos.y, 0.16);
          activeGlow.visible = true;
        } else if (isLit) {
          _color.copy(_litColor).lerp(_unlitColor, 0.15);
          beadInst.setColorAt(i, _color);
        } else {
          beadInst.setColorAt(i, _unlitColor);
        }
      }
      if (st.remainingJap === 0) {
        activeGlow.visible = false;
      }
      if (beadInst.instanceColor) beadInst.instanceColor.needsUpdate = true;

      // Gentle swing on tassel
      meruGroup.rotation.z = Math.sin(elapsed * 1.3) * 0.04 + st.pulse * 0.09;

      renderer.render(scene, camera);

      if (!disposed) {
        cancelNext = afterDraw(gl, isSoftwareGl, updateVisuals);
      }
    };

    updateVisuals();

    return () => {
      disposed = true;
      cancelNext?.();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      env.dispose();
      rudraTex.dispose();
      threadGeo.dispose();
      threadMat.dispose();
      beadGeo.dispose();
      beadMat.dispose();
      meruGeo.dispose();
      meruMat.dispose();
      capGeo.dispose();
      goldMat.dispose();
      tasselGeo.dispose();
      tasselMat.dispose();
      activeGlowGeo.dispose();
      activeGlowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [fallback2D, quality]);

  // Accessible & graceful 2D fallback (always keeps exact 108 + Meru count visually honest)
  if (fallback2D) {
    const litClass =
      accent === 'rose'
        ? 'rudraksha-bead-rose'
        : accent === 'amber'
          ? 'rudraksha-bead-amber'
          : 'rudraksha-bead-lit';
    return (
      <div
        className="relative flex aspect-square w-full max-w-[360px] items-center justify-center select-none"
        onClick={onTap}
        role="presentation"
      >
        <div className="relative h-full w-full">
          {Array.from({ length: MALA_SIZE }).map((_, i) => {
            const t = (i + 1) / (MALA_SIZE + 1);
            const angle = -Math.PI / 2 + t * Math.PI * 2;
            const r = 45;
            const cx = 50 + Math.cos(angle) * r;
            const cy = 50 + Math.sin(angle) * r;
            const lit = i < remainingJap;
            return (
              <span
                key={i}
                className={`absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform ${
                  lit ? litClass : 'rudraksha-bead'
                }`}
                style={{ left: `${cx}%`, top: `${cy}%` }}
              />
            );
          })}
          {/* Meru bead at bottom */}
          <span
            className="absolute bottom-[1%] left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border border-[#F4D898] bg-[#8d5832] shadow-lg"
            title="मेरु मनका"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative aspect-square w-full max-w-[390px] cursor-pointer select-none"
      onClick={onTap}
      role="presentation"
    >
      <div ref={mountRef} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
};
