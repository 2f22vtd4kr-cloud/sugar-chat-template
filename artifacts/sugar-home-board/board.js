(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ── Phone scale ─────────────────────────────────────────── */
  const wrap = $(".phone-wrap");
  new ResizeObserver(() => wrap.style.setProperty("--s", Math.min(1, wrap.clientWidth / 390))).observe(wrap);

  /* ── The pane: the age gate's fluted glass shader, ported 1:1
        plus one uniform (uSettle) so it can live on as the home band,
        and the edge glow cycles the iris ramp per flute ── */
  const VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";
  const FRAG = `
precision highp float;
uniform sampler2D uTex;uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;uniform vec2 uLight;
uniform float uLens;uniform float uReveal;uniform float uExit;uniform float uFlutes;uniform float uTexAspect;uniform float uSettle;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(hash2(i),hash2(i+vec2(1.0,0.0)),f.x),mix(hash2(i+vec2(0.0,1.0)),hash2(i+vec2(1.0,1.0)),f.x),f.y);}
vec2 coverUv(vec2 uv){float a=uRes.x/uRes.y;vec2 s=a>uTexAspect?vec2(1.0,uTexAspect/a):vec2(a/uTexAspect,1.0);return (uv-0.5)*s+0.5;}
vec3 scene(vec2 uv){return texture2D(uTex,clamp(coverUv(uv),0.002,0.998)).rgb;}
vec3 iris(float k){float s=fract(k)*4.0;vec3 lilac=vec3(0.55,0.49,0.96);vec3 rose=vec3(1.0,0.48,0.71);vec3 sun=vec3(1.0,0.83,0.42);vec3 mint=vec3(0.62,0.97,0.79);
 return s<1.0?mix(rose,sun,s):s<2.0?mix(sun,mint,s-1.0):s<3.0?mix(mint,lilac,s-2.0):mix(lilac,rose,s-3.0);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.0-uv.y;float aspect=uRes.x/uRes.y;float t=uTime;
 vec2 d=uv-uPointer;d.y/=aspect;float r=length(d);float lens=1.0-smoothstep(0.0,0.46,r);lens*=lens*uLens;
 vec2 guv=uv-(uv-uPointer)*lens*0.10;
 float fxp=guv.x*uFlutes;float id=floor(fxp);float fx=fract(fxp);float h=hash(id+3.0);float h2=hash(id*1.7+11.0);
 float n=fx-0.5;float curve=n*(1.0+1.6*n*n);
 vec2 par=(uPointer-0.5)*vec2(-0.030,-0.018);
 vec2 sway=vec2(sin(guv.y*3.1+t*0.42)*0.0050+sin(guv.y*7.3-t*0.31)*0.0022,sin(guv.x*2.3+t*0.27)*0.0040);
 float breathe=1.0+sin(t*0.55)*0.006;
 float frost=mix(3.4,1.0,uReveal)+uExit*2.5+uSettle*1.4;
 float refr=(1.1+h*1.0)*frost/uFlutes;
 vec2 base=vec2((id+0.5)/uFlutes,guv.y);base=(base-0.5)/breathe+0.5+par+sway;base.y+=(h2-0.5)*0.010;
 base.y=mix(base.y,base.y*0.55+0.12,uSettle);
 vec3 col=vec3(0.0);float wsum=0.0;
 for(int i=-3;i<=3;i++){float o=float(i)/3.0;float w=1.0-0.45*abs(o);vec2 p=base+vec2(curve*refr+o*refr*0.42,o*0.004*frost);col+=scene(p)*w;wsum+=w;}
 col/=wsum;float lum=dot(col,vec3(0.60,0.30,0.10));
 col=pow(col,vec3(1.22,1.50,1.50));col*=vec3(1.42,1.05,1.05);col+=vec3(0.50,0.10,0.035)*pow(lum,2.6);
 float seam=smoothstep(0.0,0.085,fx)*(1.0-smoothstep(0.93,1.0,fx));col*=mix(0.30,1.0,seam);
 col*=0.80+0.34*h*(0.5+lum);col*=1.0-0.34*smoothstep(0.05,0.5,abs(n))*(1.0-lum);
 vec2 ld=(uv-uLight)*vec2(aspect,1.0);float lightFall=exp(-dot(ld,ld)*2.4);
 float side=clamp((uLight.x-uv.x)*2.2,-0.42,0.42);float rib=exp(-pow((n-side)*6.5,2.0));
 float edge=exp(-pow((fx-0.085)*26.0,2.0))+0.6*exp(-pow((fx-0.925)*30.0,2.0));
 float streak=0.55+0.45*noise(vec2(id*3.7,guv.y*5.0-t*0.05));
 float flow=noise(vec2(id*9.1,guv.y*2.6-t*(0.10+0.14*h2)));flow=smoothstep(0.52,0.92,flow);
 vec3 hot=iris(h2*0.8+id*0.13);
 col+=hot*edge*streak*(0.10+0.95*lum*lum+0.30*lightFall)*(0.45+0.75*h2);
 col+=hot*rib*(0.035+0.30*lightFall)*(0.35+lum);
 col+=hot*flow*edge*0.30*(0.25+lum);col+=vec3(0.55,0.05,0.04)*flow*0.05;
 float glint=exp(-pow((fx-0.085)*60.0,2.0));col+=vec3(1.0,0.78,0.68)*glint*streak*(0.55*lum*lum*lum+0.22*lightFall*lum);
 vec2 vq=uv-vec2(0.5,mix(0.5,0.16,uSettle));col*=1.0-dot(vq,vq)*mix(0.95,1.6,uSettle);
 col*=mix(0.80,1.0,smoothstep(0.0,0.16,uv.y));col*=0.985+0.03*sin(t*0.8);
 col*=mix(0.0,1.0,smoothstep(0.0,0.75,uReveal));col*=mix(1.0,0.74,uSettle);
 col+=vec3(1.0,0.16,0.12)*uExit*uExit*(0.55+0.9*edge+0.5*lum);
 col+=(hash2(gl_FragCoord.xy+fract(t)*91.0)-0.5)*0.05;
 gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;

  const screen = $("#screen");
  const pane = $("#pane");
  const canvas = $("#pane canvas");
  const fallback = $("#pane .pane-fallback");
  fallback.style.backgroundImage = `url(${window.SILHOUETTE})`;

  /* The gate and Home share one pane but not one picture: Home gets its own velvet stage. */
  const PANE_SRC = { gate: window.SILHOUETTE, home: "./img/home-band.png" };
  const paneImages = {};
  let uploadPane = () => {};
  const showPaneImage = (key) => {
    fallback.style.backgroundImage = `url(${PANE_SRC[key]})`;
    const img = paneImages[key];
    if (img?.complete && img.naturalWidth) uploadPane(img);
  };
  const homeImg = new Image();
  homeImg.onload = () => { paneImages.home = homeImg; };
  homeImg.src = PANE_SRC.home;

  const state = { exit: 0, exitT: 0, settle: 0, settleT: 0, reveal: reduced ? 1 : 0 };
  const target = { x: 0.5, y: 0.42, lens: 0 };
  const cur = { x: 0.5, y: 0.42, lens: 0, lx: 0.62, ly: 0.3 };
  let lastInput = -1e9;

  screen.addEventListener("pointermove", (e) => {
    const r = screen.getBoundingClientRect();
    target.x = (e.clientX - r.left) / r.width;
    target.y = (e.clientY - r.top) / r.height;
    target.lens = 1;
    lastInput = performance.now();
  });
  screen.addEventListener("pointerleave", () => { target.lens = 0; });

  (function initGL() {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    } catch (err) { console.warn("[board] WebGL fallback", err); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uTime", "uPointer", "uLight", "uLens", "uReveal", "uExit", "uFlutes", "uTexAspect", "uSettle"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));

    let flutes = 40;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(370 * dpr);
      canvas.height = Math.round(824 * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      flutes = Math.round(Math.max(14, 370 / 25.3));
    };
    resize();

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) raf = requestAnimationFrame(frame); }).observe(screen);

    let raf = 0, start = 0, prev = 0;
    const frame = (now) => {
      if (!start) { start = now; prev = now; }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - start) / 1000;
      const idle = now - lastInput > 2600;
      const ix = reduced ? 0.62 : 0.5 + Math.sin(t * 0.33) * 0.3;
      const iy = reduced ? 0.3 : (state.settle > 0.5 ? 0.16 : 0.4) + Math.sin(t * 0.21 + 1.3) * (state.settle > 0.5 ? 0.08 : 0.24);
      const tx = reduced || idle ? ix : target.x;
      const ty = reduced || idle ? iy : target.y;
      const tl = reduced ? 0 : idle ? 0.55 : Math.max(target.lens, 0.55);
      const k = 1 - Math.exp(-dt * (idle ? 1.6 : 7));
      cur.x += (tx - cur.x) * k; cur.y += (ty - cur.y) * k;
      cur.lens += (tl - cur.lens) * (1 - Math.exp(-dt * 4));
      const kl = 1 - Math.exp(-dt * 2.2);
      cur.lx += (tx - cur.lx) * kl; cur.ly += (ty - 0.08 - cur.ly) * kl;
      state.reveal += (1 - state.reveal) * (1 - Math.exp(-dt * 1.5));
      state.exit += (state.exitT - state.exit) * (1 - Math.exp(-dt * (state.exitT ? 3.2 : 2.4)));
      state.settle += (state.settleT - state.settle) * (1 - Math.exp(-dt * 3.6));

      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, reduced ? 0 : t);
      gl.uniform2f(U.uPointer, cur.x, cur.y);
      gl.uniform2f(U.uLight, cur.lx, cur.ly);
      gl.uniform1f(U.uLens, reduced ? 0 : cur.lens * (1 - state.settle * 0.5));
      gl.uniform1f(U.uReveal, state.reveal);
      gl.uniform1f(U.uExit, state.exit);
      gl.uniform1f(U.uFlutes, flutes);
      gl.uniform1f(U.uSettle, state.settle);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible) raf = requestAnimationFrame(frame);
    };

    uploadPane = (image) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.uniform1f(U.uTexAspect, image.naturalWidth / image.naturalHeight);
    };
    const img = new Image();
    img.onload = () => {
      paneImages.gate = img;
      uploadPane(img);
      pane.classList.add("is-live");
      raf = requestAnimationFrame(frame);
    };
    img.src = PANE_SRC.gate;
  })();

  /* ── Liquid glass (Glisse-style refraction via SVG displacement) ── */
  const ua = navigator.userAgent;
  const canRefract = /Chrome\//.test(ua) && !/Firefox/.test(ua);
  const glass = { depth: 48, bend: 1.7, dispersion: 1.4, frost: 0.6 };
  const svgDefs = $("#glass-defs");

  function displacementMap(w, h, r, bezel, bend) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    const im = ctx.createImageData(w, h);
    const hx = w / 2, hy = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - hx, py = y + 0.5 - hy;
        const qx = Math.abs(px) - (hx - r), qy = Math.abs(py) - (hy - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
        const inside = -dist;
        let dx = 0, dy = 0;
        if (inside >= 0 && inside < bezel) {
          let nx, ny;
          if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; }
          else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
          nx *= Math.sign(px) || 1; ny *= Math.sign(py) || 1;
          const mag = Math.pow(1 - inside / bezel, bend);
          dx = -nx * mag; dy = -ny * mag;
        }
        const i = (y * w + x) * 4;
        im.data[i] = 128 + dx * 127;
        im.data[i + 1] = 128 + dy * 127;
        im.data[i + 2] = 128;
        im.data[i + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    return c.toDataURL();
  }

  const NS = "http://www.w3.org/2000/svg";
  function buildFilter(id, w, h, r) {
    let f = document.getElementById(id);
    if (f) f.remove();
    f = document.createElementNS(NS, "filter");
    f.setAttribute("id", id);
    f.setAttribute("x", "0"); f.setAttribute("y", "0");
    f.setAttribute("width", "100%"); f.setAttribute("height", "100%");
    f.setAttribute("color-interpolation-filters", "sRGB");
    const map = displacementMap(w, h, r, Math.min(h / 2, 10 + glass.depth * 0.22), glass.bend);
    const s = glass.depth, d = glass.dispersion * 4;
    const ch = (m) => ({ r: "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", g: "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", b: "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" })[m];
    f.innerHTML = `
      <feGaussianBlur in="SourceGraphic" stdDeviation="${glass.frost}" result="src"/>
      <feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="src" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="dR"/>
      <feColorMatrix in="dR" type="matrix" values="${ch("r")}" result="cR"/>
      <feDisplacementMap in="src" in2="map" scale="${s + d}" xChannelSelector="R" yChannelSelector="G" result="dG"/>
      <feColorMatrix in="dG" type="matrix" values="${ch("g")}" result="cG"/>
      <feDisplacementMap in="src" in2="map" scale="${s + d * 2}" xChannelSelector="R" yChannelSelector="G" result="dB"/>
      <feColorMatrix in="dB" type="matrix" values="${ch("b")}" result="cB"/>
      <feBlend in="cR" in2="cG" mode="screen" result="rg"/>
      <feBlend in="rg" in2="cB" mode="screen" result="rgb"/>
      <feColorMatrix in="rgb" type="saturate" values="1.35"/>`;
    svgDefs.appendChild(f);
  }

  const glassEls = [];
  function registerGlass(el, id) { glassEls.push({ el, id }); }
  function applyGlass() {
    glassEls.forEach(({ el, id }) => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const r = Math.min(h / 2, parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2);
      if (canRefract) {
        buildFilter(id, w, h, r);
        el.style.backdropFilter = `url(#${id})`;
      } else {
        el.style.backdropFilter = `blur(${10 + glass.frost * 2}px) saturate(170%)`;
        el.style.webkitBackdropFilter = el.style.backdropFilter;
      }
    });
  }

  /* ── Transition: YES → home ─────────────────────────────── */
  const timeline = $(".timeline");
  const steps = $$(".step", timeline);
  const home = $("#home");
  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  function markStep(i) {
    steps.forEach((s, j) => { s.classList.toggle("is-now", j === i); s.classList.toggle("is-done", j < i); });
  }

  function confirmAge() {
    if (screen.classList.contains("is-leaving") || screen.classList.contains("is-home")) return;
    clearTimers();
    try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("medium"); } catch (_) {}
    timeline.classList.add("is-playing");
    markStep(0);
    screen.classList.add("is-leaving");
    state.exitT = 1;
    const T = reduced ? 350 : 950;
    at(T, () => {
      markStep(1);
      screen.classList.remove("is-leaving");
      screen.classList.add("is-home");
      state.exitT = 0;
      state.settleT = 1;
      applyGlass();
      showPaneImage("home");
    });
    at(T + 40, () => markStep(2));
    at(T + 380, () => markStep(3));
    at(T + 480, () => markStep(4));
    at(T + 1180, () => markStep(5));
    at(T + 1530, () => markStep(6));
    at(T + 2400, () => markStep(7));
    at(T + 4200, () => { timeline.classList.remove("is-playing"); steps.forEach((s) => s.classList.remove("is-now", "is-done")); });
  }

  function resetToGate() {
    clearTimers();
    timeline.classList.remove("is-playing");
    steps.forEach((s) => s.classList.remove("is-now", "is-done"));
    screen.classList.remove("is-home", "is-leaving", "is-instant", "is-scrolled");
    home.scrollTop = 0;
    pane.style.transform = "";
    showPaneImage("gate");
    state.exitT = 0; state.exit = 0; state.settleT = 0; state.settle = 0; state.reveal = reduced ? 1 : 0;
    void screen.offsetWidth;
  }

  function skipToHome() {
    resetToGate();
    screen.classList.add("is-instant", "is-home");
    state.settleT = 1; state.settle = 1; state.reveal = 1;
    applyGlass();
    showPaneImage("home");
  }

  $(".yes").addEventListener("click", confirmAge);
  $("#replay").addEventListener("click", () => { resetToGate(); });
  $("#skip").addEventListener("click", skipToHome);

  home.addEventListener("scroll", () => {
    const y = home.scrollTop;
    screen.classList.toggle("is-scrolled", y > 24);
    pane.style.transform = `translate3d(0, ${-Math.min(y * 0.4, 220)}px, 0)`;
  }, { passive: true });

  /* ── Deck ────────────────────────────────────────────────── */
  const people = {
    raven: { head: "Raven is still up", sub: "Replied <b>12 min ago</b> · 3 unread", cta: "Continue" },
    elena: { head: "Elena is waiting", sub: "Last seen <b>40 min ago</b>", cta: "Continue" },
    hana: { head: "Hana wrote back", sub: "<b>1 new</b> message", cta: "Continue" },
    lilith: { head: "Lilith is awake", sub: "You haven't talked yet", cta: "Start chat" },
    victoria: { head: "Victoria has a minute", sub: "Online now", cta: "Start chat" },
  };
  const deck = $(".deck");
  const cards = $$(".deck-card", deck);
  const dots = $$(".deck-dots i");
  const headline = $(".headline");
  const headSub = $(".headline-sub");
  let order = cards.map((_, i) => i);

  function pose(p) {
    if (p === 0) return { t: "translate3d(0,0,0)", f: "none", o: 1 };
    const x = 22 * p + 8, s = 1 - p * 0.055, rot = p * 1.6;
    return { t: `translate3d(${x}px, ${p * 4}px, ${-p * 40}px) rotate(${rot}deg) scale(${s})`, f: `brightness(${1 - p * 0.24}) blur(${p * 1.1}px)`, o: p > 3 ? 0 : 1 };
  }
  function layout() {
    order.forEach((ci, p) => {
      const c = cards[ci], ps = pose(p);
      c.style.transform = ps.t; c.style.filter = ps.f; c.style.opacity = ps.o;
      c.style.zIndex = 20 - p;
      c.tabIndex = p === 0 ? 0 : -1;
      c.setAttribute("aria-hidden", p === 0 ? "false" : "true");
    });
    const front = cards[order[0]];
    dots.forEach((d, i) => d.classList.toggle("on", i === order[0]));
    $(".deck-count").textContent = `${order[0] + 1} of ${cards.length}`;
    const info = people[front.dataset.id];
    if (headline.textContent !== info.head) {
      headline.classList.add("is-swapping"); headSub.classList.add("is-swapping");
      setTimeout(() => {
        headline.textContent = info.head; headSub.innerHTML = info.sub;
        headline.classList.remove("is-swapping"); headSub.classList.remove("is-swapping");
      }, 90);
    }
  }

  function advance(dir = -1) {
    const front = cards[order[0]];
    front.classList.add("is-thrown");
    front.style.transform = `translate3d(${dir * 440}px, -20px, 0) rotate(${dir * 16}deg)`;
    front.style.opacity = 0;
    setTimeout(() => {
      front.classList.remove("is-thrown");
      front.classList.add("is-dragging");
      order.push(order.shift());
      const p = order.length - 1, ps = pose(p);
      front.style.transform = ps.t; front.style.filter = ps.f; front.style.opacity = 0;
      void front.offsetWidth;
      front.classList.remove("is-dragging");
      layout();
    }, reduced ? 1 : 320);
  }

  let drag = null;
  deck.addEventListener("pointerdown", (e) => {
    const c = e.target.closest(".deck-card");
    if (!c || c !== cards[order[0]] || e.target.closest("button")) return;
    drag = { c, x0: e.clientX, dx: 0, id: e.pointerId };
    c.setPointerCapture(e.pointerId);
    c.classList.add("is-dragging");
  });
  deck.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const s = parseFloat(getComputedStyle(wrap).getPropertyValue("--s")) || 1;
    drag.dx = (e.clientX - drag.x0) / s;
    drag.c.style.transform = `translate3d(${drag.dx}px, 0, 0) rotate(${drag.dx * 0.05}deg)`;
  });
  const endDrag = () => {
    if (!drag) return;
    const { c, dx } = drag;
    c.classList.remove("is-dragging");
    drag = null;
    if (Math.abs(dx) > 80) advance(Math.sign(dx)); else layout();
  };
  deck.addEventListener("pointerup", endDrag);
  deck.addEventListener("pointercancel", endDrag);
  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); advance(e.key === "ArrowLeft" ? -1 : 1); cards[order[0]].focus(); }
  });
  $$(".card-more").forEach((b) => b.addEventListener("click", () => advance(-1)));
  dots.forEach((d, i) => d.addEventListener("click", () => {
    while (order[0] !== i) order.push(order.shift());
    layout();
  }));
  layout();

  /* ── Tab bar ─────────────────────────────────────────────── */
  function wireTabs(bar) {
    const tabs = $$(".tab", bar);
    const drop = $(".tab-drop", bar);
    tabs.forEach((t, i) => t.addEventListener("click", () => {
      tabs.forEach((x) => x.removeAttribute("aria-current"));
      t.setAttribute("aria-current", "page");
      drop.style.transform = `translateX(${i * 100}%)`;
    }));
  }
  wireTabs($(".tabbar"));

  /* ── Glass lab ───────────────────────────────────────────── */
  const labGlass = $(".lab-glass");
  const labStage = $(".lab-stage");
  let lg = { x: 0, y: 0, drag: null };
  labGlass.addEventListener("pointerdown", (e) => {
    lg.drag = { x0: e.clientX - lg.x, y0: e.clientY - lg.y };
    labGlass.setPointerCapture(e.pointerId);
  });
  labGlass.addEventListener("pointermove", (e) => {
    if (!lg.drag) return;
    const r = labStage.getBoundingClientRect();
    const mx = r.width / 2 - 160, my = r.height / 2 - 40;
    lg.x = Math.max(-mx, Math.min(mx, e.clientX - lg.drag.x0));
    lg.y = Math.max(-my, Math.min(my, e.clientY - lg.drag.y0));
    labGlass.style.transform = `translate(${lg.x}px, ${lg.y}px)`;
  });
  labGlass.addEventListener("pointerup", () => (lg.drag = null));

  $$(".slider input").forEach((input) => {
    const out = input.closest(".slider").querySelector("span");
    const update = () => {
      glass[input.name] = parseFloat(input.value);
      out.textContent = parseFloat(input.value).toFixed(input.step.includes(".") ? 2 : 0);
    };
    update();
    input.addEventListener("input", () => { update(); applyGlass(); });
  });
  if (!canRefract) $(".refract-note").hidden = false;

  registerGlass($(".tabbar"), "lg-bar");
  registerGlass($(".credits-pill"), "lg-credits");
  registerGlass(labGlass, "lg-lab");
  (document.fonts?.ready || Promise.resolve()).then(applyGlass);

  /* Every board visit opens on the gate, exactly like the app */
  if (reduced) skipToHome();
})();
