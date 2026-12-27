/* ============================================================
   HERO GLOBE (Three.js)
   Dotted globe behind the portrait, with Dhaka marked.
   Source file. The page loads the bundled assets/js/globe.js.
   Rebuild (only after editing this file):
     npm i --no-save three@0.188.0 esbuild
     npx esbuild assets/js/globe.src.js --bundle --minify --format=iife --outfile=assets/js/globe.js
   ============================================================ */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Points, Mesh,
  BufferGeometry, Float32BufferAttribute, ShaderMaterial, SphereGeometry,
  Vector3, Color
} from 'three';

// One bit per point on a 9000-point Fibonacci sphere: 1 = land (Natural Earth 110m)
const DOTS = 9000;
const LAND = 'AAAAAICQEJJCBkJICggIIUMg5gAMhIADMnIAJszMkJhxEvP2ZlNee4t/f+Xt7/2dv7329v73ytp9f3t/f+2tvL2Vt/v3Vt7Oyln5Oysz5+ak3J2VlTNzWmbOyMm5OSE75+70zJyQnzNzen5OzM25OTk35+b03JyWm3Nzem5Oze25OTUn5+b0nJyak3Nzek5Oze25OTUnp+Z23Jyak3Nzam5Ozci4OT0nJ2bUnJyYkzEyek5Pzag4GTGn5ubUnJyYU3FyYkZNyKk4OTGnZsTknJiQUzFiYkZNyYkYMTGnZuTEjJyQkTNiakZMyOgZOSWjZ8TUjJiQUTNiSkZPiKkZMSWjJsSUjJ6SUXNiSkZNyCk5NSWnpsSUnJqSU3NqSk5BiSk5JSWnpMSUnJISU3NKSk5BqSkpJSWjoJSUnJISU1BKSk5BKSkoJSWipJQUnJJSUVJKCkxJKSkoJYWippQUkJJSQ0FKCgxJKSkgNYWCpJQUmJJSQUBqCgwJKSkgJYWCgNQUEBJSQUBKCg8BqSkgJIWCgNQUEIJSUkBoCgkBqSkgFIWAgNAUFoJSQkAoCgkBKSggBIWEgBAUEgJSQEAoCgsBIaAgBIWEgpAQEgJSUlEoKgkBIaEgBKSEghBQEgpSUkEIKAkFIaAoBJSEghBQEApSUkEIKAlFIaAgBJSEggBQEAoKUEEAKEhFBaAgABSAggBQEIoKUEEAKEgFBaAgEBWgggBQEIoKQFEgKkAFAaAgFBWggkBUAAoKQEEgKkJFBaAAFBWggkJUAAqKQAEhKkJFRaCAFBShAkJQAIqKQAEhKABFxaCAFBSBAmJQQAqKQAEhKAAHxaiAFBSBAmJQQAqKQAEhKgBFhKCAFBSAAmJQAAoKQAEpKAAFhKAAFBSAAkJQAAoKQAEpKAAFhKAIFBSBIlJQAAoIQFEoKAAFhKAAFBSBIlBQAIoIQFEoKAJFpaAIFBGBolBQAIoIQBEoIgJFIaAIFBGBolBABIoIQBEoIgJFIagIFBGBIlBEBIoCUBEoIgJFoIgIFAWhIlBEBIoCUBEoAkJFoIgIFAWhIlAEBIrAEREoAkJFoAgIFAEhIlAEBIpAEREoAkJFoAgIFAEjIlAEBIpAERAoAkJEoAgIFAEjIFAEhIhAERAoAEZAoAAIEAAiIFAAhIBAARAgAARAgAAIAAACIEAACAAAARAgAARAgAAIAAACIEAACAAAARAAAAQCAAAQAAACAAAACAAAABAAAAQCAAAQAAACIAAACAAAAAAAAAQAAAAQAAAAACAACAAAACAAAAAAAAAQAAAAQAAACAAAACAAAAAAAAAQAAAAQAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const FOREST = new Color(0x243c35);
const EMERALD = new Color(0x059669);
const DHAKA = [23.81, 90.41];
const CENTRE_LON = 46;              // keeps Dhaka just right of the portrait
const SWAY = 0.12;                  // radians either side of centre
const TILT = 0.2;                   // north pole towards the viewer

const rad = (d) => (d * Math.PI) / 180;

function toVec(lat, lon, r = 1) {
  const a = rad(lat);
  const o = rad(lon - CENTRE_LON);
  return new Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r);
}

