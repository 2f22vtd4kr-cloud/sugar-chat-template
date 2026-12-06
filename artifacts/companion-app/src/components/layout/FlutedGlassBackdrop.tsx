import { useEffect, useRef } from "react";

const vertexShader = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const fragmentShader = `
precision mediump float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uLightTheme;
uniform float uRedTheme;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  uv.y = 1.0 - uv.y;
  float t = uTime;
  float aspect = uResolution.x / uResolution.y;

  // A slow, small warp keeps the vertical glass ribs from reading as a flat pattern.
  vec2 warped = uv;
  warped.x += sin(uv.y * 4.2 + t * 0.11) * 0.008;
  warped.x += sin(uv.y * 10.0 - t * 0.075) * 0.0025;
  warped.y += sin(uv.x * 3.0 - t * 0.09) * 0.003;

  float flutes = clamp(uResolution.x / 25.0, 36.0, 60.0);
  float flutePosition = warped.x * flutes;
  float fluteId = floor(flutePosition);
  float across = fract(flutePosition) - 0.5;
  float fluteVariation = hash(vec2(fluteId, 2.0));
  float convex = 0.5 + 0.5 * cos(across * 3.14159265);
  float seam = smoothstep(0.42, 0.5, abs(across));

  // Two broad colored sources drift behind the glass like moving backlights.
  vec2 rubyLight = vec2(0.5 + sin(t * 0.18) * 0.28, 0.43 + cos(t * 0.13) * 0.23);
  vec2 roseLight = vec2(0.48 + cos(t * 0.14 + 1.8) * 0.34, 0.66 + sin(t * 0.16 + 0.8) * 0.19);
  vec2 rubyDelta = (uv - rubyLight) * vec2(aspect, 1.0);
  vec2 roseDelta = (uv - roseLight) * vec2(aspect, 1.0);
  vec2 rubyShape = rubyDelta * vec2(1.7, 2.3);
  vec2 roseShape = roseDelta * vec2(1.35, 2.0);
  float ruby = exp(-dot(rubyShape, rubyShape) * 2.8);
  float rose = exp(-dot(roseShape, roseShape) * 2.7);
  float lightFall = exp(-dot(rubyDelta * vec2(2.0, 1.6), rubyDelta * vec2(2.0, 1.6)) * 2.1);

  float lightSlope = clamp((rubyLight.x - uv.x) * 2.2, -0.42, 0.42);
  float specular = exp(-pow((across - lightSlope) * 6.5, 2.0)) * lightFall;
  float fluteShade = mix(0.92, 1.0, convex) * (1.0 - seam * 0.12);
  float ribShade = mix(fluteShade, 0.99 + convex * 0.01, uLightTheme);
  float movingLight = 0.72 + 0.28 * sin(t * 0.16 + fluteId * 0.11 + uv.y * 2.0);

  vec3 color = mix(vec3(0.012, 0.009, 0.014), vec3(0.985, 0.982, 0.982), uLightTheme);
  // The red theme base matches the sampled reference screen: RGB(153, 1, 1) / #990101.
  color = mix(color, vec3(0.60, 0.0039, 0.0039), uRedTheme);
  vec3 rubyTint = mix(vec3(0.24, 0.012, 0.055), vec3(0.075, 0.018, 0.03), uLightTheme);
  rubyTint = mix(rubyTint, vec3(0.95, 0.035, 0.055), uRedTheme);
  color += rubyTint * ruby;
  vec3 roseTint = mix(vec3(0.19, 0.018, 0.075), vec3(0.06, 0.019, 0.032), uLightTheme);
  roseTint = mix(roseTint, vec3(1.0, 0.22, 0.38), uRedTheme);
  color += roseTint * rose;
  color += mix(vec3(0.018, 0.003, 0.012), vec3(0.025, 0.008, 0.015), uLightTheme) * (0.5 + 0.5 * sin(uv.y * 5.2 - t * 0.1));
  color *= ribShade * (0.97 + fluteVariation * 0.045);
  vec3 specularTint = mix(vec3(0.2, 0.032, 0.06), vec3(0.68, 0.39, 0.48), uLightTheme);
  specularTint = mix(specularTint, vec3(1.0, 0.72, 0.72), uRedTheme);
  color += specularTint * specular * (0.12 + ruby * 0.42 + rose * 0.18) * movingLight;
  vec3 edgeTint = mix(vec3(0.035, 0.008, 0.02), vec3(0.06, 0.018, 0.032), uLightTheme);
  edgeTint = mix(edgeTint, vec3(0.30, 0.008, 0.025), uRedTheme);
  color += edgeTint * convex * (ruby * 0.3 + rose * 0.22);

  // Fine caustic streaks follow the drifting highlights rather than a permanent glow.
  float causticWave = 0.5 + 0.5 * sin(uv.x * 22.0 + sin(uv.y * 8.0 + t * 0.19) * 2.2 - t * 0.13);
  float caustic = smoothstep(0.72, 0.98, causticWave) * (ruby * 0.58 + rose * 0.42);
  color += mix(vec3(0.16, 0.025, 0.045), vec3(0.98, 0.55, 0.60), max(uLightTheme, uRedTheme)) * caustic * 0.075;

  float vignette = 1.0 - smoothstep(0.25, 0.82, length((uv - 0.5) * vec2(0.9, 0.75)));
  color *= mix(0.76 + vignette * 0.24, 0.93 + vignette * 0.07, uLightTheme);
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create glass shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message =
      gl.getShaderInfoLog(shader) ?? "Glass shader compilation failed";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

export function FlutedGlassBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!context) return;

    const gl = context;
    let program: WebGLProgram | null = null;
    let frameId = 0;
    let startTime = 0;
    let hiddenAt = 0;
    let pageVisible = document.visibilityState !== "hidden";
    let disposed = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    try {
      program = gl.createProgram();
      if (!program) throw new Error("Unable to create glass program");
      gl.attachShader(
        program,
        compileShader(gl, gl.VERTEX_SHADER, vertexShader),
      );
      gl.attachShader(
        program,
        compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader),
      );
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(
          gl.getProgramInfoLog(program) ?? "Glass program link failed",
        );
      }
    } catch (error) {
      console.warn(
        "[GlassBackdrop] WebGL unavailable; using CSS fallback",
        error,
      );
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "uResolution");
    const timeLocation = gl.getUniformLocation(program, "uTime");
    const themeLocation = gl.getUniformLocation(program, "uLightTheme");
    const redThemeLocation = gl.getUniformLocation(program, "uRedTheme");
    let lightTheme =
      document.documentElement.dataset.sugarTheme === "white"
        ? 1
        : document.documentElement.classList.contains("light")
          ? 1
          : 0;
    let redTheme =
      document.documentElement.dataset.sugarTheme === "red" ? 1 : 0;

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
      const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      if (reducedMotion.matches && pageVisible) draw(performance.now());
    };

    const draw = (now: number) => {
      if (disposed || !pageVisible) return;
      if (!startTime) startTime = now;
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(
        timeLocation,
        reducedMotion.matches ? 0 : (now - startTime) / 1000,
      );
      gl.uniform1f(themeLocation, lightTheme);
      gl.uniform1f(redThemeLocation, redTheme);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.classList.add("is-ready");
      if (!reducedMotion.matches && pageVisible)
        frameId = requestAnimationFrame(draw);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      const root = document.documentElement;
      lightTheme =
        root.dataset.sugarTheme === "white" ||
        (!root.dataset.sugarTheme && root.classList.contains("light"))
          ? 1
          : 0;
      redTheme = root.dataset.sugarTheme === "red" ? 1 : 0;
      if (reducedMotion.matches) draw(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-sugar-theme"],
    });
    resize();
    if (pageVisible) {
      if (reducedMotion.matches) draw(performance.now());
      else frameId = requestAnimationFrame(draw);
    }

    const onMotionChange = () => {
      cancelAnimationFrame(frameId);
      if (!pageVisible) return;
      if (reducedMotion.matches) draw(performance.now());
      else frameId = requestAnimationFrame(draw);
    };
    const onVisibilityChange = () => {
      const visible = document.visibilityState !== "hidden";
      if (visible === pageVisible) return;
      pageVisible = visible;
      cancelAnimationFrame(frameId);
      if (!visible) {
        hiddenAt = performance.now();
        return;
      }
      if (hiddenAt && startTime) startTime += performance.now() - hiddenAt;
      hiddenAt = 0;
      if (reducedMotion.matches) draw(performance.now());
      else frameId = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="app-glass-backdrop__canvas"
      data-glisse-backdrop=""
      aria-hidden="true"
    />
  );
}
