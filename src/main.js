/* ==========================================================================
   Reelity — personal landing page
   Mist background (WebGL2) + page behaviour. No 3D scene: the page is
   typographic, and the only rendered atmosphere is the shader behind it.
   ========================================================================== */

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* --------------------------------------------------------------------------
   Mist — a full-viewport WebGL2 gradient field
   --------------------------------------------------------------------------
   Two soft colour masses (pale silver upper right, deep plum lower left) are
   blended through a drifting value-noise field, then multiplied by a radial
   and vertical mask that fades the frame to black. A faint tiled grain layer
   sits on top. The canvas is the only gradient on the page.
   -------------------------------------------------------------------------- */

const MIST_VERTEX = /* glsl */`
#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const MIST_FRAGMENT = /* glsl */`
#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2  uRes;
uniform float uTime;
uniform vec2  uPointer;
uniform sampler2D uNoise;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  // flip to top-down screen space (WebGL's vUv runs bottom-up)
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // slow drift of the field; the pointer adds a gentle parallax offset
  float t = uTime * 0.022;
  vec2 par = (uPointer - 0.5) * 0.12;
  vec2 q = vec2(p.x * 1.15 + t * 0.30 + par.x,
                p.y * 1.05 - t * 0.22 + par.y);

  float coarse = fbm(q * 0.85);
  float fine = fbm(q * 2.3 + vec2(6.1, 3.7));
  float field = coarse * 0.78 + fine * 0.22;
  float lum = smoothstep(0.10, 0.42, field);

  // a soft key glow high and slightly right of centre; the field darkens
  // away from it so the headline column stays quiet
  vec2 gc = vec2(0.72 + 0.03 * sin(t * 0.35), 0.22 + 0.02 * cos(t * 0.27));
  vec2 g = (uv - gc) * vec2(1.35, 1.00);
  float glow = exp(-dot(g, g) * 2.2);

  // deep plum below and to the left, pale silver where the light gathers
  vec3 plum = vec3(0.320, 0.115, 0.145);
  vec3 silver = vec3(0.520, 0.510, 0.560);
  float warm = clamp(glow * 0.95 + lum * 0.55 + (uv.x - 0.45) * 1.60, 0.0, 1.0);
  vec3 tint = mix(plum, silver, warm);

  float vFall = 0.55 + 0.45 * (1.0 - uv.y);
  float mask = (0.14 + 0.16 * glow + 0.04 * lum) * vFall;
  vec3 col = mix(vec3(0.008, 0.007, 0.011), tint, mask);

  // tiled grain: six repeats of the supplied noise tile, drifting slowly
  float grain = texture(uNoise, fract(uv * vec2(6.0, 6.0) + vec2(t * 0.02, -t * 0.014))).a;
  grain += texture(uNoise, fract(uv * vec2(13.0, 13.0) - vec2(t * 0.03, t * 0.02))).a * 0.35;
  col += (grain - 0.012) * 0.55;

  // a broad key light from the upper right gives the field its direction
  float keyLight = smoothstep(0.05, 0.95, uv.x * 0.5 + (1.0 - uv.y) * 0.5);
  col *= mix(0.92, 1.06, keyLight);

  // page-edge fades: the frame falls toward black at the very top and bottom
  float topFade = mix(0.55, 1.0, smoothstep(0.00, 0.20, uv.y));
  float bottomFade = mix(0.55, 1.0, 1.0 - smoothstep(0.93, 1.00, uv.y));
  float leftFall = 0.86 + 0.14 * smoothstep(0.02, 0.70, uv.x);
  col *= topFade * bottomFade * leftFall;
  col += vec3(0.0025, 0.0025, 0.0035);

  // a held breath of plum low in the frame, never a glow halo
  float ember = exp(-length(p - vec2(-0.52, 0.55)) * 2.2);
  col += vec3(0.20, 0.05, 0.07) * ember * 0.10 * (1.0 - topFade * 0.5);

  outColor = vec4(col, 1.0);
}
`;

function createMist() {
  const host = document.getElementById('mist');
  const canvas = document.createElement('canvas');
  host.appendChild(canvas);

  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    host.classList.add('no-webgl');
    return null;
  }

  const program = gl.createProgram();
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, MIST_VERTEX.replace(/^\s+/, ''));
  gl.compileShader(vs);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, MIST_FRAGMENT.replace(/^\s+/, ''));
  gl.compileShader(fs);

  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS) || !gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    console.error('Mist vertex:', gl.getShaderInfoLog(vs));
    console.error('Mist fragment:', gl.getShaderInfoLog(fs));
    host.classList.add('no-webgl');
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Mist link:', gl.getProgramInfoLog(program));
    host.classList.add('no-webgl');
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uPointer = gl.getUniformLocation(program, 'uPointer');
  const uNoise = gl.getUniformLocation(program, 'uNoise');

  const noiseTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, noiseTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  gl.uniform1i(uNoise, 0);

  // load the grain tile straight into a WebGL texture
  const noiseImage = new Image();
  noiseImage.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, noiseImage);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  noiseImage.onerror = () => {
    // keep the placeholder; the shader still reads a near-zero alpha
  };
  noiseImage.src = '/noise.png';

  let width = 1;
  let height = 1;
  let pointer = { x: 0.5, y: 0.5 };
  let target = { x: 0.5, y: 0.5 };
  let raf = 0;
  let running = false;
  let last = performance.now();
  let elapsed = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (w === width && h === height) return;
    width = w;
    height = h;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    gl.viewport(0, 0, w, h);
  }

  function draw(time) {
    resize();
    gl.useProgram(program);
    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, time);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(64, now - last);
    last = now;
    elapsed += dt;
    pointer.x = lerp(pointer.x, target.x, 1 - Math.pow(0.94, dt / 16.67));
    pointer.y = lerp(pointer.y, target.y, 1 - Math.pow(0.94, dt / 16.67));
    draw(elapsed);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  window.addEventListener('pointermove', (e) => {
    target.set(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
  }, { passive: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(document.documentElement);
  }

  resize();
  draw(0);

  if (prefersReduced) {
    return { start, stop };
  }

  start();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  return { start, stop };
}

/* ==========================================================================
   Page behaviour
   ========================================================================== */

function initReveals() {
  const items = Array.from(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
  );
  items.forEach((el) => io.observe(el));
}

function initHeader() {
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  const progress = document.getElementById('scrollProgress');
  if (!header) return;

  let ticking = false;
  function update() {
    const y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 8);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp(y / max, 0, 1) : 0;
      progress.style.transform = `scaleX(${p})`;
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.style.display = open ? 'block' : '';
    });
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

function initFaq() {
  const items = Array.from(document.querySelectorAll('.faq-item'));
  items.forEach((item) => {
    const button = item.querySelector('.faq-q');
    const panel = item.querySelector('.faq-a');
    if (!button || !panel) return;
    button.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        const b = other.querySelector('.faq-q');
        const p = other.querySelector('.faq-a');
        if (b) b.setAttribute('aria-expanded', 'false');
        if (p) p.removeAttribute('inert');
      });
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
      if (isOpen) panel.setAttribute('inert', '');
      else panel.removeAttribute('inert');
    });
  });
}

function initScrollSpy() {
  const links = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map();
  links.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (section) map.set(section, link);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = map.get(entry.target);
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach((l) => l.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'true');
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  map.forEach((_, section) => io.observe(section));
}

const mist = createMist();

initReveals();
initHeader();
initFaq();
initScrollSpy();

window.addEventListener('pagehide', () => {
  if (mist) mist.stop();
});