function landPoints(step) {
  const bits = Uint8Array.from(atob(LAND), (c) => c.charCodeAt(0));
  const turn = Math.PI * (3 - Math.sqrt(5));
  const out = [];
  let n = 0;
  for (let i = 0; i < DOTS; i++) {
    if (!(bits[i >> 3] & (1 << (i & 7)))) continue;
    if (n++ % step) continue;
    const lat = (Math.asin(1 - (2 * (i + 0.5)) / DOTS) * 180) / Math.PI;
    out.push(...toVec(lat, ((i * turn * 180) / Math.PI) % 360).toArray());
  }
  return new Float32BufferAttribute(out, 3);
}

// Round dots that fade out as they turn away from the viewer
function dotMaterial(color, size, alpha) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: color }, uSize: { value: size }, uAlpha: { value: alpha } },
    vertexShader: `
      uniform float uSize; varying float vFace;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFace = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
        gl_PointSize = uSize * (0.72 + 0.28 * clamp(vFace, 0.0, 1.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uAlpha; varying float vFace;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = (1.0 - smoothstep(0.38, 0.5, d)) * mix(0.1, 1.0, smoothstep(-0.05, 0.45, vFace));
        gl_FragColor = vec4(uColor, a * uAlpha);
        #include <colorspace_fragment>
      }`
  });
}

function build(stage) {
  const host = document.createElement('div');
  host.className = 'hero-globe';
  host.setAttribute('aria-hidden', 'true');
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  host.appendChild(renderer.domElement);

  const small = window.matchMedia('(max-width: 640px)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 20);
  camera.position.z = 5;
  const globe = new Group();
  scene.add(globe);

  // Faint shaded edge so the sphere reads as a volume
  globe.add(new Mesh(new SphereGeometry(0.995, 64, 48), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: FOREST } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
      void main() { float rim = 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        gl_FragColor = vec4(uColor, 0.02 + 0.13 * pow(rim, 3.0));
        #include <colorspace_fragment>
      }`
  })));

  const dots = new BufferGeometry();
  dots.setAttribute('position', landPoints(small ? 2 : 1));
  const dotMat = dotMaterial(FOREST, 1, 0.36);
  globe.add(new Points(dots, dotMat));

  // Dhaka: a solid point with a slow pulse around it
  const dhaka = toVec(...DHAKA);
  const place = new BufferGeometry();
  place.setAttribute('position', new Float32BufferAttribute(dhaka.toArray(), 3));
  const pulseMat = dotMaterial(EMERALD, 1, 0);
  const cityMat = dotMaterial(EMERALD, 1, 1);
  globe.add(new Points(place, pulseMat), new Points(place, cityMat));

  const label = document.createElement('span');
  label.className = 'hero-globe-label';
  label.textContent = 'Dhaka';
  host.appendChild(label);

  let size = 0;
  function resize() {
    size = host.clientWidth;
    if (!size) return;
    renderer.setSize(size, size, false);
    dotMat.uniforms.uSize.value = size * dpr * (small ? 0.0078 : 0.0068);
    cityMat.uniforms.uSize.value = Math.max(9, size * 0.017) * dpr;
  }

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  const v = new Vector3();
  let time = 0;
  let last = 0;
  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    eased.x += (pointer.x - eased.x) * 0.04;
    eased.y += (pointer.y - eased.y) * 0.04;
    globe.rotation.y = Math.sin(time * 0.16) * SWAY + eased.x * 0.12 + Math.min(window.scrollY / window.innerHeight, 1) * 0.3;
    globe.rotation.x = TILT + eased.y * 0.1;

    const t = (time * 0.4) % 1;
    pulseMat.uniforms.uSize.value = cityMat.uniforms.uSize.value * (1 + 2.6 * t);
    pulseMat.uniforms.uAlpha.value = 0.35 * (1 - t);

    renderer.render(scene, camera);
    v.copy(dhaka);
    globe.localToWorld(v).project(camera);
    label.style.transform = `translate(${((v.x + 1) / 2) * size}px, ${((1 - v.y) / 2) * size}px)`;
  }

  // Draw only while the hero is on screen and the tab is visible
  let onScreen = false;
  function update() {
    const run = onScreen && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); }).observe(stage);

  stage.prepend(host);
  resize();
  new ResizeObserver(resize).observe(host);

  // If the browser drops the WebGL context, go back to the original artwork
  const root = document.documentElement;
  renderer.domElement.addEventListener('webglcontextlost', () => {
    root.classList.remove('has-globe');
    window.dispatchEvent(new Event('heroglobe'));
  });
  root.classList.add('has-globe');
  window.dispatchEvent(new Event('heroglobe'));
}

const stage = document.querySelector('.hero-stage');
if (stage) {
  try { build(stage); } catch (_) { /* no WebGL: the original rings and globe stay */ }
}
