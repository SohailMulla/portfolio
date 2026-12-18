"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const GOLD = 0xf0b34a;
const GOLD_SOFT = 0xffd58c;
const VIOLET = 0x9b8cff;

function ringGeometry(radius: number, segments = 180) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

/**
 * The hero object: a gold wireframe lattice with orbiting rings and drifting dust.
 * Plain three.js in a client component, so nothing here ships to the server bundle.
 */
export default function HeroScene() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      // No WebGL: the CSS glow behind the canvas carries the hero instead.
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 8.8);

    const group = new THREE.Group();
    group.rotation.z = -0.16;
    scene.add(group);

    const icoGeometry = new THREE.IcosahedronGeometry(2, 1);
    const wireGeometry = new THREE.WireframeGeometry(icoGeometry);
    const wireMaterial = new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.52,
    });
    const wire = new THREE.LineSegments(wireGeometry, wireMaterial);
    group.add(wire);

    const nodeGeometry = icoGeometry.clone();
    const nodeMaterial = new THREE.PointsMaterial({
      color: GOLD_SOFT,
      size: 0.062,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    group.add(nodes);

    const coreGeometry = new THREE.IcosahedronGeometry(1.24, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    const ringAGeometry = ringGeometry(3.05);
    const ringAMaterial = new THREE.LineBasicMaterial({
      color: VIOLET,
      transparent: true,
      opacity: 0.45,
    });
    const ringA = new THREE.LineLoop(ringAGeometry, ringAMaterial);
    ringA.rotation.set(Math.PI * 0.42, 0, 0.32);
    group.add(ringA);

    const ringBGeometry = ringGeometry(3.6);
    const ringBMaterial = new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.24,
    });
    const ringB = new THREE.LineLoop(ringBGeometry, ringBMaterial);
    ringB.rotation.set(Math.PI * 0.56, 0.2, -0.42);
    group.add(ringB);

    const dustCount = window.innerWidth < 700 ? 260 : 620;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const radius = 4 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dustPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      dustPositions[i * 3 + 1] = radius * Math.cos(phi) * 0.75;
      dustPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
      color: GOLD_SOFT,
      size: 0.038,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    const pointer = { x: 0, y: 0 };
    const cameraOffset = { x: 0, y: 0 };
    const clock = new THREE.Clock();
    let raf = 0;
    let running = false;

    const renderOnce = () => renderer.render(scene, camera);

    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      if (!running) renderOnce();
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();

      group.rotation.y = t * 0.14;
      group.rotation.x = Math.sin(t * 0.22) * 0.14;
      ringA.rotation.z = 0.32 + t * 0.1;
      ringB.rotation.z = -0.42 - t * 0.07;
      dust.rotation.y = t * 0.02;

      cameraOffset.x += (pointer.x * 0.45 - cameraOffset.x) * 0.05;
      cameraOffset.y += (-pointer.y * 0.34 - cameraOffset.y) * 0.05;
      camera.position.x = cameraOffset.x;
      camera.position.y = cameraOffset.y;
      camera.lookAt(0, 0, 0);

      renderOnce();
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / (window.innerWidth || 1)) * 2 - 1;
      pointer.y = (event.clientY / (window.innerHeight || 1)) * 2 - 1;
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let inView = true;

    const onMotionChange = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        stop();
        renderOnce();
      } else if (inView) {
        start();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else if (inView && !reduced) start();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible === inView) return;
        inView = visible;
        if (visible && !reduced) start();
        else stop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(host);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    resize();
    if (reduced) renderOnce();
    else start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);

      icoGeometry.dispose();
      wireGeometry.dispose();
      wireMaterial.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringAGeometry.dispose();
      ringAMaterial.dispose();
      ringBGeometry.dispose();
      ringBMaterial.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="hero__scene" aria-hidden="true" />;
}
