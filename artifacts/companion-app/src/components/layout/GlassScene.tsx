import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type PointerState = { x: number; y: number; down: boolean };
type FloatKind = "eggplant" | "cuffs" | "heart" | "star" | "rose";

const pieces: Array<{ kind: FloatKind; x: number; y: number; scale: number; phase: number; rotation: number }> = [
  { kind: "eggplant", x: -0.82, y: -0.25, scale: 0.82, phase: 0.2, rotation: -0.28 },
  { kind: "cuffs", x: 0.85, y: -0.2, scale: 0.78, phase: 1.8, rotation: 0.42 },
  { kind: "heart", x: 0.85, y: -0.78, scale: 0.55, phase: 3.1, rotation: 0.2 },
  { kind: "star", x: -0.82, y: -0.78, scale: 0.54, phase: 4.5, rotation: -0.35 },
  { kind: "rose", x: 0.84, y: 0.65, scale: 0.45, phase: 2.4, rotation: -0.1 },
];

function Eggplant() {
  const body = useRef<THREE.Group>(null);
  const points = [
    new THREE.Vector2(0, -0.78), new THREE.Vector2(0.18, -0.76),
    new THREE.Vector2(0.31, -0.6), new THREE.Vector2(0.37, -0.34),
    new THREE.Vector2(0.34, -0.04), new THREE.Vector2(0.26, 0.24),
    new THREE.Vector2(0.14, 0.49), new THREE.Vector2(0.08, 0.69),
    new THREE.Vector2(0.05, 0.77), new THREE.Vector2(0, 0.77),
  ];
  return (
    <group ref={body} rotation={[0.04, 0, -0.04]}>
      <mesh castShadow>
        <latheGeometry args={[points, 48]} />
        <meshPhysicalMaterial color="#a74ce0" roughness={0.23} metalness={0.12} clearcoat={1} clearcoatRoughness={0.12} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.047, 0.075, 0.28, 12]} />
        <meshStandardMaterial color="#df668f" roughness={0.38} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={index} position={[0, 0.64, 0]} rotation={[0.08, (index / 6) * Math.PI * 2, 0.28]}>
          <coneGeometry args={[0.095, 0.44, 5]} />
          <meshPhysicalMaterial color={index % 2 ? "#9b3d7c" : "#d75b9d"} roughness={0.32} clearcoat={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Fuzz() {
  const flecks = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!flecks.current) return;
    const dummy = new THREE.Object3D();
    const count = 252;
    for (let index = 0; index < count; index += 1) {
      const ring = index % 2;
      const angle = (index / count) * Math.PI * 2 * 126;
      const around = (index * 0.61803398875 % 1) * Math.PI * 2;
      const centerX = ring === 0 ? -0.43 : 0.43;
      const radius = 0.35 + Math.cos(around) * 0.105;
      dummy.position.set(centerX + Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(around) * 0.105);
      const size = 0.018 + ((index * 17) % 9) / 650;
      dummy.scale.set(size, size * 1.25, size);
      dummy.rotation.set(angle, around, angle * 0.3);
      dummy.updateMatrix();
      flecks.current.setMatrixAt(index, dummy.matrix);
      flecks.current.setColorAt(index, new THREE.Color(index % 4 === 0 ? "#d479aa" : "#f2d3e7"));
    }
    flecks.current.instanceMatrix.needsUpdate = true;
    if (flecks.current.instanceColor) flecks.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={flecks} args={[undefined, undefined, 252]}>
      <sphereGeometry args={[1, 5, 4]} />
      <meshStandardMaterial roughness={0.92} />
    </instancedMesh>
  );
}

function Cuffs() {
  return (
    <group rotation={[0.42, 0.18, -0.24]}>
      <mesh position={[-0.43, 0, 0]} rotation={[0.5, 0.18, -0.22]}>
        <torusGeometry args={[0.35, 0.11, 16, 48]} />
        <meshPhysicalMaterial color="#e4c5dc" roughness={0.22} metalness={0.35} clearcoat={1} />
      </mesh>
      <mesh position={[0.43, 0, 0]} rotation={[-0.5, -0.18, 0.22]}>
        <torusGeometry args={[0.35, 0.11, 16, 48]} />
        <meshPhysicalMaterial color="#d59aba" roughness={0.22} metalness={0.32} clearcoat={1} />
      </mesh>
      <Fuzz />
      <mesh position={[0, -0.02, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.12, 0.035, 10, 24, Math.PI * 1.45]} />
        <meshStandardMaterial color="#dbc0d5" roughness={0.28} metalness={0.5} />
      </mesh>
    </group>
  );
}

