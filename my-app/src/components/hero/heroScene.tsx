"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MultiMaterial } from "@babylonjs/core/Materials/multiMaterial";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import type { Scene } from "@babylonjs/core/scene";
import type { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import styles from "./hero.module.scss";

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = "/assets/Hero%20Items.glb";
const CAMERA_FOV = 0.8;
const CAMERA_Z = -16;

type Floater = {
  name: string;
  x: number;
  y: number;
  size: number;
  tilt: { x?: number; y?: number; z?: number };
  phase: number;
  spin: number;
  faceCamera?: boolean;
};

const FLOATERS: Floater[] = [
  { name: "tiff", x: 0.22, y: 0.3, size: 2, tilt: { x: 180, y: 5, z: -170 }, phase: 0.2, spin: 8 },
  { name: "workday", x: 0.17, y: 0.5, size: 1, tilt: { x: -0.8, y: 20, z: 20 }, phase: 2.1, spin: 0.5},
  { name: "naturecycle", x: 0.23, y: 0.67, size: 1.5, tilt: { x:-40, y: -16, z: 8 }, phase: 1.4, spin: -7 },
  { name: "nectar", x: 0.78, y: 0.3, size: 2, tilt: { z: 10, y: 210 }, phase: 0.8, spin: -9 },
  { name: "bronco", x: 0.8, y: 0.49, size: 2.35, tilt: { y: -30 }, phase: 2.6, spin: 7 },
  { name: "Pineapple", x: 0.78, y: 0.67, size: 1.7, tilt: { y: 14 }, phase: 1.8, spin: 7 },
];

type FloaterState = {
  item: Floater;
  pivot: TransformNode;
  baseScale: number;
};

function degrees(value: number) {
  return (value * Math.PI) / 180;
}

function layoutScale(width: number, height: number) {
  if (width < 720) {
    return Math.min(0.5, Math.max(0.38, width / 860));
  }
  return Math.min(1.15, Math.max(0.72, Math.min(width / 1180, height / 760)));
}

function placement(item: Floater, width: number) {
  if (width >= 720) return item;

  const narrow: Record<string, { x: number; y: number }> = {
    tiff: { x: 0.14, y: 0.2 },
    nectar: { x: 0.86, y: 0.2 },
    workday: { x: 0.1, y: 0.48 },
    bronco: { x: 0.9, y: 0.62 },
    naturecycle: { x: 0.16, y: 0.72 },
    Pineapple: { x: 0.84, y: 0.74 },
  };

  return { ...item, ...narrow[item.name] };
}

function studioFaces(size: number) {
  const faces: Uint8Array[] = [];

  for (let face = 0; face < 6; face += 1) {
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const u = x / (size - 1);
        const v = y / (size - 1);
        const spot = Math.max(0, 1 - Math.hypot(u - 0.48, v - 0.32) * 1.7);
        const shade = Math.min(255, 150 + v * 62 + spot * 78 + (face === 2 ? 18 : 0));
        const index = (y * size + x) * 4;
        data[index] = shade;
        data[index + 1] = shade;
        data[index + 2] = Math.min(255, shade + 6);
        data[index + 3] = 255;
      }
    }
    faces.push(data);
  }

  return faces;
}

