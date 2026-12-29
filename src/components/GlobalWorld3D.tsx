import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

export function GlobalWorld3D() {
  const reducedMotion = useReducedMotionPreference();
  const { pathname } = useLocation();
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;
    const isHome = pathname === '/';
    const heroThreshold = window.innerHeight * 0.92;
    container.style.opacity = !isHome || window.scrollY > heroThreshold ? '1' : '0';
  }, [pathname, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setHidden(true);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: window.innerWidth >= 1024,
        powerPreference: 'high-performance',
      });
    } catch {
      setHidden(true);
      return;
    }

    const styles = getComputedStyle(document.documentElement);
    const accentCss = styles.getPropertyValue('--color-accent').trim();
    const burnCss = styles.getPropertyValue('--color-burn').trim();
    const titaniumCss = styles.getPropertyValue('--color-carbon-titanium').trim();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0, 12);

    const keyLight = new DirectionalLight(0xfcfdfe, 2.2);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    const cyanRim = new DirectionalLight(burnCss ? new Color(burnCss) : 0x02d2e3, 2.1);
    cyanRim.position.set(-7, -3, 4);
    scene.add(cyanRim);

    const world = new Group();
    scene.add(world);

    const disposables: Array<{ dispose: () => void }> = [];

    // Peripheral architectural glass polyhedron (left gutter depth)
    const polyGeo = new IcosahedronGeometry(1.05, 0);
    const polyMat = new MeshPhysicalMaterial({
      color: titaniumCss ? new Color(titaniumCss) : new Color(0xc7d2e2),
      metalness: 0.35,
      roughness: 0.14,
      clearcoat: 1,
      transparent: true,
      opacity: 0.55,
    });
    const polyMesh = new Mesh(polyGeo, polyMat);
    polyMesh.position.set(-4.8, 1.8, -2);
    world.add(polyMesh);
    disposables.push(polyGeo, polyMat);

    // Peripheral metallic gimbal torus (right gutter depth)
    const ringGeo = new TorusGeometry(1.35, 0.055, 18, 72);
    const ringMat = new MeshStandardMaterial({
      color: accentCss ? new Color(accentCss) : new Color(0x0b6e82),
      metalness: 0.78,
      roughness: 0.2,
      transparent: true,
      opacity: 0.42,
    });
    const ringMesh = new Mesh(ringGeo, ringMat);
    ringMesh.position.set(4.9, -1.2, -2.5);
    ringMesh.rotation.set(0.65, -0.45, 0.2);
    world.add(ringMesh);
    disposables.push(ringGeo, ringMat);

    // Subtle floating octahedron accent (right-top mid depth)
    const octaGeo = new OctahedronGeometry(0.62, 0);
    const octaMat = new MeshPhysicalMaterial({
      color: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      metalness: 0.4,
      roughness: 0.12,
      transparent: true,
      opacity: 0.46,
    });
    const octaMesh = new Mesh(octaGeo, octaMat);
    octaMesh.position.set(4.2, 2.7, -3.5);
    world.add(octaMesh);
    disposables.push(octaGeo, octaMat);

    // Subtle floating chamfer prism (left-bottom depth)
    const prismGeo = new IcosahedronGeometry(0.74, 1);
    const prismMat = new MeshStandardMaterial({
      color: new Color(0x8a93a3),
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const prismMesh = new Mesh(prismGeo, prismMat);
    prismMesh.position.set(-4.4, -2.6, -3);
    world.add(prismMesh);
    disposables.push(prismGeo, prismMat);

    // Wide spatial micro-dust field across viewport margins
    const count = 72;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      pts[i * 3] = side * (2.6 + ((i * 37) % 100) * 0.045);
      pts[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 9.5;
      pts[i * 3 + 2] = -((i % 5) * 1.1 + 1.2);
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute('position', new BufferAttribute(pts, 3));
    const dustMat = new PointsMaterial({
      color: accentCss ? new Color(accentCss) : 0x0b6e82,
      size: 0.055,
      transparent: true,
      opacity: 0.34,
    });
    const dust = new Points(dustGeo, dustMat);
    world.add(dust);
    disposables.push(dustGeo, dustMat);

    const syncSize = () => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      polyMesh.visible = w >= 768;
      ringMesh.visible = w >= 768;
      octaMesh.visible = w >= 1024;
      prismMesh.visible = w >= 1024;
    };
    syncSize();
    window.addEventListener('resize', syncSize, { passive: true });

    const pointer = { x: 0, y: 0 };
    const smooth = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollSmooth = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const syncVisibility = () => {
      const isHome = pathnameRef.current === '/';
      const heroThreshold = window.innerHeight * 0.92;
      const shouldShow = !isHome || window.scrollY > heroThreshold;
      container.style.opacity = shouldShow ? '1' : '0';

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollTarget = window.scrollY / maxScroll;
    };
    syncVisibility();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', syncVisibility, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || container.style.opacity === '0') return;

      const t = (now - start) / 1000;
      smooth.x += (pointer.x - smooth.x) * 0.05;
      smooth.y += (pointer.y - smooth.y) * 0.05;
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.08;

      const depthSpin = scrollSmooth * Math.PI * 2.4;

      world.position.x = smooth.x * 0.35;
      world.position.y = -smooth.y * 0.28;
      world.rotation.y = smooth.x * 0.08;

      polyMesh.rotation.y = t * 0.22 + depthSpin;
      polyMesh.rotation.x = t * 0.14 + smooth.y * 0.35;

      ringMesh.rotation.z = t * 0.28 - depthSpin * 0.85;
      ringMesh.rotation.y = -0.45 + smooth.x * 0.4;

      octaMesh.rotation.y = -t * 0.32 + depthSpin * 1.1;
      octaMesh.rotation.z = t * 0.18;

      prismMesh.rotation.x = t * 0.19 - depthSpin * 0.7;
      prismMesh.rotation.y = t * 0.24;

      dust.rotation.y = depthSpin * 0.2 + t * 0.04;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', syncVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (hidden || reducedMotion) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] transition-opacity duration-500"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