function Heart() {
  return (
    <group rotation={[0, 0, Math.PI]}>
      <mesh>
        <sphereGeometry args={[0.4, 28, 24]} />
        <meshPhysicalMaterial color="#ea5b8d" roughness={0.2} metalness={0.08} clearcoat={1} />
      </mesh>
      <mesh position={[-0.23, 0.18, 0.12]} scale={[0.58, 0.55, 0.54]}>
        <sphereGeometry args={[0.34, 24, 20]} />
        <meshPhysicalMaterial color="#f283a8" roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0.23, 0.18, 0.12]} scale={[0.58, 0.55, 0.54]}>
        <sphereGeometry args={[0.34, 24, 20]} />
        <meshPhysicalMaterial color="#e94783" roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.4, 0.74, 32]} />
        <meshPhysicalMaterial color="#da4f89" roughness={0.24} clearcoat={0.8} />
      </mesh>
    </group>
  );
}

function Rose() {
  return (
    <group>
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={index} rotation={[0.15, 0, (index / 7) * Math.PI * 2]} position={[Math.cos((index / 7) * Math.PI * 2) * 0.11, Math.sin((index / 7) * Math.PI * 2) * 0.11, index % 2 ? 0.03 : -0.02]}>
          <sphereGeometry args={[0.19, 18, 14]} />
          <meshPhysicalMaterial color={index % 2 ? "#ec7aa7" : "#cc4f85"} roughness={0.29} clearcoat={0.75} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.13]}>
        <sphereGeometry args={[0.12, 18, 12]} />
        <meshStandardMaterial color="#f5c6dc" roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.35, -0.05]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.025, 0.55, 8]} />
        <meshStandardMaterial color="#a84778" roughness={0.42} />
      </mesh>
    </group>
  );
}

function Star() {
  return (
    <group>
      <mesh rotation={[0.2, 0.3, 0.2]}>
        <icosahedronGeometry args={[0.39, 1]} />
        <meshPhysicalMaterial color="#94c9dc" roughness={0.16} metalness={0.24} clearcoat={1} />
      </mesh>
      <mesh scale={0.42} rotation={[0.2, 0.3, 0.2]}>
        <icosahedronGeometry args={[0.39, 1]} />
        <meshStandardMaterial color="#d7edf3" roughness={0.22} />
      </mesh>
    </group>
  );
}

function FloatObject({ piece, pointer, reducedMotion }: {
  piece: (typeof pieces)[number];
  pointer: MutableRefObject<PointerState>;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const originX = piece.x * viewport.width;
  const originY = piece.y * viewport.height;
  useFrame(({ clock }, delta) => {
    const node = group.current;
    if (!node) return;
    const targetTime = reducedMotion ? 0 : clock.elapsedTime;
    const pointerX = pointer.current.x * viewport.width / 2;
    const pointerY = pointer.current.y * viewport.height / 2;
    const dx = originX - pointerX;
    const dy = originY - pointerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const range = piece.scale * 1.45;
    const influence = Math.max(0, 1 - distance / range);
    const force = influence * influence * (pointer.current.down ? 0.54 : 0.34);
    const floatX = Math.sin(targetTime * 0.58 + piece.phase) * piece.scale * 0.1;
    const floatY = Math.cos(targetTime * 0.47 + piece.phase) * piece.scale * 0.13;
    const easing = 1 - Math.exp(-delta * 5);
    node.position.x = THREE.MathUtils.damp(node.position.x, originX + floatX + (distance ? dx / distance : 0) * force, 5, delta);
    node.position.y = THREE.MathUtils.damp(node.position.y, originY + floatY + (distance ? dy / distance : 0) * force, 5, delta);
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, influence * -pointer.current.y * 0.22 + Math.sin(targetTime * 0.3 + piece.phase) * 0.045, 4, delta);
    node.rotation.y = THREE.MathUtils.damp(node.rotation.y, influence * pointer.current.x * 0.3 + Math.cos(targetTime * 0.26 + piece.phase) * 0.055, 4, delta);
    node.rotation.z = THREE.MathUtils.damp(node.rotation.z, piece.rotation + Math.sin(targetTime * 0.32 + piece.phase) * 0.055, 4, delta);
    const press = pointer.current.down && influence > 0.1 ? 0.91 : 1;
    const targetScale = piece.scale * (1 + influence * 0.08) * press;
    node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, targetScale, 5, delta));
    void easing;
  });
  return (
    <group ref={group} position={[originX, originY, -2.5]} scale={piece.scale}>
      {piece.kind === "eggplant" && <Eggplant />}
      {piece.kind === "cuffs" && <Cuffs />}
      {piece.kind === "heart" && <Heart />}
      {piece.kind === "rose" && <Rose />}
      {piece.kind === "star" && <Star />}
    </group>
  );
}

