import * as THREE from 'three';

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ==========================================================================
   1. Mist background — WebGL2 fragment shader
   --------------------------------------------------------------------------
   A slow drifting field value-noise (fbm) lit like a soft volumetric haze,
   multiplied by a black radial/vertical fade, with a faint tiled grain layer
   sampled from public/noise.png. The canvas is full-viewport and sits behind
   all content; it is the only "gradient" on the page.
   ========================================================================== */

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
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // slow drift of the field; the pointer adds a gentle parallax offset
  float t = uTime * 0.012;
  vec2 par = (uPointer - 0.5) * 0.18;
  vec2 q = vec2(p.x * 1.55 + t * 0.55 + par.x,
                p.y * 1.32 - t * 0.42 + par.y);

  float base = fbm(q * 1.05);
  float detail = fbm(q * 2.6 + vec2(t * 1.1, -t * 0.8));
  float mist = base * 0.72 + detail * 0.42;

  // a slow diagonal band of light sweeping through the haze
  float bandLine = abs((p.x * 0.72 + p.y * 0.58) - (fract(t * 0.055) * 1.9 - 0.45));
  float band = 1.0 - smoothstep(0.0, 0.16, bandLine);
  mist = max(mist, band * 0.5);

  // density curve: the core stays luminous, the edges dissolve into black
  float density = smoothstep(0.18, 0.88, mist);

  vec3 cool = vec3(0.045, 0.045, 0.058);
  vec3 warm = vec3(0.185, 0.172, 0.205);
  vec3 haze = mix(cool, warm, density);
  haze += vec3(0.032, 0.030, 0.040) * density;

  // a faint maroon undertone low in the frame, like the edge of a lit screen
  float tintMask = smoothstep(0.05, 0.8, (p.x * 0.45 + p.y * 0.35 + 0.55));
  haze = mix(haze, haze * vec3(1.03, 0.88, 0.9) + vec3(0.006, 0.002, 0.004), tintMask * 0.5);

  // tiled grain: six repeats of the supplied noise tile, drifting very slowly
  float grain = texture(uNoise, fract(uv * vec2(6.0, 6.0) + vec2(t * 0.02, -t * 0.014))).a;
  grain += texture(uNoise, fract(uv * vec2(13.0, 13.0) - vec2(t * 0.03, t * 0.02))).a * 0.35;
  haze += (grain - 0.012) * 0.35;

  // a broad key light from the upper right gives the haze its direction
  float keyLight = smoothstep(0.05, 0.95, uv.x * 0.55 + (1.0 - uv.y) * 0.45);
  haze *= mix(0.82, 1.12, keyLight);

  // black fade: top and bottom fall to black, plus a soft radial mask
  float topFade = smoothstep(-0.2, 0.3, uv.y);
  float bottomFade = 1.0 - smoothstep(0.82, 1.04, uv.y);
  float radial = 1.0 - smoothstep(0.4, 1.5, length(p * vec2(0.92, 0.86)));
  float mask = topFade * bottomFade * mix(0.32, 1.0, radial);

  vec3 col = haze * mask;
  col += vec3(0.0035, 0.0035, 0.0045);

  // a held breath of maroon light low in the frame, never a glow halo
  float ember = exp(-length(p - vec2(-0.5, -0.62)) * 2.4);
  col += vec3(0.19, 0.06, 0.085) * ember * 0.16 * (1.0 - mask * 0.4);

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

  // noise tile
  const noiseTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, noiseTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const noisePlaceholder = new Uint8Array([255, 255, 255, 255]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, noisePlaceholder);
  gl.uniform1i(uNoise, 0);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const noiseTexture = loader.load('/noise.png', (tex) => {
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex.image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    tex.dispose();
  }, undefined, () => {
    // keep the placeholder; the shader still reads a near-zero alpha
  });

  let width = 1;
  let height = 1;
  let pointer = new THREE.Vector2(0.5, 0.5);
  let target = new THREE.Vector2(0.5, 0.5);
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
    // one static frame; no animation loop
    return { start, stop, redraw: () => draw(0), dispose: () => noiseTexture.dispose() };
  }

  start();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  return { start, stop, redraw: () => draw(elapsed), dispose: () => noiseTexture.dispose() };
}

