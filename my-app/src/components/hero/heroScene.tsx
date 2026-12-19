"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const MODEL_PATH = "/assets/Hero%20Items.glb";
const HIDDEN_NODES = new Set(["plane", "plane.001", "empty"]);

type ObjectConfig = {
  name: string;
  tilt: [number, number, number];
  size: number;
  spin?: number;
  desktop: [number, number, number];
  mobile: [number, number, number];
};

const OBJECTS: ObjectConfig[] = [
  { name: "tiff", tilt: [0, 0, -10], size: 2, desktop: [-2.55, 1.22, 0], mobile: [-1.55, 1.85, 0] },
  { name: "workday", tilt: [100, -40, 0], size: 1.5, desktop: [-2.85, -0.08, 0.15], mobile: [-1.7, 0.15, 0.1] },
  { name: "naturecycle", tilt: [0, -16, 8], size: 2, desktop: [-2.4, -1.42, 0], mobile: [-1.5, -1.7, 0] },
  { name: "nectar", tilt: [0, 210, 10], size: 2, desktop: [2.5, 1.18, 0], mobile: [1.55, 1.8, 0] },
  { name: "bronco", tilt: [0, -30, 0], size: 2.35, spin: 7, desktop: [2.7, -0.12, 0.1], mobile: [1.7, 0.05, 0.08] },
  { name: "Pineapple", tilt: [0, 14, 0], size: 1.7, desktop: [2.28, -1.48, 0], mobile: [1.48, -1.75, 0] },
];

type Floater = {
  pivot: THREE.Group;
  config: ObjectConfig;
  phase: number;
  base: THREE.Vector3;
};

function degrees(value: number) {
  return THREE.MathUtils.degToRad(value);
}

function matchName(objectName: string, expected: string) {
  return objectName.trim().toLowerCase() === expected.toLowerCase();
}

function disposeMaterial(material: THREE.Material) {
  const record = material as THREE.Material & Record<string, unknown>;
  for (const value of Object.values(record)) {
    if (value instanceof THREE.Texture) value.dispose();
  }
  material.dispose();
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach(disposeMaterial);
    else if (material) disposeMaterial(material);
  });
}

function prepareFloater(source: THREE.Object3D, config: ObjectConfig, narrow: boolean): Floater {
  const pivot = new THREE.Group();
  const holder = new THREE.Group();
  source.updateWorldMatrix(true, true);
  holder.attach(source);

  const box = new THREE.Box3().setFromObject(holder);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  holder.worldToLocal(center);
  source.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
  const target = config.size * (narrow ? 0.72 : 1);
  holder.scale.setScalar(target / maxDim);

  if (config.name.toLowerCase() === "workday") {
    const thinAxis = size.x <= size.y && size.x <= size.z ? "x" : size.y <= size.z ? "y" : "z";
    const depth = size[thinAxis];
    const face = Math.max(size.x, size.y, size.z);
    if (depth > face * 0.28) {
      holder.scale[thinAxis] *= (face * 0.08) / depth;
    }
  }

  holder.rotation.set(degrees(config.tilt[0]), degrees(config.tilt[1]), degrees(config.tilt[2]));
  pivot.add(holder);

  const point = narrow ? config.mobile : config.desktop;
  pivot.position.set(point[0], point[1], point[2]);

  return {
    pivot,
    config,
    phase: Math.random() * Math.PI * 2,
    base: pivot.position.clone(),
  };
}

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 0, 8.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setClearColor(0xffffff, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(2.4, 3.2, 6);
    scene.add(key);

    const world = new THREE.Group();
    scene.add(world);

    const floaters: Floater[] = [];
    const pointer = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };
    let zoom = 0;
    let frame = 0;
    let disposed = false;
    let loadedRoot: THREE.Object3D | null = null;

    const resize = () => {
      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const layoutFloaters = () => {
      const narrow = window.innerWidth < 820;
      floaters.forEach((floater) => {
        const point = narrow ? floater.config.mobile : floater.config.desktop;
        floater.base.set(point[0], point[1], point[2]);
        floater.pivot.position.copy(floater.base);
      });
    };

    resize();
    window.addEventListener("resize", resize);

    const onPointer = (event: PointerEvent) => {
      if (reducedMotion) return;
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    gsap.registerPlugin(ScrollTrigger);
    const hero = mount.closest("section");
    const trigger =
      !reducedMotion && hero
        ? ScrollTrigger.create({
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              zoom = self.progress;
            },
          })
        : null;

    const loader = new GLTFLoader();
    loader.load(
      MODEL_PATH,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }

        loadedRoot = gltf.scene;
        scene.add(gltf.scene);

        gltf.scene.traverse((node) => {
          if (HIDDEN_NODES.has(node.name.trim().toLowerCase())) {
            node.visible = false;
          }
        });

        const narrow = window.innerWidth < 820;
        OBJECTS.forEach((config) => {
          let found: THREE.Object3D | undefined;
          gltf.scene.traverse((node) => {
            if (!found && matchName(node.name, config.name)) found = node;
          });
          if (!found) return;
          const floater = prepareFloater(found, config, narrow);
          world.add(floater.pivot);
          floaters.push(floater);
        });

        renderer.render(scene, camera);
      },
      undefined,
      () => {
        // The GLB is a local asset. The hero type still renders if it is missing.
      },
    );

    const clock = new THREE.Clock();
    const tick = () => {
      if (disposed) return;
      frame = window.requestAnimationFrame(tick);
      const elapsed = clock.getElapsedTime();

      if (!reducedMotion) {
        pointer.x += (pointerTarget.x - pointer.x) * 0.06;
        pointer.y += (pointerTarget.y - pointer.y) * 0.06;
        world.rotation.y = pointer.x * 0.08;
        world.rotation.x = pointer.y * -0.05;
        camera.position.z = 8.4 + zoom * 5.4;
        camera.position.x = pointer.x * 0.18;
        camera.position.y = pointer.y * -0.12;

        floaters.forEach((floater) => {
          const bob = Math.sin(elapsed * 0.9 + floater.phase) * 0.08;
          const sway = Math.sin(elapsed * 0.55 + floater.phase) * 0.05;
          floater.pivot.position.set(
            floater.base.x + pointer.x * 0.12,
            floater.base.y + bob,
            floater.base.z + zoom * -1.8,
          );
          floater.pivot.rotation.z = sway * 0.35;
          if (floater.config.spin) {
            floater.pivot.rotation.y = elapsed * degrees(floater.config.spin);
          }
        });
      }

      renderer.render(scene, camera);
    };
    tick();

    const onResizeLayout = () => {
      layoutFloaters();
    };
    window.addEventListener("resize", onResizeLayout);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", onResizeLayout);
      window.removeEventListener("pointermove", onPointer);
      trigger?.kill();
      if (loadedRoot) disposeObject(loadedRoot);
      floaters.forEach((floater) => disposeObject(floater.pivot));
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