function SceneContents({ pointer, reducedMotion }: { pointer: React.MutableRefObject<PointerState>; reducedMotion: boolean }) {
  return (
    <>
      <ambientLight intensity={2.1} />
      <directionalLight position={[-4, 5, 7]} intensity={3.2} color="#fff0f7" />
      <pointLight position={[3, 1, 4]} intensity={25} color="#f16dba" distance={12} />
      <pointLight position={[-4, -3, 3]} intensity={18} color="#83c8df" distance={11} />
      {pieces.map((piece) => <FloatObject key={piece.kind} piece={piece} pointer={pointer} reducedMotion={reducedMotion} />)}
    </>
  );
}

export function GlassScene({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const pointer = useRef<PointerState>({ x: 0, y: 0, down: false });
  const sceneRef = useRef<HTMLDivElement>(null);
  const [webGLAvailable, setWebGLAvailable] = useState(false);

  useEffect(() => {
    const probe = document.createElement("canvas");
    try {
      const context = probe.getContext("webgl", { antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: "low-power" });
      const rendererInfo = context?.getExtension("WEBGL_debug_renderer_info") as { UNMASKED_RENDERER_WEBGL: number } | null;
      const renderer = context && rendererInfo ? String(context.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase() : "";
      const supported = Boolean(context) && !/(llvmpipe|swiftshader|software rasterizer)/.test(renderer);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
      setWebGLAvailable(supported);
    } catch {
      setWebGLAvailable(false);
    }
  }, []);

  useEffect(() => {
    const trackPointer = (event: PointerEvent) => {
      const bounds = sceneRef.current?.getBoundingClientRect();
      pointer.current.x = bounds?.width ? ((event.clientX - bounds.left) / bounds.width) * 2 - 1 : (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = bounds?.height ? 1 - ((event.clientY - bounds.top) / bounds.height) * 2 : 1 - (event.clientY / window.innerHeight) * 2;
      pointer.current.down = event.buttons > 0;
      sceneRef.current?.querySelectorAll<HTMLElement>("[data-glass-piece]").forEach((element) => {
        const rect = element.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - event.clientX;
        const dy = rect.top + rect.height / 2 - event.clientY;
        const distance = Math.hypot(dx, dy);
        const influence = Math.max(0, 1 - distance / 135);
        const force = influence * influence * (event.buttons ? 28 : 19);
        element.style.setProperty("--push-x", `${distance ? (dx / distance) * force : 0}px`);
        element.style.setProperty("--push-y", `${distance ? (dy / distance) * force : 0}px`);
        element.style.setProperty("--tilt-x", `${pointer.current.y * influence * -16}deg`);
        element.style.setProperty("--tilt-y", `${pointer.current.x * influence * 18}deg`);
        element.style.setProperty("--press", event.buttons && influence > 0.08 ? ".93" : "1");
      });
    };
    const releasePointer = () => {
      pointer.current.down = false;
      sceneRef.current?.querySelectorAll<HTMLElement>("[data-glass-piece]").forEach((element) => element.style.setProperty("--press", "1"));
    };
    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("pointerup", releasePointer, { passive: true });
    window.addEventListener("pointercancel", releasePointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("pointerup", releasePointer);
      window.removeEventListener("pointercancel", releasePointer);
    };
  }, []);

  return (
    <div ref={sceneRef} className="glass-scene" aria-hidden="true">
      {webGLAvailable ? <Canvas dpr={[1, 1.35]} camera={{ position: [0, 0, 10], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
        <SceneContents pointer={pointer} reducedMotion={reducedMotion} />
      </Canvas> : pieces.map((piece, index) => (
        <div key={piece.kind} className={`glass-fallback-float glass-fallback-${piece.kind}`} style={{ left: `${50 + piece.x * 50}%`, top: `${50 - piece.y * 50}%`, animationDuration: `${11 + index * 1.7}s`, animationDelay: `${index * -1.9}s` }}>
          <div className={`glass-fallback-object glass-fallback-object-${piece.kind}`} data-glass-piece={piece.kind}>
            {piece.kind === "eggplant" && <span />}
            {piece.kind === "cuffs" && <><span /><span /><i /></>}
          </div>
        </div>
      ))}
    </div>
  );
}
