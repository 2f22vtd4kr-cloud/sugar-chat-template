import { useEffect, useRef, useState } from "react";
import "./NsfwModal.css";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline?: () => void;
}

const SILHOUETTE_URL = `${import.meta.env.BASE_URL}age-gate/silhouette.jpg`;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

/**
 * Fluted liquid glass.
 * The silhouette lives behind a pane of ribbed glass: every flute is a
 * cylindrical lens that refracts the scene, catches a moving key light on its
 * shoulder and carries a slow film of liquid running down it. A soft liquid
 * lens follows the pointer and bends the flutes around it.
 */
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;   // 0..1, y down
uniform vec2 uLight;     // 0..1, y down
uniform float uLens;     // 0..1 pointer lens strength
uniform float uReveal;   // 0..1 intro
uniform float uExit;     // 0..1 confirm transition
uniform float uFlutes;   // flute count across the width
uniform float uTexAspect;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
             mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}

// "cover" fit of the silhouette, anchored so the figure stays centred
vec2 coverUv(vec2 uv) {
  float a = uRes.x / uRes.y;
  vec2 s = a > uTexAspect ? vec2(1.0, uTexAspect / a) : vec2(a / uTexAspect, 1.0);
  return (uv - 0.5) * s + 0.5;
}

vec3 scene(vec2 uv) {
  return texture2D(uTex, clamp(coverUv(uv), 0.002, 0.998)).rgb;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1.0 - uv.y;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // ── liquid lens under the pointer ─────────────────────────────
  vec2 d = uv - uPointer;
  d.y /= aspect;                                       // measured in screen widths
  float r = length(d);
  float lensR = 0.46;
  float lens = 1.0 - smoothstep(0.0, lensR, r);
  lens *= lens * uLens;                                // broad, soft refraction with no visible lens boundary
  vec2 guv = uv - (uv - uPointer) * lens * 0.10;       // bends the flutes themselves

  // ── flute geometry ────────────────────────────────────────────
  float fxp = guv.x * uFlutes;
  float id = floor(fxp);
  float fx = fract(fxp);
  float h = hash(id + 3.0);
  float h2 = hash(id * 1.7 + 11.0);
  float n = fx - 0.5;                                  // -0.5..0.5 across one flute
  float curve = n * (1.0 + 1.6 * n * n);               // steeper towards the shoulders

  // ── what is behind the glass ──────────────────────────────────
  vec2 par = (uPointer - 0.5) * vec2(-0.030, -0.018);  // depth parallax
  vec2 sway = vec2(
    sin(guv.y * 3.1 + t * 0.42) * 0.0050 + sin(guv.y * 7.3 - t * 0.31) * 0.0022,
    sin(guv.x * 2.3 + t * 0.27) * 0.0040
  );
  float breathe = 1.0 + sin(t * 0.55) * 0.006;
  float frost = mix(3.4, 1.0, uReveal) + uExit * 2.5;
  float refr = (1.1 + h * 1.0) * frost / uFlutes;     // each flute smears the scene sideways
  vec2 base = vec2((id + 0.5) / uFlutes, guv.y);
  base = (base - 0.5) / breathe + 0.5 + par + sway;
  base.y += (h2 - 0.5) * 0.010;

  vec3 col = vec3(0.0);
  float wsum = 0.0;
  for (int i = -3; i <= 3; i++) {
    float o = float(i) / 3.0;
    float w = 1.0 - 0.45 * abs(o);
    vec2 p = base + vec2(curve * refr + o * refr * 0.42, o * 0.004 * frost);
    col += scene(p) * w;
    wsum += w;
  }
  col /= wsum;
  float lum = dot(col, vec3(0.60, 0.30, 0.10));

  // ── grade: deeper blacks, hotter reds ─────────────────────────
  col = pow(col, vec3(1.22, 1.50, 1.50));
  col *= vec3(1.42, 1.05, 1.05);
  col += vec3(0.50, 0.10, 0.035) * pow(lum, 2.6);      // ember bloom in the lit glass

  // ── glass body ────────────────────────────────────────────────
  float seam = smoothstep(0.0, 0.085, fx) * (1.0 - smoothstep(0.93, 1.0, fx));
  col *= mix(0.30, 1.0, seam);                          // groove between flutes
  col *= 0.80 + 0.34 * h * (0.5 + lum);                // uneven pane density
  col *= 1.0 - 0.34 * smoothstep(0.05, 0.5, abs(n)) * (1.0 - lum);

  // key light travelling over the ribs
  vec2 ld = (uv - uLight) * vec2(aspect, 1.0);
  float lightFall = exp(-dot(ld, ld) * 2.4);
  float side = clamp((uLight.x - uv.x) * 2.2, -0.42, 0.42);
  float rib = exp(-pow((n - side) * 6.5, 2.0));
  float edge = exp(-pow((fx - 0.085) * 26.0, 2.0)) + 0.6 * exp(-pow((fx - 0.925) * 30.0, 2.0));
  float streak = 0.55 + 0.45 * noise(vec2(id * 3.7, guv.y * 5.0 - t * 0.05));

  // film of liquid sliding down each flute
  float flow = noise(vec2(id * 9.1, guv.y * 2.6 - t * (0.10 + 0.14 * h2)));
  flow = smoothstep(0.52, 0.92, flow);

  vec3 hot = vec3(1.0, 0.30, 0.20);
  col += hot * edge * streak * (0.10 + 0.95 * lum * lum + 0.30 * lightFall) * (0.45 + 0.75 * h2);
  col += hot * rib * (0.035 + 0.30 * lightFall) * (0.35 + lum);
  col += vec3(1.0, 0.42, 0.32) * flow * edge * 0.30 * (0.25 + lum);
  col += vec3(0.55, 0.05, 0.04) * flow * 0.05;
  // hairline glints: the polished lip of each flute goes white-hot in the light
  float glint = exp(-pow((fx - 0.085) * 60.0, 2.0));
  col += vec3(1.0, 0.78, 0.68) * glint * streak * (0.55 * lum * lum * lum + 0.22 * lightFall * lum);

  // The lens only refracts the flutes. No rim, highlight, bloom or circular
  // brightness lift: the moving orb itself must remain completely invisible.

  // ── finish ────────────────────────────────────────────────────
  vec2 vq = uv - 0.5;
  col *= 1.0 - dot(vq, vq) * 0.95;                      // vignette
  col *= mix(0.80, 1.0, smoothstep(0.0, 0.16, uv.y));   // settle the top edge
  col *= 0.985 + 0.03 * sin(t * 0.8);                   // slow pulse
  col *= mix(0.0, 1.0, smoothstep(0.0, 0.75, uReveal));
  col += vec3(1.0, 0.16, 0.12) * uExit * uExit * (0.55 + 0.9 * edge + 0.5 * lum);
  col += (hash2(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.028; // film grain

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log ?? "shader compile failed");
  }
  return s;
}

