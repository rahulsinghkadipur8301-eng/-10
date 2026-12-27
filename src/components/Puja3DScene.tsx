import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  checkWebGLSupport,
  createBelpatraTexture,
  createGraniteTextures,
  createHammeredCopperTextures,
  createRadialGlowTexture,
  createSandstoneTexture,
  createStudioEnvironment,
  detectSoftwareGl,
  type QualityTier,
} from '../three/webglUtils';

export type OfferingType = 'jal' | 'belpatra' | 'marigold' | 'hibiscus' | 'jasmine' | 'bell';

export interface PujaSceneHandle {
  offer: (type: OfferingType) => void;
  resetOfferings: () => void;
}

interface Puja3DSceneProps {
  quality: QualityTier;
  onOfferingComplete?: (type: OfferingType) => void;
  onCountsChange?: (counts: {
    jal: number;
    belpatra: number;
    flowers: number;
    bells: number;
  }) => void;
}

const MAX_OFFERED_ITEMS = 28;
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const _intersect = new THREE.Vector3();

/** Helper: build a delicate trifoliate Belpatra leaf cluster */
function createBelpatraMesh(tex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.08, 0.14, 0.24, 0, 0.36);
  shape.bezierCurveTo(-0.14, 0.24, -0.11, 0.08, 0, 0);

  const leafGeo = new THREE.ShapeGeometry(shape, 10);
  const leafMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.45,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Central large leaflet
  const center = new THREE.Mesh(leafGeo, leafMat);
  center.position.set(0, 0, 0);
  center.rotation.x = -Math.PI / 2 + 0.16;
  center.scale.set(1, 1.12, 1);
  g.add(center);

  // Left leaflet
  const left = new THREE.Mesh(leafGeo, leafMat);
  left.position.set(-0.04, -0.01, 0.02);
  left.rotation.set(-Math.PI / 2 + 0.22, 0.1, 1.08);
  left.scale.set(0.84, 0.88, 1);
  g.add(left);

  // Right leaflet
  const right = new THREE.Mesh(leafGeo, leafMat);
  right.position.set(0.04, -0.01, 0.02);
  right.rotation.set(-Math.PI / 2 + 0.22, -0.1, -1.08);
  right.scale.set(0.84, 0.88, 1);
  g.add(right);

  // Stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.012, 0.2, 6),
    new THREE.MeshStandardMaterial({ color: 0x3b6e28, roughness: 0.65 })
  );
  stem.rotation.x = Math.PI / 2;
  stem.position.set(0, -0.005, 0.12);
  g.add(stem);

  return g;
}

/** Helper: build a realistic marigold / hibiscus / jasmine flower */
function createFlowerMesh(kind: 'marigold' | 'hibiscus' | 'jasmine'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'marigold') {
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0xf27d16,
      roughness: 0.62,
      side: THREE.DoubleSide,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xf7a71b,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const pGeo = new THREE.SphereGeometry(0.068, 8, 6);
    pGeo.scale(1, 0.45, 0.72);
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 10 : 7;
      const rad = ring === 0 ? 0.11 : 0.06;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + ring * 0.25;
        const p = new THREE.Mesh(pGeo, ring === 0 ? outerMat : innerMat);
        p.position.set(Math.cos(ang) * rad, ring * 0.032, Math.sin(ang) * rad);
        p.rotation.y = -ang;
        g.add(p);
      }
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xd9580d, roughness: 0.7 })
    );
    core.position.y = 0.045;
    g.add(core);
  } else if (kind === 'hibiscus') {
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xc91e3a,
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.08, 0.06, 0.11, 0.2, 0, 0.24);
    shape.bezierCurveTo(-0.11, 0.2, -0.08, 0.06, 0, 0);
    const pGeo = new THREE.ShapeGeometry(shape, 8);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(pGeo, petalMat);
      p.rotation.set(-Math.PI / 2 + 0.35, 0, ang);
      g.add(p);
    }
    const stamen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.018, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0xf4c542, roughness: 0.4 })
    );
    stamen.position.y = 0.07;
    g.add(stamen);
  } else {
    // Jasmine
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xfff8ea,
      roughness: 0.35,
      emissive: 0x221a10,
      emissiveIntensity: 0.18,
      side: THREE.DoubleSide,
    });
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.045, 0.09, 0, 0.16);
    shape.quadraticCurveTo(-0.045, 0.09, 0, 0);
    const pGeo = new THREE.ShapeGeometry(shape, 6);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(pGeo, petalMat);
      p.rotation.set(-Math.PI / 2 + 0.18, 0, ang);
      g.add(p);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xf3d474, roughness: 0.5 })
    );
    center.position.y = 0.015;
    g.add(center);
  }
  return g;
}