export default function HeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };
    const scroll = { progress: 0 };

    let cancelled = false;
    let frame = 0;
    let startedAt = 0;
    let scrollTrigger: ScrollTrigger | null = null;
    let engine: { dispose: () => void; resize: () => void } | null = null;
    let scene: Scene | null = null;
    let floaters: FloaterState[] = [];

    const canvas = document.createElement("canvas");
    canvas.className = styles.sceneCanvas;
    host.appendChild(canvas);

    const onPointerMove = (event: PointerEvent) => {
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => engine?.resize();

    const start = async () => {
      const [
        { Engine },
        { Scene },
        { FreeCamera },
        { Vector3 },
        { Color3, Color4 },
        { HemisphericLight },
        { DirectionalLight },
        { TransformNode },
        { RawCubeTexture },
        { Constants },
        { ImportMeshAsync },
      ] = await Promise.all([
        import("@babylonjs/core/Engines/engine"),
        import("@babylonjs/core/scene"),
        import("@babylonjs/core/Cameras/freeCamera"),
        import("@babylonjs/core/Maths/math.vector"),
        import("@babylonjs/core/Maths/math.color"),
        import("@babylonjs/core/Lights/hemisphericLight"),
        import("@babylonjs/core/Lights/directionalLight"),
        import("@babylonjs/core/Meshes/transformNode"),
        import("@babylonjs/core/Materials/Textures/rawCubeTexture"),
        import("@babylonjs/core/Engines/constants"),
        import("@babylonjs/core/Loading/sceneLoader"),
        import("@babylonjs/loaders/glTF"),
      ]);

      if (cancelled) return;

      const babylonEngine = new Engine(canvas, true, {
        preserveDrawingBuffer: false,
        stencil: true,
        adaptToDeviceRatio: true,
      });
      engine = babylonEngine;

      const babylonScene = new Scene(babylonEngine);
      scene = babylonScene;
      babylonScene.clearColor = new Color4(1, 1, 1, 1);
      babylonScene.imageProcessingConfiguration.toneMappingEnabled = false;
      babylonScene.imageProcessingConfiguration.exposure = 1;
      babylonScene.imageProcessingConfiguration.contrast = 1;

      const camera = new FreeCamera("camera", new Vector3(0, 0, CAMERA_Z), babylonScene);
      camera.setTarget(Vector3.Zero());
      camera.fov = CAMERA_FOV;
      camera.minZ = 0.1;
      camera.maxZ = 80;

      const hemi = new HemisphericLight("hemi", new Vector3(0.2, 1, -0.3), babylonScene);
      hemi.intensity = 0.72;
      hemi.groundColor = new Color3(0.82, 0.82, 0.84);

      const key = new DirectionalLight("key", new Vector3(-0.45, -0.8, 0.55), babylonScene);
      key.intensity = 1.15;
      key.position = new Vector3(4, 8, -6);

      const environment = new RawCubeTexture(
        babylonScene,
        studioFaces(64),
        64,
        Constants.TEXTUREFORMAT_RGBA,
        Constants.TEXTURETYPE_UNSIGNED_BYTE,
        true,
      );
      environment.gammaSpace = false;
      babylonScene.environmentTexture = environment;
      babylonScene.environmentIntensity = 0.2;

      await ImportMeshAsync(MODEL_URL, babylonScene);
      if (cancelled) return;

      for (const [name, roughnessFloor] of [
        ["bronco", 0.22],
        ["nectar", null],
      ] as const) {
        const material = babylonScene.getMeshByName(name)?.material;
        const materials =
          material instanceof MultiMaterial
            ? material.subMaterials
            : [material];
        for (const subMaterial of materials) {
          if (!(subMaterial instanceof PBRMaterial)) continue;
          subMaterial.environmentIntensity = 0;
          if (
            roughnessFloor !== null &&
            (subMaterial.roughness === null ||
              subMaterial.roughness < roughnessFloor)
          ) {
            subMaterial.roughness = roughnessFloor;
          }
        }
      }

      for (const name of ["Plane", "Plane.001", "Empty"]) {
        const extra =
          babylonScene.getTransformNodeByName(name) ??
          babylonScene.getMeshByName(name);
        extra?.setEnabled(false);
      }

      floaters = FLOATERS.flatMap((item) => {
        const node =
          babylonScene.getTransformNodeByName(item.name) ??
          babylonScene.getMeshByName(item.name);
        if (!node) return [];

        node.setParent(null);
        node.computeWorldMatrix(true);
        const bounds = node.getHierarchyBoundingVectors(true);
        const center = bounds.min.add(bounds.max).scale(0.5);
        const extent = bounds.max.subtract(bounds.min);
        const longest = Math.max(extent.x, extent.y, extent.z, 0.0001);

        node.position.subtractInPlace(center);
        const pivot = new TransformNode(`${item.name}-pivot`, babylonScene);
        node.parent = pivot;
        const baseScale = item.size / longest;
        pivot.scaling.setAll(baseScale);

        return [{ item, pivot, baseScale }];
      });

      startedAt = performance.now();

      const section = host.closest("section");
      if (section && !reduced) {
        scrollTrigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
          onUpdate: (self) => {
            scroll.progress = self.progress;
          },
        });
      }

      const renderFrame = (now: number) => {
        if (cancelled || !scene) return;

        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        const distance = Math.abs(CAMERA_Z);
        const viewHeight = 2 * Math.tan(CAMERA_FOV / 2) * distance;
        const viewWidth = viewHeight * (width / Math.max(height, 1));
        const fit = layoutScale(width, height);
        const zoom = reduced ? 0 : scroll.progress;
        const influence = 1 - zoom;
        const t = reduced ? 0 : (now - startedAt) / 1000;

        pointer.x += (pointerTarget.x - pointer.x) * 0.08;
        pointer.y += (pointerTarget.y - pointer.y) * 0.08;

        for (const floater of floaters) {
          const placed = placement(floater.item, width);
          const bob = reduced ? 0 : Math.sin(t * 0.9 + floater.item.phase) * 0.028;
          const sway = reduced
            ? 0
            : Math.sin(t * 0.45 + floater.item.phase) * floater.item.spin;
          const spread = 1 + zoom * 1.15;
          const screenX =
            0.5 +
            (placed.x - 0.5) * spread +
            pointer.x * 0.018 * influence;
          const screenY =
            0.5 +
            (placed.y + bob - 0.5) * spread -
            pointer.y * 0.014 * influence;
          const scale = fit * (1 + zoom * 2.4);

          floater.pivot.position.x = (screenX - 0.5) * viewWidth;
          floater.pivot.position.y = (0.5 - screenY) * viewHeight;
          floater.pivot.position.z = -zoom * 7;
          floater.pivot.scaling.setAll(floater.baseScale * scale);
          floater.pivot.rotation.x =
            (floater.item.faceCamera ? Math.PI / 2 : 0) +
            degrees(floater.item.tilt.x ?? 0) +
            pointer.y * 0.08 * influence;
          floater.pivot.rotation.y =
            degrees((floater.item.tilt.y ?? 0) + sway) +
            pointer.x * 0.1 * influence;
          floater.pivot.rotation.z = degrees(floater.item.tilt.z ?? 0);
        }

        const fade = zoom < 0.7 ? 1 : 1 - (zoom - 0.7) / 0.3;
        host.style.opacity = String(Math.max(0, fade));
        scene.render();
      };

      const animate = (now: number) => {
        renderFrame(now);
        frame = requestAnimationFrame(animate);
      };

      renderFrame(startedAt);
      if (!reduced) frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("resize", onResize);
    void start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      scrollTrigger?.kill();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      scene?.dispose();
      engine?.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className={styles.sceneHost} />;
}
