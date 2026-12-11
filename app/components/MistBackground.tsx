"use client";

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform float u_time;
uniform float u_pixelRatio;
uniform vec2 u_resolution;
uniform float u_scale;
uniform float u_rotation;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;
out vec4 fragColor;
#define TWO_PI 6.28318530718

vec2 rotateUv(vec2 uv, float angle) {
  return mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * uv;
}
float randomValue(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}
float noiseValue(vec2 st) {
  vec2 cell = floor(st);
  vec2 f = fract(st);
  vec2 blend = f * f * (3.0 - 2.0 * f);
  float a = randomValue(cell);
  float b = randomValue(cell + vec2(1.0, 0.0));
  float c = randomValue(cell + vec2(0.0, 1.0));
  float d = randomValue(cell + vec2(1.0, 1.0));
  return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}
vec4 blendColors(vec4 c1, vec4 c2, vec4 c3, float mixer, float edgeWidth, float edgeBlur) {
  vec3 color1 = c1.rgb * c1.a;
  vec3 color2 = c2.rgb * c2.a;
  vec3 color3 = c3.rgb * c3.a;
  float r1 = smoothstep(0.0 + 0.35 * edgeWidth, 0.7 - 0.35 * edgeWidth + 0.5 * edgeBlur, mixer);
  float r2 = smoothstep(0.3 + 0.35 * edgeWidth, 1.0 - 0.35 * edgeWidth + edgeBlur, mixer);
  vec3 blend2 = mix(color1, color2, r1);
  float alpha2 = mix(c1.a, c2.a, r1);
  return vec4(mix(blend2, color3, r2), mix(alpha2, c3.a, r2));
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = 0.5 * u_time;
  float noiseScale = 0.0005 + 0.006 * u_scale;
  uv -= 0.5;
  uv *= noiseScale * u_resolution;
  uv = rotateUv(uv, u_rotation * 0.5 * 3.14159265358979323846);
  uv /= u_pixelRatio;
  uv += 0.5;

  float n1 = noiseValue(uv + t);
  float n2 = noiseValue(uv * 2.0 - t);
  float angle = n1 * TWO_PI;
  uv.x += 4.0 * u_distortion * n2 * cos(angle);
  uv.y += 4.0 * u_distortion * n2 * sin(angle);

  float iterations = ceil(clamp(u_swirlIterations, 1.0, 30.0));
  for (float i = 1.0; i <= iterations; i++) {
    uv.x += clamp(u_swirl, 0.0, 2.0) / i * cos(t + i * 1.5 * uv.y);
    uv.y += clamp(u_swirl, 0.0, 2.0) / i * cos(t + i * uv.x);
  }

  float shape = 0.0;
  float mixer = 0.0;
  if (u_shape < 0.5) {
    vec2 shapeUv = uv * (0.5 + 3.5 * u_shapeScale);
    shape = 0.5 + 0.5 * sin(shapeUv.x) * cos(shapeUv.y);
    mixer = shape + 0.48 * sign(u_proportion - 0.5) * pow(abs(u_proportion - 0.5), 0.5);
  } else if (u_shape < 1.5) {
    vec2 shapeUv = uv * (0.25 + 3.0 * u_shapeScale);
    float f = fract(shapeUv.y);
    shape = smoothstep(0.0, 0.55, f) * smoothstep(1.0, 0.45, f);
    mixer = shape + 0.48 * sign(u_proportion - 0.5) * pow(abs(u_proportion - 0.5), 0.5);
  } else {
    float edge = 1.0 - uv.y - 0.5;
    edge /= noiseScale * u_resolution.y;
    edge += 0.5;
    float shapeScaling = 0.2 * (1.0 - u_shapeScale);
    shape = smoothstep(0.45 - shapeScaling, 0.55 + shapeScaling, edge + 0.3 * (u_proportion - 0.5));
    mixer = shape;
  }

  vec4 color = blendColors(u_color1, u_color2, u_color3, mixer, 1.0 - clamp(u_softness, 0.0, 1.0), 0.01 + 0.01 * u_scale);
  fragColor = vec4(color.rgb, color.a);
}`;

type MistProps = { className?: string };

export default function MistBackground({ className = "" }: MistProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };

    const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      time: uniform("u_time"),
      pixelRatio: uniform("u_pixelRatio"),
      resolution: uniform("u_resolution"),
      scale: uniform("u_scale"),
      rotation: uniform("u_rotation"),
      color1: uniform("u_color1"),
      color2: uniform("u_color2"),
      color3: uniform("u_color3"),
      proportion: uniform("u_proportion"),
      softness: uniform("u_softness"),
      shape: uniform("u_shape"),
      shapeScale: uniform("u_shapeScale"),
      distortion: uniform("u_distortion"),
      swirl: uniform("u_swirl"),
      swirlIterations: uniform("u_swirlIterations"),
    };

    gl.uniform1f(u.scale, 0.48);
    gl.uniform1f(u.rotation, 0);
    gl.uniform4f(u.color1, 0.085, 0.028, 0.040, 1);
    gl.uniform4f(u.color2, 0.860, 0.320, 0.380, 1);
    gl.uniform4f(u.color3, 0.080, 0.025, 0.036, 1);
    gl.uniform1f(u.proportion, 0.33);
    gl.uniform1f(u.softness, 1);
    gl.uniform1f(u.shape, 2);
    gl.uniform1f(u.shapeScale, 0.48);
    gl.uniform1f(u.distortion, 0.08);
    gl.uniform1f(u.swirl, 0.65);
    gl.uniform1f(u.swirlIterations, 5);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = reduced ? 0 : 0.1315;
    let animationTime = -19.583;
    let lastTime = 0;
    let frame = 0;
    let disposed = false;

    const draw = (now: number) => {
      if (disposed) return;
      if (lastTime && speed) animationTime += ((now - lastTime) * speed) / 1000;
      lastTime = now;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        window.innerWidth <= 767 ? 1 : 1.5,
      );
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform1f(u.time, animationTime);
      gl.uniform1f(u.pixelRatio, dpr);
      gl.uniform2f(u.resolution, width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reduced && !disposed) frame = window.requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(() => {
      if (!disposed) draw(performance.now());
    });
    observer.observe(canvas);
    draw(performance.now());

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className={`mist ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className="mist-scrim" />
      <div className="mist-fade" />
      <div className="mist-grain" />
    </div>
  );
}