export function NsfwModal({ onConfirm }: NsfwModalProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exitRef = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return; // CSS fallback stays visible

    let raf = 0;
    let disposed = false;
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link failed");
    } catch (err) {
      console.warn("[AgeGate] WebGL unavailable, using static glass", err);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const U = {
      res: u("uRes"), time: u("uTime"), pointer: u("uPointer"), light: u("uLight"),
      lens: u("uLens"), reveal: u("uReveal"), exit: u("uExit"), flutes: u("uFlutes"),
      texAspect: u("uTexAspect"),
    };

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // pointer state — target vs eased
    const target = { x: 0.5, y: 0.42, lens: 0 };
    const cur = { x: 0.5, y: 0.42, lens: 0, lx: 0.62, ly: 0.3 };
    let lastInput = -1e9;
    let reveal = reduced ? 1 : 0;
    let exit = 0;
    let start = 0;
    let prev = 0;
    let flutes = 40;
    let renderFrame: ((now: number) => void) | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = root.clientWidth, h = root.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      // 15% wider flutes than the previous 46 / 22px treatment.
      flutes = Math.round(Math.max(40, w / 25.3));
      if (reduced && renderFrame) renderFrame(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    resize();

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = (e.clientY - r.top) / r.height;
      target.lens = 1;
      lastInput = performance.now();
      root.style.setProperty("--px", (target.x - 0.5).toFixed(4));
      root.style.setProperty("--py", (target.y - 0.5).toFixed(4));
    };
    const onLeave = () => {
      target.lens = 0;
      root.style.setProperty("--px", "0");
      root.style.setProperty("--py", "0");
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onMove);
    root.addEventListener("pointerup", onLeave);
    root.addEventListener("pointercancel", onLeave);
    root.addEventListener("pointerleave", onLeave);

    const frame = (now: number) => {
      if (disposed) return;
      if (!start) { start = now; prev = now; }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - start) / 1000;

      // idle: the light and the lens drift on their own
      const idle = now - lastInput > 2600;
      const ix = reduced ? 0.62 : 0.5 + Math.sin(t * 0.33) * 0.30;
      const iy = reduced ? 0.30 : 0.40 + Math.sin(t * 0.21 + 1.3) * 0.24;
      const tx = reduced ? ix : idle ? ix : target.x;
      const ty = reduced ? iy : idle ? iy : target.y;
      const tl = reduced ? 0 : idle ? 0.55 : Math.max(target.lens, 0.55);

      const k = 1 - Math.exp(-dt * (idle ? 1.6 : 7));
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      cur.lens += (tl - cur.lens) * (1 - Math.exp(-dt * 4));
      const kl = 1 - Math.exp(-dt * 2.2);          // light trails the finger
      cur.lx += (tx - cur.lx) * kl;
      cur.ly += (ty - 0.08 - cur.ly) * kl;

      reveal += (1 - reveal) * (1 - Math.exp(-dt * 1.5));
      if (exitRef.current) exit += (1 - exit) * (1 - Math.exp(-dt * 3.2));

      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, reduced ? 0 : t);
      gl.uniform2f(U.pointer, cur.x, cur.y);
      gl.uniform2f(U.light, cur.lx, cur.ly);
      gl.uniform1f(U.lens, reduced ? 0 : cur.lens);
      gl.uniform1f(U.reveal, reveal);
      gl.uniform1f(U.exit, exit);
      gl.uniform1f(U.flutes, flutes);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced) raf = requestAnimationFrame(frame);
    };

    renderFrame = frame;

    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform1f(U.texAspect, img.naturalWidth / img.naturalHeight);
      setGlReady(true);
      if (reduced) frame(performance.now());
      else raf = requestAnimationFrame(frame);
    };
    img.src = SILHOUETTE_URL;

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onMove);
      root.removeEventListener("pointerup", onLeave);
      root.removeEventListener("pointercancel", onLeave);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const handleConfirm = async () => {
    if (leaving) return;
    setLeaving(true);
    exitRef.current = true;
    try {
      (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("medium");
    } catch { /* haptics are optional */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // onConfirm dismisses the gate, so it only runs once the exit has played
    try {
      await new Promise((r) => setTimeout(r, reduced ? 350 : 950));
      await onConfirm();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
      setLeaving(false);
      exitRef.current = false;
    } finally {
      // if the gate is still mounted the confirmation did not go through
      exitRef.current = false;
      setLeaving(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`age-gate${glReady ? " is-live" : ""}${leaving ? " is-leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="age-gate__fallback" style={{ backgroundImage: `url(${SILHOUETTE_URL})` }} aria-hidden="true" />
      <canvas ref={canvasRef} className="age-gate__canvas" aria-hidden="true" />

      <div className="age-gate__stage">
        <h1 id="age-gate-title" className="age-gate__title">
          <span className="age-gate__line age-gate__line--sm">ARE</span>
          <span className="age-gate__line age-gate__line--sm">YOU</span>
          <span className="age-gate__line age-gate__line--lg">18+?</span>
        </h1>
        <button type="button" className="age-gate__yes" onClick={handleConfirm} disabled={leaving}>
          YES
        </button>
        <p className="age-gate__legal">
          Fictional AI companions, not real people. By entering, you confirm you are 18+ (or meet the higher local age of majority) and agree to our <a href={`${import.meta.env.BASE_URL}legal/terms`}>Terms</a> and <a href={`${import.meta.env.BASE_URL}legal/acceptable-use`}>Acceptable Use Policy</a>. <a href={`${import.meta.env.BASE_URL}legal/privacy`}>Privacy</a> · <a href={`${import.meta.env.BASE_URL}legal/ai`}>AI notice</a>.
        </p>
        {error && <p className="age-gate__error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
