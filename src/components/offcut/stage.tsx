"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { KINETIC } from "@/config";
import { scroll, startVelocity } from "@/lib/velocity";

/**
 * The WebGL stage — one fixed canvas behind the whole page.
 *
 * The camera is set up so that one world unit is one CSS pixel. That is
 * what lets WebGL objects sit exactly where DOM elements are:
 *
 *   1. HELIX  a ribbon of running text wound into a spiral, the hero. As you
 *             scroll it turns, swells and passes through the camera.
 *   2. PLANES every <img data-gl-img> on the page is redrawn here on a
 *             plane at the same position. The DOM image stays for
 *             layout, SEO and no-WebGL fallback; the plane bows and
 *             splits its colours with scroll speed.
 *   3. HOVER  one floating plane that follows the cursor over the lineup.
 *   4. RING   a band of text turning in 3D behind the tickets.
 *
 * The text on the knot and ring is drawn to a 2D canvas in the page's
 * own font and used as a repeating texture, so it is always real type.
 */

const DIST = 1000; // camera distance; fov is derived so 1 unit = 1px

// ── text → repeating texture ───────────────────────────────────────────
function textTexture(words: string, family: string, renderer: THREE.WebGLRenderer) {
  const c = document.createElement("canvas");
  c.width = 4096;
  c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.textBaseline = "middle";
  x.font = `900 200px ${family}, "Arial Black", sans-serif`;
  // the widest cut of the variable font, where the browser supports it
  try { (x as unknown as { fontStretch: string }).fontStretch = "extra-expanded"; } catch { /* older browsers */ }
  // squeeze or stretch so the phrase tiles exactly once across the canvas
  const m = x.measureText(words);
  x.setTransform(c.width / Math.max(1, m.width), 0, 0, 1, 0, 0);
  x.fillText(words, 0, c.height / 2 + 10);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

const TYPE_VERT = /* glsl */ `
uniform float uTwist;
varying vec2 vUv;
varying vec3 vN, vView;
void main(){
  vUv = uv;
  vec3 p = position;
  float a = p.y * uTwist, c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const TYPE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRepeat;
uniform float uTime, uSpeed, uOpacity, uInvert;
uniform vec3 uFg, uBg, uBack, uBackFg;
varying vec2 vUv;
varying vec3 vN, vView;
void main(){
  vec2 uv = vUv * uRepeat;
  // seen from behind, run the texture the other way so the words still read
  if (!gl_FrontFacing) uv.x = -uv.x;
  // alternate rows run in opposite directions, like a ticker board
  float row = floor(uv.y);
  float dir = mod(row, 2.0) < 1.0 ? 1.0 : -1.0;
  uv.x += uTime * uSpeed * dir + row * 0.37;
  float a = texture2D(uTex, uv).a;
  // thin rule between rows
  float rule = smoothstep(0.0, 0.03, fract(uv.y)) * smoothstep(1.0, 0.97, fract(uv.y));
  vec3 fg = mix(uFg, uBg, uInvert), bg = mix(uBg, uFg, uInvert);
  vec3 col = mix(bg, fg, a) * mix(0.55, 1.0, rule);
  float facing = clamp(dot(normalize(vN), normalize(vView)), 0.0, 1.0);
  col *= 0.22 + 0.78 * pow(facing, 0.55);
  // the inside of the ribbon has its own pair of colours
  if (!gl_FrontFacing) col = mix(uBack, uBackFg, a) * mix(0.78, 1.0, rule) * (0.62 + 0.38 * pow(facing, 0.55));
  gl_FragColor = vec4(col, uOpacity);
}`;

const IMG_VERT = /* glsl */ `
uniform float uVel, uBend;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  // the plane bows like cloth caught by the scroll
  float arc = sin(uv.x * 3.14159);
  p.z += arc * uVel * 70.0;
  p.y -= arc * uVel * 0.07;
  p.x += sin(uv.y * 3.14159) * uBend * 0.12;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const IMG_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uCover;
uniform float uVel, uReveal, uHover, uGrey, uAlpha;
varying vec2 vUv;
void main(){
  // wipe up from the bottom edge as the image arrives
  if (1.0 - vUv.y > uReveal) discard;
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  uv = (uv - 0.5) * (1.0 - 0.07 * uHover - 0.1 * (1.0 - uReveal)) + 0.5;
  float sh = uVel * 0.014;
  vec3 c = vec3(
    texture2D(uTex, uv + vec2(0.0, sh)).r,
    texture2D(uTex, uv).g,
    texture2D(uTex, uv - vec2(0.0, sh)).b
  );
  float g = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, vec3(g) * 1.05, uGrey);
  gl_FragColor = vec4(c, uAlpha);
}`;

/**
 * A ribbon wound into a helix, like a banner spiralling up a pole.
 * u runs along the ribbon (so text reads along it), v across its width.
 */
function helixGeometry(turns = 2.6, height = 2.5, band = 0.52, seg = 420) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = t * turns * Math.PI * 2;
    for (let j = 0; j <= 1; j++) {
      pos.push(Math.cos(a), (t - 0.5) * height + (j - 0.5) * band, Math.sin(a));
      uv.push(1 - t, j); // flipped so the words read left to right from outside
    }
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** width ÷ height of a loaded image texture */
const ratio = (tex: THREE.Texture) => {
  const im = tex.image as { width: number; height: number };
  return im.width / Math.max(1, im.height);
};

type Plane = { el: HTMLElement; mesh: THREE.Mesh; mat: THREE.ShaderMaterial; aspect: number; grey: number; over: boolean };

export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false;
    let cleanup = () => {};

    const init = async () => {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: the DOM images simply stay visible
      }
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
      try { await document.fonts.load(`900 200px ${family}`, "OFFCUT"); } catch { /* fall back to system */ }
      if (dead) { renderer.dispose(); return; }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 10, 5000);
      camera.position.z = DIST;
      const stopVel = startVelocity();
      const loader = new THREE.TextureLoader();
      const disposables: { dispose(): void }[] = [];
      let W = 1, H = 1;

      const HOT = new THREE.Color("#ff4a1c"), INK = new THREE.Color("#0d0d0e"), PAPER = new THREE.Color("#efece4");

      // ── 1 · the knot ────────────────────────────────────────────────
      const knotTex = textTexture(KINETIC.hero, family, renderer);
      const knotMat = new THREE.ShaderMaterial({
        vertexShader: TYPE_VERT, fragmentShader: TYPE_FRAG, transparent: true, side: THREE.DoubleSide,
        uniforms: {
          uTex: { value: knotTex }, uRepeat: { value: new THREE.Vector2(2.4, 1) },
          uTime: { value: 0 }, uSpeed: { value: 0.12 }, uOpacity: { value: 1 }, uInvert: { value: 0 }, uTwist: { value: 0 },
          uFg: { value: PAPER.clone() }, uBg: { value: INK.clone() }, uBack: { value: HOT.clone() }, uBackFg: { value: INK.clone() },
        },
      });
      const knotGeo = helixGeometry();
      const knot = new THREE.Mesh(knotGeo, knotMat);
      scene.add(knot);
      disposables.push(knotTex, knotMat, knotGeo);

      // ── 4 · the ring ────────────────────────────────────────────────
      const ringTex = textTexture(KINETIC.ring, family, renderer);
      const ringMat = new THREE.ShaderMaterial({
        vertexShader: TYPE_VERT, fragmentShader: TYPE_FRAG, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        uniforms: {
          uTex: { value: ringTex }, uRepeat: { value: new THREE.Vector2(3, 2) },
          uTime: { value: 0 }, uSpeed: { value: 0.04 }, uOpacity: { value: 0 }, uInvert: { value: 0 }, uTwist: { value: 0 },
          uFg: { value: INK.clone() }, uBg: { value: new THREE.Color("#e3dfd4") }, uBack: { value: new THREE.Color("#d9d5c9") }, uBackFg: { value: INK.clone() },
        },
      });
      const ringGeo = new THREE.CylinderGeometry(1, 1, 1, 128, 1, true);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.visible = false;
      scene.add(ring);
      disposables.push(ringTex, ringMat, ringGeo);
      const ringAnchor = document.querySelector<HTMLElement>("[data-ring]");

      // ── 2 · image planes ────────────────────────────────────────────
      const planeGeo = new THREE.PlaneGeometry(1, 1, 32, 16);
      disposables.push(planeGeo);
      const makeMat = () => new THREE.ShaderMaterial({
        vertexShader: IMG_VERT, fragmentShader: IMG_FRAG, transparent: true,
        uniforms: {
          uTex: { value: null }, uCover: { value: new THREE.Vector2(1, 1) },
          uVel: { value: 0 }, uBend: { value: 0 }, uReveal: { value: 0 }, uHover: { value: 0 }, uGrey: { value: 0 }, uAlpha: { value: 1 },
        },
      });
      const planes: Plane[] = [];
      document.querySelectorAll<HTMLImageElement>("img[data-gl-img]").forEach((img) => {
        const mat = makeMat();
        const mesh = new THREE.Mesh(planeGeo, mat);
        mesh.visible = false;
        scene.add(mesh);
        const plane: Plane = { el: img, mesh, mat, aspect: 1.5, grey: img.dataset.glImg === "grey" ? 1 : 0, over: false };
        // a card marked data-hover zooms and splits its picture under the cursor
        const host = img.closest<HTMLElement>("[data-hover]");
        if (host) {
          host.addEventListener("pointerenter", () => { plane.over = true; });
          host.addEventListener("pointerleave", () => { plane.over = false; });
        }
        mat.uniforms.uGrey.value = plane.grey;
        loader.load(img.currentSrc || img.src, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          plane.aspect = ratio(tex);
          mat.uniforms.uTex.value = tex;
          disposables.push(tex);
        });
        disposables.push(mat);
        planes.push(plane);
      });

      // ── 3 · the hover plane ─────────────────────────────────────────
      const hoverMat = makeMat();
      hoverMat.uniforms.uReveal.value = 1;
      hoverMat.uniforms.uAlpha.value = 0;
      const hover = new THREE.Mesh(planeGeo, hoverMat);
      hover.renderOrder = 5;
      hover.visible = false;
      scene.add(hover);
      disposables.push(hoverMat);
      const hoverTex = new Map<string, THREE.Texture>();
      const mouse = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, on: false, fine: window.matchMedia("(pointer: fine)").matches };
      let hoverAspect = 1.5;
      const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-hover-img]"));
      const enters: [HTMLElement, () => void, () => void][] = [];
      if (mouse.fine) {
        rows.forEach((row) => {
          const src = row.dataset.hoverImg!;
          loader.load(src, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            hoverTex.set(src, tex);
            disposables.push(tex);
          });
          const on = () => {
            const tex = hoverTex.get(src);
            if (!tex) return;
            hoverMat.uniforms.uTex.value = tex;
            hoverAspect = ratio(tex);
            mouse.on = true;
          };
          const off = () => { mouse.on = false; };
          row.addEventListener("pointerenter", on);
          row.addEventListener("pointerleave", off);
          enters.push([row, on, off]);
        });
      }
      const onMove = (e: PointerEvent) => { mouse.tx = e.clientX; mouse.ty = e.clientY; };
      window.addEventListener("pointermove", onMove, { passive: true });

      // ── size ────────────────────────────────────────────────────────
      const resize = () => {
        W = window.innerWidth; H = window.innerHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.fov = (2 * Math.atan(H / 2 / DIST) * 180) / Math.PI;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);
      document.documentElement.classList.add("gl-on");

      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const cover = (planeAspect: number, imgAspect: number, out: THREE.Vector2) =>
        imgAspect > planeAspect ? out.set(planeAspect / imgAspect, 1) : out.set(1, imgAspect / planeAspect);

      const clock = new THREE.Clock();
      let raf = 0, time = 0;

      const frame = () => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!reduced) time += dt;
        const n = scroll.n, y = window.scrollY;

        // knot: turns with time and scroll, then swells past the camera
        const p = y / H; // screens scrolled
        const size = Math.min(W, H) * (W < 768 ? 0.27 : 0.28);
        const fly = Math.min(p, 1.6);
        knot.scale.setScalar(size * (1 + fly * fly * 2.4));
        knot.rotation.set(0.42 + p * 0.9, time * 0.34 + p * 2.6, -0.32 + p * 0.3);
        knot.position.set(W < 768 ? W * 0.14 : W * 0.3, H * (W < 768 ? 0.16 : 0.03) + p * H * 0.18, 0);
        knotMat.uniforms.uTime.value = time;
        knotMat.uniforms.uSpeed.value = 0.12 + Math.abs(n) * 0.5;
        knotMat.uniforms.uTwist.value = n * 0.5;
        knotMat.uniforms.uOpacity.value = 1 - THREE.MathUtils.smoothstep(p, 0.3, 0.8);
        knot.visible = knotMat.uniforms.uOpacity.value > 0.01;

        // ring: a band of text turning behind the tickets
        if (ringAnchor) {
          const r = ringAnchor.getBoundingClientRect();
          const near = r.top < H * 1.3 && r.bottom > -H * 0.3;
          ring.visible = near;
          if (near) {
            const radius = Math.max(W * 0.5, 420);
            ring.scale.set(radius, Math.min(H * 0.2, 190), radius);
            // low in the section, around the button, so it never crosses the big words
            ring.position.set(0, -(r.top + r.height * 0.7 - H / 2), -radius * 0.2);
            ring.rotation.set(0.16, time * 0.13 + y * 0.0012, -0.07);
            ringMat.uniforms.uTime.value = time;
            const vis = THREE.MathUtils.smoothstep(H * 1.2 - r.top, 0, H * 0.6);
            // fainter on phones, where the ring passes straight behind the words
            ringMat.uniforms.uOpacity.value = vis * (W < 768 ? 0.42 : 0.9);
          }
        }

        // every image plane follows its DOM twin
        for (const pl of planes) {
          const r = pl.el.getBoundingClientRect();
          const on = r.bottom > -100 && r.top < H + 100 && r.right > -100 && r.left < W + 100 && r.width > 2;
          pl.mesh.visible = on && !!pl.mat.uniforms.uTex.value;
          if (!on) continue;
          pl.mesh.scale.set(r.width, r.height, 1);
          pl.mesh.position.set(r.left + r.width / 2 - W / 2, -(r.top + r.height / 2 - H / 2), 0);
          cover(r.width / r.height, pl.aspect, pl.mat.uniforms.uCover.value);
          const u = pl.mat.uniforms;
          u.uVel.value = lerp(u.uVel.value, n + (pl.over ? 0.35 : 0), 0.2);
          u.uHover.value = lerp(u.uHover.value, pl.over ? 1 : 0, 0.1);
          // arrive: wipe open once the image is a little way into view
          u.uReveal.value = lerp(u.uReveal.value, r.top < H * 0.92 ? 1 : 0, reduced ? 1 : 0.07);
          // colour returns as a greyscale image nears the middle of the screen
          if (pl.grey) u.uGrey.value = lerp(u.uGrey.value, Math.abs(r.top + r.height / 2 - H / 2) < H * 0.3 ? 0 : 1, 0.06);
        }

        // hover plane trails the cursor and bends with its speed
        if (mouse.fine) {
          const px = mouse.x;
          mouse.x = lerp(mouse.x, mouse.tx, 0.12);
          mouse.y = lerp(mouse.y, mouse.ty, 0.12);
          mouse.vx = lerp(mouse.vx, mouse.x - px, 0.2);
          const u = hoverMat.uniforms;
          u.uAlpha.value = lerp(u.uAlpha.value, mouse.on ? 1 : 0, 0.14);
          hover.visible = u.uAlpha.value > 0.01 && !!u.uTex.value;
          if (hover.visible) {
            const hw = Math.min(W * 0.26, 400), hh = hw * 1.22;
            hover.scale.set(hw * (0.86 + 0.14 * u.uAlpha.value), hh * (0.86 + 0.14 * u.uAlpha.value), 1);
            hover.position.set(mouse.x - W / 2 + hw * 0.62, -(mouse.y - H / 2), 40);
            hover.rotation.z = THREE.MathUtils.clamp(-mouse.vx * 0.006, -0.25, 0.25);
            cover(hw / hh, hoverAspect, u.uCover.value);
            u.uBend.value = THREE.MathUtils.clamp(mouse.vx * 0.05, -1.4, 1.4);
            u.uVel.value = lerp(u.uVel.value, n + THREE.MathUtils.clamp(mouse.vx * 0.02, -1, 1), 0.2);
          }
        }

        renderer.render(scene, camera);
      };
      frame();

      // for tests: what the stage is doing right now
      (window as unknown as { __offcut?: object }).__offcut = {
        get planes() { return planes.length; },
        get loaded() { return planes.filter((p) => p.mat.uniforms.uTex.value).length; },
        get visible() { return planes.filter((p) => p.mesh.visible).length; },
        get knot() { return +knotMat.uniforms.uOpacity.value.toFixed(3); },
        get knotScale() { return Math.round(knot.scale.x); },
        get ring() { return +ringMat.uniforms.uOpacity.value.toFixed(3); },
        get vel() { return +scroll.n.toFixed(3); },
        get hover() { return +hoverMat.uniforms.uAlpha.value.toFixed(3); },
      };

      cleanup = () => {
        cancelAnimationFrame(raf);
        stopVel();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        enters.forEach(([row, on, off]) => { row.removeEventListener("pointerenter", on); row.removeEventListener("pointerleave", off); });
        document.documentElement.classList.remove("gl-on");
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      };
    };

    init();
    return () => { dead = true; cleanup(); };
  }, []);

  return <canvas ref={ref} aria-hidden className="stage" />;
}
