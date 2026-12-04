import { useEffect, useRef } from "react";
import { SILHOUETTE_PATHS, SILHOUETTE_VIEWBOX } from "./silhouette";

/**
 * Full-bleed WebGL layer: a softly lit female silhouette seen through morphing,
 * fluted ("reeded") liquid glass. Each flute acts as a tiny cylindrical lens that
 * mirrors and compresses what sits behind it, with chromatic fringing, a
 * travelling liquid ripple, a touch-driven bulge and parallax depth.
 *
 * Writes `--px` / `--py` (−1…1) on its parent element so foreground layers can
 * parallax in the opposite direction. Calls `onUnsupported` when WebGL is not
 * available so the caller can render a CSS fallback.
 */
interface FlutedGlassProps {
  className?: string;
  onUnsupported?: () => void;
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPress;
uniform vec2 uTilt;
uniform float uFlutes;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// Screen uv -> silhouette texture uv, with sway, breathing, liquid morph and parallax.
vec2 toFigure(vec2 uv) {
  vec2 p = uv - 0.5;
  p.x *= uRes.x / uRes.y;
  float t = uTime;
  p -= uTilt * 0.035;
  p.x += sin(t * 0.31) * 0.018;
  p.y += sin(t * 0.23) * 0.010;
  p /= 1.0 + sin(t * 0.45) * 0.02;
  vec2 q = p * 2.6;
  vec2 w = vec2(noise(q + vec2(t * 0.11, -t * 0.07)),
                noise(q + vec2(5.2 - t * 0.09, 1.3 + t * 0.08))) - 0.5;
  p += w * 0.06;
  float s = 1.12;
  return vec2(p.x / (0.5 * s) + 0.5, (0.5 - p.y) / s + 0.02);
}

float figure(vec2 uv, float r) {
  vec2 t = toFigure(uv);
  float m = texture2D(uTex, t).a * 0.4;
  m += texture2D(uTex, t + vec2( r, 0.0)).a * 0.15;
  m += texture2D(uTex, t + vec2(-r, 0.0)).a * 0.15;
  m += texture2D(uTex, t + vec2(0.0,  r)).a * 0.15;
  m += texture2D(uTex, t + vec2(0.0, -r)).a * 0.15;
  return m;
}

void main() {
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;

  // Touch / pointer bulge in the glass
  vec2 d = uv - uPointer;
  d.x *= asp;
  float bulge = exp(-dot(d, d) * 14.0) * uPress;

  // Flutes, rippling like liquid
  float N = uFlutes;
  float wave = sin(uv.y * 3.2 + uTime * 0.6) * 0.18 + sin(uv.y * 7.0 - uTime * 0.4) * 0.06;
  float fx = uv.x * N + wave - d.x * N * bulge * 0.35;
  float f = fract(fx);
  float n = f * 2.0 - 1.0;
  float lens = n * abs(n) * 0.35 + n * 0.65;

  vec2 suv = uv;
  suv.x -= lens * 0.85 / N;
  suv -= d * bulge * 0.18;

  // Progressive blur: deeper towards the bottom of the screen
  float r = mix(0.012, 0.032, smoothstep(0.45, 0.0, uv.y));

  float ca = 0.12 / N * n + 0.004 * bulge;
  float mr = figure(suv + vec2(ca, 0.0), r);
  float mg = figure(suv, r);
  float mb = figure(suv - vec2(ca, 0.0), r);

  // Velvet crimson backdrop
  vec3 bgTop = vec3(0.09, 0.012, 0.02);
  vec3 bgMid = vec3(0.30, 0.03, 0.04);
  vec3 bg = mix(bgTop, bgMid, smoothstep(1.05, 0.35, uv.y));
  bg = mix(bg, bgTop * 0.6, smoothstep(0.35, -0.05, uv.y));
  vec2 g = uv - vec2(0.55, 0.55);
  g.x *= asp;
  bg += vec3(0.22, 0.02, 0.03) * exp(-dot(g, g) * 4.0);

  vec3 figCol = vec3(0.86, 0.16, 0.12);
  figCol *= 0.75 + 0.35 * noise(uv * vec2(2.0, 3.0) + uTime * 0.05);

  vec3 col;
  col.r = mix(bg.r, figCol.r, mr);
  col.g = mix(bg.g, figCol.g, mg);
  col.b = mix(bg.b, figCol.b, mb);

  // Flute lighting: specular ridge, shaded falloff, dark grooves
  float spec = pow(max(0.0, 1.0 - abs(f - 0.28) * 4.5), 4.0);
  float shade = smoothstep(0.45, 1.0, f);
  float groove = 1.0 - smoothstep(0.0, 0.06, f) * smoothstep(1.0, 0.94, f);
  col *= 1.0 - shade * 0.45;
  col += vec3(1.0, 0.55, 0.5) * spec * (0.06 + 0.22 * mg);
  col *= 1.0 - groove * 0.55;
  col += vec3(1.0, 0.6, 0.6) * bulge * 0.05;

  // Depth: vignette and a darker floor
  vec2 v = uv - 0.5;
  v.x *= asp * 0.9;
  col *= 1.0 - smoothstep(0.35, 0.95, length(v)) * 0.6;
  col *= mix(0.55, 1.0, smoothstep(0.0, 0.3, uv.y));

  col += (hash(uv * uRes + fract(uTime)) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`;

function buildSilhouetteTexture(): HTMLCanvasElement {
  const w = 256;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const sx = w / SILHOUETTE_VIEWBOX.width;
  const sy = h / SILHOUETTE_VIEWBOX.height;
  // Draw the shape far off-canvas and keep only its blurred shadow: a soft
  // mask that works in every browser (unlike ctx.filter).
  const offset = w * 4;
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = offset;
  ctx.setTransform(sx, 0, 0, sy, -offset, 0);
  ctx.fillStyle = "#fff";
  for (const d of SILHOUETTE_PATHS) ctx.fill(new Path2D(d));
  return canvas;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[FlutedGlass]", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function FlutedGlass({ className, onUnsupported }: FlutedGlassProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onUnsupportedRef = useRef(onUnsupported);
  onUnsupportedRef.current = onUnsupported;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      onUnsupportedRef.current?.();
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      onUnsupportedRef.current?.();
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      onUnsupportedRef.current?.();
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildSilhouetteTexture());

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      press: gl.getUniformLocation(program, "uPress"),
      tilt: gl.getUniformLocation(program, "uTilt"),
      flutes: gl.getUniformLocation(program, "uFlutes"),
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = {
      pointer: { x: 0.5, y: 0.5 },
      pointerTarget: { x: 0.5, y: 0.5 },
      press: 0,
      pressTarget: 0,
      tilt: { x: 0, y: 0 },
      tiltTarget: { x: 0, y: 0 },
      lastMove: 0,
    };

    let cssW = 1;
    let cssH = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      state.pointerTarget = { x, y };
      state.tiltTarget = { x: x * 2 - 1, y: y * 2 - 1 };
      state.pressTarget = e.pointerType === "mouse" && e.type === "pointermove" ? 0.55 : 1;
      state.lastMove = performance.now();
    };
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      state.tiltTarget = {
        x: Math.max(-1, Math.min(1, e.gamma / 30)),
        y: Math.max(-1, Math.min(1, (e.beta - 45) / 30)),
      };
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("deviceorientation", onOrientation, { passive: true });

    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;

      if (now - state.lastMove > 900) state.pressTarget = 0;
      const k = 0.08;
      state.pointer.x += (state.pointerTarget.x - state.pointer.x) * k;
      state.pointer.y += (state.pointerTarget.y - state.pointer.y) * k;
      state.press += (state.pressTarget - state.press) * 0.05;
      state.tilt.x += (state.tiltTarget.x - state.tilt.x) * 0.04;
      state.tilt.y += (state.tiltTarget.y - state.tilt.y) * 0.04;

      if (host) {
        host.style.setProperty("--px", state.tilt.x.toFixed(3));
        host.style.setProperty("--py", state.tilt.y.toFixed(3));
      }

      const t = reduceMotion ? 12 : (now - start) / 1000;
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.pointer, state.pointer.x, state.pointer.y);
      gl.uniform1f(u.press, reduceMotion ? 0 : state.press);
      gl.uniform2f(u.tilt, state.tilt.x, state.tilt.y);
      gl.uniform1f(u.flutes, Math.max(14, Math.round(cssW / 20)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("deviceorientation", onOrientation);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