/* ==========================================================================
   2. Hero object — an extruded "content plate" with depth
   ========================================================================== */

function createVerticalGradient(top, bottom, height = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function createStudioEnvironment() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#eaeaf1');
  gradient.addColorStop(0.26, '#c2c2cc');
  gradient.addColorStop(0.5, '#7c7c88');
  gradient.addColorStop(0.74, '#33333c');
  gradient.addColorStop(1, '#0b0b0f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);

  const key = ctx.createRadialGradient(330, 80, 0, 330, 80, 430);
  key.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  key.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)');
  key.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, 1024, 512);

  const bounce = ctx.createRadialGradient(760, 470, 0, 760, 470, 380);
  bounce.addColorStop(0, 'rgba(196, 118, 138, 0.22)');
  bounce.addColorStop(1, 'rgba(196, 118, 138, 0)');
  ctx.fillStyle = bounce;
  ctx.fillRect(0, 0, 1024, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.anisotropy = 4;
  return texture;
}

function createHero() {
  const host = document.getElementById('heroCanvas');
  const canvasEl = document.getElementById('heroCanvasEl');
  if (!host || !canvasEl) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    // no WebGL in this environment: keep a quiet frame instead of a blank area
    host.classList.add('no-webgl');
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 7.1);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xf2f0fa, 2.6);
  key.position.set(-3.2, 4.2, 6.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(3.6, -2.2, 4.2);
  scene.add(rim);
  const under = new THREE.PointLight(0x8c1d2f, 2.4, 26, 2);
  under.position.set(0, -2.4, 1.2);
  scene.add(under);

  const plateGroup = new THREE.Group();
  plateGroup.scale.setScalar(1.06);
  scene.add(plateGroup);

  function roundedRectShape(width, height, radius) {
    const shape = new THREE.Shape();
    const hw = width / 2;
    const hh = height / 2;
    const r = Math.min(radius, hw, hh);
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return shape;
  }

  const plateShape = roundedRectShape(2.0, 1.18, 0.075);
  plateShape.holes.push(roundedRectShape(1.62, 0.86, 0.045));

  const silverMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8e8ee,
    metalness: 0.38,
    roughness: 0.4,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.6,
  });
  const maroonMat = new THREE.MeshPhysicalMaterial({
    color: 0x8c1d2f,
    metalness: 0.16,
    roughness: 0.46,
    clearcoat: 0.4,
  });
  const screenMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createVerticalGradient('#15151d', '#07070b', 160),
    metalness: 0.05,
    roughness: 0.55,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });

  // maroon backing plate, offset and tilted behind the silver face
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.74, 0.05),
    maroonMat
  );
  backing.position.set(0.055, -0.05, -0.08);
  backing.rotation.set(-0.02, 0.03, 0.035);
  plateGroup.add(backing);

  const plate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 3,
      curveSegments: 32,
      steps: 1,
    }),
    silverMat
  );
  const platePositions = plate.geometry.attributes.position;
  const plateColors = new Float32Array(platePositions.count * 3);
  for (let i = 0; i < platePositions.count; i += 1) {
    const t = (platePositions.getY(i) + 0.59) / 1.18;
    plateColors[i * 3] = 1.0 + (0.72 - 1.0) * t;
    plateColors[i * 3 + 1] = 1.0 + (0.72 - 1.0) * t;
    plateColors[i * 3 + 2] = 1.0 + (0.78 - 1.0) * t;
  }
  plate.geometry.setAttribute('color', new THREE.BufferAttribute(plateColors, 3));
  silverMat.vertexColors = true;
  plate.rotation.set(-0.02, 0.03, 0.035);
  plate.position.set(0, 0, 0.02);
  plateGroup.add(plate);

  // a recessed dark screen inset into the plate — the "frame" the object holds
  // dark screen recessed inside the frame, visible through the opening
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.76),
    screenMat
  );
  screen.rotation.copy(plate.rotation);
  screen.position.set(0, 0, 0.012);
  plateGroup.add(screen);

  // a thin "timeline" strip that reads as motion / sequence
  const stripShape = new THREE.Shape();
  stripShape.moveTo(-1.22, -0.92);
  stripShape.lineTo(1.22, -0.92);
  stripShape.lineTo(1.22, -0.84);
  stripShape.lineTo(-1.22, -0.84);
  stripShape.lineTo(-1.22, -0.92);
  const strip = new THREE.Mesh(
    new THREE.ExtrudeGeometry(stripShape, {
      depth: 0.03,
      bevelEnabled: false,
      curveSegments: 8,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0xc8c8d2,
      metalness: 0.55,
      roughness: 0.26,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    })
  );
  strip.position.set(0, -0.96, 0.02);
  plateGroup.add(strip);

  // playhead markers on the timeline
  [-0.34, 0.18].forEach((x) => {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.095, 0.045),
      maroonMat
    );
    tick.position.set(x, -0.895, 0.036);
    plateGroup.add(tick);
  });

  // soft contact shadow on the "desk"
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.5),
    
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uOpacity: { value: 0.55 },
        uColor: { value: new THREE.Color(0x000000) },
      },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float a = smoothstep(0.95, 0.25, d) * uOpacity;
          gl_FragColor = vec4(0.0, 0.0, 0.0, a * 0.55);
        }
      `,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.58, -0.2);
  scene.add(shadow);

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let t = 0;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = Math.max(1, Math.floor(w * dpr));
    canvasEl.height = Math.max(1, Math.floor(h * dpr));
    canvasEl.style.width = w + 'px';
    canvasEl.style.height = h + 'px';
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  scene.environment = createStudioEnvironment();
  scene.environmentIntensity = 0.95;

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - last);
    last = now;
    elapsed += dt;
    t = elapsed * 0.001;

    currentX = lerp(currentX, targetX, 1 - Math.pow(0.92, dt / 16.67));
    currentY = lerp(currentY, targetY, 1 - Math.pow(0.92, dt / 16.67));

    const idle = Math.sin(t * 0.42);
    plateGroup.rotation.x = -0.16 + idle * 0.028 + currentY * 0.1;
    plateGroup.rotation.y = -0.34 + Math.sin(t * 0.31) * 0.05 + currentX * 0.16;
    plateGroup.rotation.z = -0.03 + currentX * 0.03;
    plateGroup.position.y = -0.06 + Math.sin(t * 0.55) * 0.045;
    shadow.position.y = -1.64 + plateGroup.position.y * 0.7;
    backing.position.x = 0.05 + currentX * 0.05;
    shadow.material.uniforms.uOpacity.value = 0.42 + Math.sin(t * 0.55) * 0.05;
    under.intensity = 2.2 + Math.sin(t * 0.7) * 0.35;
    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  window.addEventListener('pointermove', (e) => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }, { passive: true });

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(host);
  }
  resize();

  if (prefersReduced) {
    // render a single composed frame
    plateGroup.rotation.set(-0.16, -0.34, -0.03);
    renderer.render(scene, camera);
    return { start, stop, dispose: () => renderer.dispose() };
  }

  start();

  return { start, stop, dispose: () => renderer.dispose() };
}

/* ==========================================================================
   3. Page behaviour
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
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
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

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const reduce = prefersReduced;
  const format = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count) || 0;
        if (reduce) {
          el.textContent = format(target);
          io.unobserve(el);
          return;
        }
        const duration = 1500;
        const start = performance.now();
        function step(now) {
          const p = clamp((now - start) / duration, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = format(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = format(target);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => io.observe(el));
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

/* ==========================================================================
   4. Boot
   ========================================================================== */

const mist = createMist();
const hero = createHero();

initReveals();
initHeader();
initFaq();
initCounters();
initScrollSpy();

// pause heavy 3D work while the hero is off-screen
if (hero && 'IntersectionObserver' in window) {
  const host = document.getElementById('heroCanvas');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) hero.start();
        else hero.stop();
      });
    },
    { threshold: 0.05 }
  );
  io.observe(host);
}

window.addEventListener('pagehide', () => {
  if (hero) hero.stop();
  if (mist) mist.stop();
});