/** Recursively dispose geometries and materials in a Three.js group */
function disposeObject(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export const Puja3DScene = React.forwardRef<PujaSceneHandle, Puja3DSceneProps>(
  ({ quality, onOfferingComplete, onCountsChange }, ref) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [fallback2D, setFallback2D] = useState<boolean>(
      () => quality === '2d' || !checkWebGLSupport()
    );
    const [dragHint, setDragHint] = useState<string | null>(null);

    const apiRef = useRef<{
      triggerOffer: (t: OfferingType) => void;
      clearOffers: () => void;
    } | null>(null);

    const countsRef = useRef({ jal: 0, belpatra: 0, flowers: 0, bells: 0 });
    const callbacksRef = useRef({ onOfferingComplete, onCountsChange });
    callbacksRef.current = { onOfferingComplete, onCountsChange };

    useEffect(() => {
      setFallback2D(quality === '2d' || !checkWebGLSupport());
    }, [quality]);

    useImperativeHandle(ref, () => ({
      offer: (type) => {
        if (fallback2D) {
          if (type === 'jal') countsRef.current.jal += 1;
          else if (type === 'belpatra') countsRef.current.belpatra += 1;
          else if (type === 'bell') countsRef.current.bells += 1;
          else countsRef.current.flowers += 1;
          callbacksRef.current.onCountsChange?.({ ...countsRef.current });
          callbacksRef.current.onOfferingComplete?.(type);
          return;
        }
        apiRef.current?.triggerOffer(type);
      },
      resetOfferings: () => {
        countsRef.current = { jal: 0, belpatra: 0, flowers: 0, bells: 0 };
        callbacksRef.current.onCountsChange?.({ ...countsRef.current });
        apiRef.current?.clearOffers();
      },
    }));

    useEffect(() => {
      if (fallback2D) return;
      const container = mountRef.current;
      if (!container) return;

      let disposed = false;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: quality === 'high',
          alpha: false,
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
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      if (!isSoftwareGl && quality !== 'low') {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        if (!disposed) setFallback2D(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x160e0a);
      scene.fog = new THREE.FogExp2(0x160e0a, 0.068);

      const env = createStudioEnvironment(renderer);
      scene.environment = env.texture;

      const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 45);
      camera.position.set(0, 2.55, 6.25);
      camera.lookAt(0, 0.95, 0);

      // Temple Sanctum Lighting
      const hemi = new THREE.HemisphereLight(0xffdcb0, 0x26160d, 0.72);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffe0aa, 2.4);
      keyLight.position.set(3.2, 6.0, 3.8);
      if (renderer.shadowMap.enabled) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 16;
        const d = 4.5;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      // Warm rim spotlight separating dark granite Shivling from carved background
      const rimLight = new THREE.SpotLight(0xf6b95c, 4.5, 16, Math.PI / 5, 0.55);
      rimLight.position.set(-2.6, 4.6, -2.5);
      rimLight.target.position.set(0, 1.0, 0);
      scene.add(rimLight);
      scene.add(rimLight.target);

      // Flickering Diya Point Light
      const diyaLight = new THREE.PointLight(0xff9a2e, 2.1, 6.5, 1.6);
      diyaLight.position.set(-1.55, 0.72, 1.35);
      scene.add(diyaLight);

      // Procedural Textures
      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 4);
      const granitePlain = createGraniteTextures(maxAniso, false);
      const graniteLingam = createGraniteTextures(maxAniso, true);
      const copperTex = createHammeredCopperTextures(maxAniso);
      const sandstone = createSandstoneTexture(maxAniso);
      const belpatraTex = createBelpatraTexture();
      const glowTex = createRadialGlowTexture(
        'rgba(255, 224, 130, 0.85)',
        'rgba(255, 140, 20, 0)'
      );
      const shaftTex = createRadialGlowTexture(
        'rgba(255, 222, 160, 0.14)',
        'rgba(255, 200, 110, 0)'
      );

      // Sanctum Floor
      sandstone.map.repeat.set(4, 4);
      sandstone.bumpMap.repeat.set(4, 4);
      const floorGeo = new THREE.CircleGeometry(9, 40);
      const floorMat = new THREE.MeshStandardMaterial({
        map: sandstone.map,
        bumpMap: sandstone.bumpMap,
        bumpScale: 0.04,
        roughness: 0.88,
        color: 0x6f523a,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      // Curved temple back wall (full closed dark sandstone enclosure) + carved stone pillars
      const wallMat = new THREE.MeshStandardMaterial({
        map: sandstone.map,
        bumpMap: sandstone.bumpMap,
        bumpScale: 0.06,
        roughness: 0.88,
        color: 0x5c402b,
      });
      const backWall = new THREE.Mesh(
        new THREE.CylinderGeometry(6.2, 6.2, 7.2, 32, 1, true),
        wallMat
      );
      backWall.material.side = THREE.BackSide;
      backWall.position.set(0, 3.55, -0.4);
      scene.add(backWall);

      const pillarPositions = [-2.85, 2.85];
      pillarPositions.forEach((px) => {
        const pGroup = new THREE.Group();
        pGroup.position.set(px, 0, -2.0);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.42, 0.92), wallMat);
        base.position.y = 0.21;
        base.receiveShadow = true;
        pGroup.add(base);
        const baseLip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), wallMat);
        baseLip.position.y = 0.49;
        pGroup.add(baseLip);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 4.6, 16), wallMat);
        shaft.position.y = 2.85;
        pGroup.add(shaft);
        const band = new THREE.Mesh(
          new THREE.TorusGeometry(0.35, 0.055, 10, 20),
          new THREE.MeshStandardMaterial({ color: 0x9b7146, roughness: 0.72 })
        );
        band.rotation.x = Math.PI / 2;
        band.position.y = 3.55;
        pGroup.add(band);
        scene.add(pGroup);
      });

      // Soft warm divine light shaft behind Shivling
      const shaftPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 5.2),
        new THREE.MeshBasicMaterial({
          map: shaftTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      shaftPlane.position.set(0, 2.65, -1.6);
      scene.add(shaftPlane);

      // Stepped Stone Altar Plinth
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.72, 1.88, 0.22, 32),
        wallMat
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      scene.add(plinth);

      // Composite 3D Shivling + Jalhari (Yoni base)
      const shivlingGroup = new THREE.Group();
      shivlingGroup.position.set(0, 0.22, 0);
      scene.add(shivlingGroup);

      const jalhariMat = new THREE.MeshStandardMaterial({
        map: granitePlain.map,
        bumpMap: granitePlain.bumpMap,
        bumpScale: 0.025,
        roughness: 0.42,
        metalness: 0.18,
      });

      // Molded Jalhari pedestal via LatheGeometry
      const jalhariPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(1.06, 0),
        new THREE.Vector2(1.12, 0.14),
        new THREE.Vector2(0.86, 0.34),
        new THREE.Vector2(0.76, 0.56),
        new THREE.Vector2(1.16, 0.72),
        new THREE.Vector2(1.22, 0.84),
        new THREE.Vector2(1.12, 0.90),
        new THREE.Vector2(0.01, 0.84),
      ];
      const jalhariGeo = new THREE.LatheGeometry(jalhariPts, 40);
      const jalhariMesh = new THREE.Mesh(jalhariGeo, jalhariMat);
      jalhariMesh.castShadow = true;
      jalhariMesh.receiveShadow = true;
      shivlingGroup.add(jalhariMesh);

      // Jalhari drainage spout extending right (north direction traditionally)
      const spoutGeo = new THREE.BoxGeometry(0.95, 0.14, 0.34);
      const spout = new THREE.Mesh(spoutGeo, jalhariMat);
      spout.position.set(1.28, 0.76, 0);
      spout.castShadow = true;
      shivlingGroup.add(spout);

      // Sacred brass collar ring around Lingam base
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd9a84a,
        roughness: 0.26,
        metalness: 0.9,
      });
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.036, 12, 32), brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.86;
      shivlingGroup.add(collar);

      // Water basin sheen surface sitting inside Jalhari top
      const waterSurfaceMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b6375,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.58,
      });
      const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(1.08, 36), waterSurfaceMat);
      waterSurface.rotation.x = -Math.PI / 2;
      waterSurface.position.y = 0.855;
      shivlingGroup.add(waterSurface);

      // Smooth composite Shivling profile via LatheGeometry (with clearcoat wet sheen!)
      const lingamPts = [
        new THREE.Vector2(0.01, 0.75),
        new THREE.Vector2(0.48, 0.8),
        new THREE.Vector2(0.46, 1.38),
        new THREE.Vector2(0.43, 1.62),
        new THREE.Vector2(0.36, 1.78),
        new THREE.Vector2(0.24, 1.90),
        new THREE.Vector2(0.09, 1.96),
        new THREE.Vector2(0.0, 1.97),
      ];
      const lingamGeo = new THREE.LatheGeometry(lingamPts, 42);
      const lingamMat = new THREE.MeshPhysicalMaterial({
        map: graniteLingam.map,
        bumpMap: graniteLingam.bumpMap,
        bumpScale: 0.018,
        roughness: 0.4,
        metalness: 0.12,
        clearcoat: 0.15,
        clearcoatRoughness: 0.28,
      });
      const lingamMesh = new THREE.Mesh(lingamGeo, lingamMat);
      // Orient Tripundra + vermilion tilak cleanly toward the viewer (+Z)
      lingamMesh.rotation.y = Math.PI / 2;
      lingamMesh.castShadow = true;
      lingamMesh.receiveShadow = true;
      shivlingGroup.add(lingamMesh);

      // Invisible generous raycast target over Shivling for forgiving drag-and-drop
      const shivlingDropZone = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.3, 2.4, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      shivlingDropZone.position.y = 1.3;
      shivlingGroup.add(shivlingDropZone);

      // Expanding water ripple rings on Jalhari
      const ripples: Array<{ mesh: THREE.Mesh; age: number; active: boolean }> = [];
      for (let i = 0; i < 4; i++) {
        const rm = new THREE.Mesh(
          new THREE.RingGeometry(0.48, 0.53, 32),
          new THREE.MeshBasicMaterial({
            color: 0xdff6ff,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
          })
        );
        rm.rotation.x = -Math.PI / 2;
        rm.position.y = 0.865;
        shivlingGroup.add(rm);
        ripples.push({ mesh: rm, age: 0, active: false });
      }

      // Hammered Copper Lota / Kalash resting on carved plinth stand (left side)
      const lotaRestPos = new THREE.Vector3(-1.68, 0.62, 0.18);
      const lotaStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.36, 0.4, 24),
        new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.78 })
      );
      lotaStand.position.set(lotaRestPos.x, 0.2, lotaRestPos.z);
      lotaStand.receiveShadow = true;
      scene.add(lotaStand);
      const standRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.025, 10, 24),
        brassMat
      );
      standRim.rotation.x = Math.PI / 2;
      standRim.position.set(lotaRestPos.x, 0.4, lotaRestPos.z);
      scene.add(standRim);

      const copperMat = new THREE.MeshStandardMaterial({
        map: copperTex.map,
        roughnessMap: copperTex.roughnessMap,
        bumpMap: copperTex.bumpMap,
        bumpScale: 0.02,
        roughness: 0.36,
        metalness: 0.88,
      });

      const lotaGroup = new THREE.Group();
      lotaGroup.position.copy(lotaRestPos);
      const lotaPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.22, 0.0),
        new THREE.Vector2(0.3, 0.14),
        new THREE.Vector2(0.28, 0.32),
        new THREE.Vector2(0.16, 0.44),
        new THREE.Vector2(0.21, 0.54),
        new THREE.Vector2(0.23, 0.56),
        new THREE.Vector2(0.19, 0.56),
      ];
      const lotaBody = new THREE.Mesh(new THREE.LatheGeometry(lotaPts, 28), copperMat);
      lotaBody.position.y = -0.22;
      lotaBody.castShadow = true;
      lotaGroup.add(lotaBody);
      lotaGroup.userData.kind = 'jal';
      scene.add(lotaGroup);

      // Curved Gravity-Aware Water Stream Mesh (hidden when not pouring)
      const streamMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff5ff,
        roughness: 0.05,
        metalness: 0.0,
        transparent: true,
        opacity: 0.72,
      });
      let streamMesh: THREE.Mesh | null = null;

      // Splash Droplets Pool
      const DROP_COUNT = isSoftwareGl ? 18 : 36;
      const dropGeo = new THREE.SphereGeometry(0.032, 6, 6);
      const dropMat = new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        transparent: true,
        opacity: 0.85,
      });
      const droplets: Array<{
        mesh: THREE.Mesh;
        vel: THREE.Vector3;
        life: number;
      }> = [];
      for (let i = 0; i < DROP_COUNT; i++) {
        const m = new THREE.Mesh(dropGeo, dropMat);
        m.visible = false;
        scene.add(m);
        droplets.push({ mesh: m, vel: new THREE.Vector3(), life: 0 });
      }

      // Foreground Brass Diya (animated flickering flame)
      const diyaGroup = new THREE.Group();
      diyaGroup.position.set(-1.55, 0.14, 1.35);
      const diyaBase = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.24, 0),
            new THREE.Vector2(0.28, 0.08),
            new THREE.Vector2(0.21, 0.14),
            new THREE.Vector2(0.0, 0.09),
          ],
          20
        ),
        brassMat
      );
      diyaGroup.add(diyaBase);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.21, 10), flameMat);
      flame.position.set(0.08, 0.22, 0.08);
      diyaGroup.add(flame);
      const flameHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      flameHalo.scale.set(0.75, 0.75, 1);
      flameHalo.position.set(0.08, 0.24, 0.08);
      diyaGroup.add(flameHalo);
      scene.add(diyaGroup);

      // Brass Offering Tray on right side with raised rim holding clickable offerings
      const trayPos = new THREE.Vector3(1.85, 0.06, 1.05);
      const trayMat = new THREE.MeshStandardMaterial({
        color: 0xc9963b,
        roughness: 0.28,
        metalness: 0.88,
      });
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.58, 0.06, 32), trayMat);
      tray.position.copy(trayPos);
      tray.receiveShadow = true;
      scene.add(tray);
      const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.032, 10, 32), trayMat);
      trayRim.rotation.x = Math.PI / 2;
      trayRim.position.set(trayPos.x, 0.1, trayPos.z);
      scene.add(trayRim);

      const previewBel = createBelpatraMesh(belpatraTex);
      previewBel.position.set(trayPos.x - 0.18, 0.14, trayPos.z - 0.08);
      previewBel.scale.setScalar(0.92);
      previewBel.userData.kind = 'belpatra';
      scene.add(previewBel);

      const previewMari = createFlowerMesh('marigold');
      previewMari.position.set(trayPos.x + 0.18, 0.13, trayPos.z - 0.14);
      previewMari.userData.kind = 'marigold';
      scene.add(previewMari);

      const previewHib = createFlowerMesh('hibiscus');
      previewHib.position.set(trayPos.x - 0.04, 0.13, trayPos.z + 0.22);
      previewHib.userData.kind = 'hibiscus';
      scene.add(previewHib);

      const previewJas = createFlowerMesh('jasmine');
      previewJas.position.set(trayPos.x + 0.26, 0.13, trayPos.z + 0.16);
      previewJas.userData.kind = 'jasmine';
      scene.add(previewJas);

      // Hanging Brass Temple Bell upper-right (interactive!)
      const bellPivot = new THREE.Group();
      bellPivot.position.set(1.88, 3.65, -0.35);
      const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 1.15, 6),
        brassMat
      );
      chain.position.y = -0.58;
      bellPivot.add(chain);
      const bellPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.09, -0.02),
        new THREE.Vector2(0.16, -0.22),
        new THREE.Vector2(0.28, -0.44),
        new THREE.Vector2(0.32, -0.48),
        new THREE.Vector2(0.26, -0.48),
      ];
      const bellMesh = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 24), brassMat);
      bellMesh.position.y = -1.1;
      bellMesh.userData.kind = 'bell';
      bellPivot.add(bellMesh);
      scene.add(bellPivot);

      // Drifting Incense / Sanctum Dust Motes
      const dustCount = isSoftwareGl ? 28 : 64;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 6;
        dustPos[i * 3 + 1] = 0.5 + Math.random() * 3.8;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustPoints = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
          color: 0xffdf9e,
          size: 0.045,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        })
      );
      scene.add(dustPoints);

      // Pool of settled offerings on the Shivling crown & Jalhari
      const offeredGroup = new THREE.Group();
      scene.add(offeredGroup);
      const fallingItems: Array<{
        mesh: THREE.Group;
        startY: number;
        targetY: number;
        t: number;
      }> = [];

      // Animation state
      let wetness = 0;
      let pourTimer = 0;
      let bellSwing = 0;
      let bellVel = 0;
      let isDraggingLota = false;
      let isPointerOverLota = false;
      let dropSpawnAccum = 0;
      let rippleIdx = 0;
      let rippleAccum = 0;

      const spawnRipple = () => {
        const r = ripples[rippleIdx % ripples.length];
        rippleIdx++;
        r.active = true;
        r.age = 0;
        r.mesh.scale.setScalar(1);
      };

      const spawnDroplet = (origin: THREE.Vector3) => {
        const slot = droplets.find((d) => d.life <= 0);
        if (!slot) return;
        slot.mesh.visible = true;
        slot.mesh.position.copy(origin);
        slot.vel.set(
          (Math.random() - 0.5) * 1.15,
          0.4 + Math.random() * 0.7,
          (Math.random() - 0.5) * 1.15
        );
        slot.life = 0.7 + Math.random() * 0.45;
      };

      const addOfferingToLingam = (type: 'belpatra' | 'marigold' | 'hibiscus' | 'jasmine') => {
        // Keep pool capped for steady framerate
        while (offeredGroup.children.length >= MAX_OFFERED_ITEMS) {
          const oldest = offeredGroup.children[0];
          offeredGroup.remove(oldest);
          disposeObject(oldest);
        }

        const item =
          type === 'belpatra' ? createBelpatraMesh(belpatraTex) : createFlowerMesh(type);

        // Place first few atop crown, rest gracefully around Jalhari ledge
        const idx = offeredGroup.children.length;
        const onCrown = idx < 4;
        const ang = (idx * 2.399) % (Math.PI * 2);
        const rad = onCrown ? 0.08 + (idx % 2) * 0.12 : 0.62 + Math.random() * 0.34;
        const targetY = onCrown ? 2.18 + idx * 0.025 : 1.09 + Math.random() * 0.04;

        item.position.set(Math.cos(ang) * rad, targetY + 1.5, Math.sin(ang) * rad);
        item.rotation.y = Math.random() * Math.PI * 2;
        offeredGroup.add(item);

        fallingItems.push({
          mesh: item,
          startY: targetY + 1.5,
          targetY,
          t: 0,
        });

        if (type === 'belpatra') countsRef.current.belpatra += 1;
        else countsRef.current.flowers += 1;
        callbacksRef.current.onCountsChange?.({ ...countsRef.current });
        callbacksRef.current.onOfferingComplete?.(type);
      };

      const triggerJalPour = () => {
        pourTimer = 2.8;
        countsRef.current.jal += 1;
        callbacksRef.current.onCountsChange?.({ ...countsRef.current });
        callbacksRef.current.onOfferingComplete?.('jal');
      };

      const triggerBell = () => {
        bellVel = 2.4;
        countsRef.current.bells += 1;
        callbacksRef.current.onCountsChange?.({ ...countsRef.current });
        callbacksRef.current.onOfferingComplete?.('bell');
      };

      apiRef.current = {
        triggerOffer: (type) => {
          if (type === 'jal') triggerJalPour();
          else if (type === 'bell') triggerBell();
          else addOfferingToLingam(type);
        },
        clearOffers: () => {
          while (offeredGroup.children.length > 0) {
            const c = offeredGroup.children[0];
            offeredGroup.remove(c);
            disposeObject(c);
          }
          fallingItems.length = 0;
          wetness = 0;
        },
      };

      // Pointer Events Raycasting (drag copper lota over Shivling, click tray offerings or bell)
      const updatePointerNdc = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
        updatePointerNdc(e);
        _raycaster.setFromCamera(_pointer, camera);

        // Check lota first
        if (_raycaster.intersectObject(lotaGroup, true).length > 0) {
          isDraggingLota = true;
          renderer.domElement.setPointerCapture(e.pointerId);
          setDragHint('शिवलिंग के ऊपर ले जाकर छोड़ें');
          return;
        }
        // Check bell
        if (_raycaster.intersectObject(bellPivot, true).length > 0) {
          triggerBell();
          return;
        }
        // Check offering tray items
        const offerChecks: Array<{ obj: THREE.Object3D; kind: 'belpatra' | 'marigold' | 'hibiscus' | 'jasmine' }> = [
          { obj: previewBel, kind: 'belpatra' },
          { obj: previewMari, kind: 'marigold' },
          { obj: previewHib, kind: 'hibiscus' },
          { obj: previewJas, kind: 'jasmine' },
        ];
        for (const c of offerChecks) {
          if (_raycaster.intersectObject(c.obj, true).length > 0) {
            addOfferingToLingam(c.kind);
            return;
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        updatePointerNdc(e);
        _raycaster.setFromCamera(_pointer, camera);

        if (isDraggingLota) {
          if (_raycaster.ray.intersectPlane(_dragPlane, _intersect)) {
            lotaGroup.position.set(
              Math.max(-2.4, Math.min(2.4, _intersect.x)),
              Math.max(0.85, Math.min(3.5, _intersect.y)),
              0.2
            );
            const overLingam = Math.abs(lotaGroup.position.x) < 1.15 && lotaGroup.position.y > 1.7;
            lotaGroup.rotation.z = overLingam ? -0.95 : -0.15;
            if (overLingam) {
              wetness = Math.min(1, wetness + 0.04);
              pourTimer = Math.max(pourTimer, 0.25);
            }
          }
          return;
        }

        const hits = _raycaster.intersectObjects(
          [lotaGroup, bellPivot, previewBel, previewMari, previewHib, previewJas],
          true
        );
        isPointerOverLota = hits.length > 0;
        renderer.domElement.style.cursor = isPointerOverLota ? 'grab' : 'default';
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!isDraggingLota) return;
        isDraggingLota = false;
        setDragHint(null);
        try {
          renderer.domElement.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        const overLingam = Math.abs(lotaGroup.position.x) < 1.2 && lotaGroup.position.y > 1.5;
        if (overLingam) {
          triggerJalPour();
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('pointercancel', onPointerUp);

      const resizeObserver = new ResizeObserver(() => {
        if (disposed || !container) return;
        const nw = Math.max(300, container.clientWidth);
        const nh = Math.max(320, container.clientHeight);
        renderer.setSize(nw, nh, false);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      });
      resizeObserver.observe(container);

      let lastFrameMs = performance.now();
      let startMs = lastFrameMs;
      let cancelNext: (() => void) | null = null;

      const animate = () => {
        const nowMs = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
        lastFrameMs = nowMs;
        const t = (nowMs - startMs) / 1000;

        // Subtle flame flicker
        const flick = 0.92 + Math.sin(t * 11) * 0.06 + Math.cos(t * 17) * 0.04;
        flame.scale.set(flick, 0.94 + Math.sin(t * 9) * 0.14, flick);
        flameHalo.scale.setScalar(0.72 + flick * 0.12);
        diyaLight.intensity = 1.9 + flick * 0.45;

        // Gentle incense dust drift
        const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < dustCount; i++) {
          let y = posAttr.getY(i) + dt * 0.09;
          if (y > 4.4) y = 0.5;
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;

        // Bell pendulum physics
        const acc = -9.5 * bellSwing - 1.8 * bellVel;
        bellVel += acc * dt;
        bellSwing += bellVel * dt;
        bellPivot.rotation.z = bellSwing;

        // Automated / active Jal Abhishek pouring animation
        const pouring = pourTimer > 0;
        if (pouring) {
          pourTimer = Math.max(0, pourTimer - dt);
          wetness = Math.min(1, wetness + dt * 0.55);

          if (!isDraggingLota) {
            const targetPos = new THREE.Vector3(-0.62, 2.86, 0.12);
            lotaGroup.position.lerp(targetPos, Math.min(1, dt * 6));
            lotaGroup.rotation.z += (-1.28 - lotaGroup.rotation.z) * Math.min(1, dt * 7);
          }

          // Graceful parabolic water arc falling downward into Shivling crown
          const spoutStart = new THREE.Vector3(
            lotaGroup.position.x + 0.34,
            lotaGroup.position.y + 0.04,
            lotaGroup.position.z
          );
          const mid = new THREE.Vector3(
            spoutStart.x + 0.24,
            spoutStart.y - 0.06,
            spoutStart.z * 0.3
          );
          const crownEnd = new THREE.Vector3(
            Math.sin(t * 7) * 0.02,
            2.13,
            Math.cos(t * 6) * 0.02
          );
          const curve = new THREE.QuadraticBezierCurve3(spoutStart, mid, crownEnd);
          if (streamMesh) {
            streamMesh.geometry.dispose();
            streamMesh.geometry = new THREE.TubeGeometry(curve, 16, 0.036 + Math.sin(t * 22) * 0.006, 8, false);
          } else {
            streamMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.036, 8, false), streamMat);
            scene.add(streamMesh);
          }
          streamMesh.visible = true;

          // Spawn splash droplets + water ripples
          dropSpawnAccum += dt;
          if (dropSpawnAccum > (isSoftwareGl ? 0.1 : 0.045)) {
            dropSpawnAccum = 0;
            spawnDroplet(crownEnd);
          }
          rippleAccum += dt;
          if (rippleAccum > 0.55) {
            rippleAccum = 0;
            spawnRipple();
          }
        } else {
          if (streamMesh) streamMesh.visible = false;
          wetness = Math.max(0, wetness - dt * 0.035);
          if (!isDraggingLota) {
            lotaGroup.position.lerp(lotaRestPos, Math.min(1, dt * 3.8));
            lotaGroup.rotation.z += (0 - lotaGroup.rotation.z) * Math.min(1, dt * 4.5);
          }
        }

        // Update wet darkening + glossy sheen on Shivling
        lingamMat.roughness = 0.4 - wetness * 0.28;
        lingamMat.clearcoat = 0.15 + wetness * 0.85;
        lingamMat.clearcoatRoughness = 0.28 - wetness * 0.2;

        // Update splash droplets physics
        for (const d of droplets) {
          if (d.life <= 0) continue;
          d.life -= dt;
          d.vel.y -= 5.8 * dt;
          d.mesh.position.addScaledVector(d.vel, dt);
          if (d.mesh.position.y < 1.08 || d.life <= 0) {
            d.life = 0;
            d.mesh.visible = false;
          }
        }

        // Update ripples
        for (const r of ripples) {
          if (!r.active) continue;
          r.age += dt;
          const p = r.age / 1.4;
          if (p >= 1) {
            r.active = false;
            (r.mesh.material as THREE.MeshBasicMaterial).opacity = 0;
          } else {
            r.mesh.scale.setScalar(1 + p * 1.15);
            (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.55;
          }
        }

        // Settle dropped Belpatra / Flowers smoothly
        for (let i = fallingItems.length - 1; i >= 0; i--) {
          const fi = fallingItems[i];
          fi.t = Math.min(1, fi.t + dt * 1.65);
          const ease = 1 - Math.pow(1 - fi.t, 3);
          fi.mesh.position.y = fi.startY + (fi.targetY - fi.startY) * ease;
          fi.mesh.rotation.z = Math.sin(fi.t * Math.PI * 2) * (1 - fi.t) * 0.35;
          if (fi.t >= 1) {
            fallingItems.splice(i, 1);
          }
        }

        renderer.render(scene, camera);

        if (!disposed) {
          cancelNext = afterDraw(gl, isSoftwareGl, animate);
        }
      };

      animate();

      return () => {
        disposed = true;
        apiRef.current = null;
        cancelNext?.();
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('pointercancel', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        env.dispose();
        granitePlain.dispose();
        graniteLingam.dispose();
        copperTex.dispose();
        sandstone.dispose();
        belpatraTex.dispose();
        glowTex.dispose();
        shaftTex.dispose();
        if (streamMesh) {
          streamMesh.geometry.dispose();
          streamMat.dispose();
        }
        disposeObject(scene);
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, [fallback2D, quality]);

    if (fallback2D) {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#17120F]">
          <img
            src="/images/temple.webp"
            alt="शिवलिंग पूजा दृश्य"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-x-4 bottom-28 rounded-xl border border-[#DAB775]/40 bg-[#1A130F]/92 p-3 text-center text-xs text-[#FFF2DC]">
            2D मोड सक्रिय — नीचे के बटनों से जल अभिषेक, बेलपत्र, पुष्प एवं घंटी अर्पण करें।
          </div>
        </div>
      );
    }

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#160e0a]">
        <div ref={mountRef} className="h-full w-full" />
        {dragHint && (
          <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 rounded-full border border-[#F4D898]/50 bg-[#1A130F]/95 px-4 py-1.5 text-xs font-medium text-[#F4D898]">
            {dragHint}
          </div>
        )}
      </div>
    );
  }
);
