import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  Group,
  Color,
  Mesh,
  MeshBasicMaterial,
  BufferGeometry,
  TextureLoader,
  SRGBColorSpace,
  MathUtils,
  AdditiveBlending,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { skins, skinColors, type Preferences } from '../core/preferences';
import type { Mood } from '../core/events';
const Rounded = extend(RoundedBoxGeometry);
type XYZ = [number, number, number];
function Box({
  at = [0, 0, 0],
  size,
  color,
  r = 0.12,
  metal = 0.28,
  rough = 0.27,
  light = 0,
  rot = [0, 0, 0],
}: {
  at?: XYZ;
  size: XYZ;
  color: string;
  r?: number;
  metal?: number;
  rough?: number;
  light?: number;
  rot?: XYZ;
}) {
  return (
    <mesh position={at} rotation={rot}>
      <Rounded args={[...size, 3, r]} />
      {light >= 1 ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial
          color={color}
          metalness={metal}
          roughness={rough}
          emissive={color}
          emissiveIntensity={light}
        />
      )}
    </mesh>
  );
}
function Joint({
  at,
  scale,
  color,
  glow = 0,
}: {
  at: XYZ;
  scale: XYZ;
  color: string;
  glow?: number;
}) {
  return (
    <mesh position={at} scale={scale}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial
        color={color}
        metalness={0.3}
        roughness={0.24}
        emissive={color}
        emissiveIntensity={glow}
      />
    </mesh>
  );
}
function Ring({
  at,
  r,
  tube,
  color,
  rot = [-1.48, 0, 0],
}: {
  at: XYZ;
  r: number;
  tube: number;
  color: string;
  rot?: XYZ;
}) {
  return (
    <mesh position={at} rotation={rot}>
      <torusGeometry args={[r, tube, 6, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.65} />
    </mesh>
  );
}
function Landscape({ at, rot, scale }: { at: XYZ; rot: XYZ; scale: number }) {
  const mesh = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  useEffect(() => {
    let live = true;
    const image = new TextureLoader().load('/art/vesper-tile.webp', (texture) => {
      if (!live) return;
      texture.colorSpace = SRGBColorSpace;
      const material = mesh.current?.material;
      if (material && 'map' in material) {
        material.map = texture;
        material.needsUpdate = true;
      }
    });
    return () => {
      live = false;
      image.dispose();
    };
  }, []);
  return (
    <group position={at} rotation={rot} scale={scale}>
      <Box size={[1.38, 0.89, 0.065]} color="#a294dc" r={0.05} />
      <mesh ref={mesh} position={[0, 0, 0.04]}>
        <planeGeometry args={[1.29, 0.79]} />
        <meshBasicMaterial color="#c5b6eb" />
      </mesh>
    </group>
  );
}
function Rig({
  p,
  mood,
  onReady,
  onFail,
}: {
  p: Preferences;
  mood: Mood;
  onReady: () => void;
  onFail: () => void;
}) {
  const body = useRef<Group>(null),
    head = useRef<Group>(null),
    hand = useRef<Group>(null),
    eyes = useRef<Group>(null),
    world = useRef<Group>(null),
    brand = useRef<Group>(null),
    orbit = useRef<Group>(null);
  const { gl, setDpr, invalidate } = useThree();
  const drag = useRef({ x: 0, yaw: 0, down: false });
  const time = useRef(0),
    perf = useRef({ elapsed: 0, frames: 0, dpr: Math.min(devicePixelRatio, 1.5) });
  const skin = skinColors[skins.indexOf(p.skin)]!,
    metal = p.material === 'Metal' ? 0.68 : p.material === 'Satin' ? 0.08 : 0.26;
  const performanceMode = p.graphics === 'Performance';
  const max = p.graphics === 'Ultra' ? 2 : p.graphics === 'High' ? 1.75 : performanceMode ? 1 : 1.5;
  const rate =
    mood === 'sleep'
      ? 8
      : p.graphics === 'Ultra' || p.graphics === 'High'
        ? 60
        : performanceMode
          ? 24
          : 36;
  useEffect(() => {
    const canvas = gl.domElement;
    const lose = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    const down = (e: PointerEvent) => {
      drag.current.x = e.clientX;
      drag.current.down = true;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (drag.current.down) {
        drag.current.yaw += (e.clientX - drag.current.x) * 0.011;
        drag.current.x = e.clientX;
        invalidate();
      }
    };
    const end = () => {
      drag.current.down = false;
    };
    canvas.addEventListener('webglcontextlost', lose);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    return () => {
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', end);
      canvas.removeEventListener('pointercancel', end);
    };
  }, [gl, invalidate, onFail]);
  useEffect(() => {
    onReady();
  }, [onReady]);
  useEffect(() => {
    perf.current.dpr = Math.min(devicePixelRatio, max);
    setDpr(perf.current.dpr);
  }, [max, setDpr]);
  useEffect(() => {
    if (!p.ambient && mood === 'idle') {
      invalidate();
      return;
    }
    const timer = setInterval(invalidate, 1000 / rate);
    return () => clearInterval(timer);
  }, [rate, invalidate, p.ambient, mood]);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    if (p.ambient || mood !== 'idle') time.current += dt * p.intensity;
    const t = time.current;
    if (!body.current || !head.current || !hand.current || !eyes.current || !world.current) return;
    const lively = mood === 'playful',
      wave = mood === 'greeting' || lively;
    body.current.position.y =
      Math.sin(t * 2) * 0.09 + (lively ? Math.abs(Math.sin(t * 5)) * 0.17 : 0);
    body.current.rotation.z = Math.sin(t * 1.6) * 0.028 - 0.065;
    head.current.rotation.z = MathUtils.damp(
      head.current.rotation.z,
      mood === 'curious' ? -0.22 : mood === 'error' ? 0.15 : 0,
      7,
      dt,
    );
    head.current.rotation.y = Math.sin(t * 0.9) * 0.1;
    hand.current.rotation.z = MathUtils.damp(
      hand.current.rotation.z,
      wave ? 1.35 + Math.sin(t * 13) * 0.31 : 0.17,
      10,
      dt,
    );
    eyes.current.scale.y =
      mood === 'sleep'
        ? 0.18
        : Math.max(0.12, Math.min(1, Math.abs((t % 4.7) - 4.45) * 14)) *
          (mood === 'error' ? 0.65 : 1);
    world.current.rotation.y = MathUtils.damp(
      world.current.rotation.y,
      -0.29 + drag.current.yaw + state.pointer.x * 0.1,
      7,
      dt,
    );
    state.camera.position.x = MathUtils.damp(
      state.camera.position.x,
      state.pointer.x * 0.09,
      4,
      dt,
    );
    state.camera.lookAt(0, 0, 0);
    if (brand.current) brand.current.rotation.z = t * 0.14;
    if (orbit.current) orbit.current.rotation.y = Math.sin(t * 0.6) * 0.15;
    if (p.graphics === 'Automatic' && p.ambient && delta < 0.5) {
      const s = perf.current;
      s.elapsed += delta;
      s.frames++;
      if (s.elapsed >= 2) {
        if (s.frames / s.elapsed < 24) {
          s.dpr = Math.max(0.7, s.dpr - 0.2);
          setDpr(s.dpr);
        }
        s.elapsed = 0;
        s.frames = 0;
      }
    }
  });
  const count = p.graphics === 'Ultra' ? 110 : performanceMode ? 12 : 44;
  const particles = useMemo(
    () =>
      Float32Array.from({ length: count * 3 }, (_, i) => {
        const n = Math.sin((i + 1) * 78.233) * 43758.5453;
        return (n - Math.floor(n) - 0.5) * (i % 3 === 0 ? 6 : 4);
      }),
    [count],
  );
  const eyeColor =
    mood === 'error'
      ? '#ffa7b4'
      : mood === 'permission'
        ? '#ffd387'
        : mood === 'theme'
          ? p.theme.accent
          : p.eyes;
  const pieces: ReactNode[] = [-0.43, 0.43].map((x) => (
    <group key={x} position={[x, 0.14, 0.505]}>
      <Box size={[0.208, 0.34, 0.1]} color={eyeColor} r={0.095} light={1.25} />
    </group>
  ));
  return (
    <>
      <ambientLight intensity={1.35} />
      <hemisphereLight args={['#f4f3ff', '#7568d8', 1.5]} />
      <directionalLight position={[-3, 5, 5]} intensity={3.6} color="#fff3ec" />
      <directionalLight position={[3, 1, 3]} intensity={2.2} color="#a6b9ff" />
      <pointLight position={[0, -1.8, 2]} intensity={9} color={skin} />
      <group ref={orbit}>
        <Landscape at={[-1.9, 0.55, -1]} rot={[0.08, 0.45, -0.17]} scale={0.66} />
        <Landscape at={[1.88, 0.87, -1.1]} rot={[0.1, -0.43, 0.19]} scale={0.55} />
        <group position={[1.6, -0.75, -0.6]} scale={0.3} ref={brand}>
          {Array.from({ length: 6 }, (_, i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
              <Box
                at={[0, 0.45, 0]}
                rot={[0, 0, -0.48]}
                size={[0.7, 0.22, 0.2]}
                r={0.04}
                color={skin}
                light={0.25}
              />
            </group>
          ))}
        </group>
      </group>
      <group ref={world} scale={p.size}>
        <group ref={body}>
          <group ref={head} position={[0, 0.28, 0]}>
            <Box size={[1.89, 1.39, 1.14]} color="#e6e5f4" metal={metal} r={0.39} />
            <Box at={[0, -0.015, 0.39]} size={[1.78, 1.19, 0.53]} r={0.3} color={skin} />
            <Box
              at={[0, 0.02, 0.48]}
              size={[1.63, 1.03, 0.43]}
              r={0.3}
              color="#171b35"
              metal={0.41}
              rough={0.19}
            />
            <group ref={eyes} position={[0, -0.06, 0.19]}>
              {pieces}
            </group>
            <Box
              at={[0, -0.18, 0.704]}
              size={[0.13, 0.052, 0.029]}
              r={0.022}
              color={eyeColor}
              light={0.6}
            />
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.92, 0.03, -0.03]}>
                <Joint at={[0, 0, 0]} scale={[0.15, 0.3, 0.28]} color={skin} />
                <Joint at={[side * 0.105, 0, 0]} scale={[0.075, 0.18, 0.16]} color="#dbd9f3" />
              </group>
            ))}
            {p.antenna && (
              <group position={[0.42, 0.64, -0.06]} rotation={[0, 0, -0.31]}>
                <Box at={[0, 0.15, 0]} size={[0.06, 0.35, 0.06]} color="#89819f" r={0.02} />
                <Joint at={[0, 0.34, 0]} scale={[0.125, 0.125, 0.125]} color={skin} glow={0.45} />
              </group>
            )}
          </group>
          <group position={[0, -0.68, 0]}>
            <Box size={[0.91, 0.62, 0.74]} color="#d4d2e6" metal={metal} r={0.24} />
            <Box at={[0, 0.025, 0.36]} size={[0.4, 0.17, 0.06]} color="#434053" r={0.065} />
            <Box
              at={[0, 0.025, 0.398]}
              size={[0.23, 0.048, 0.03]}
              color={skin}
              light={0.9}
              r={0.018}
            />
            <Joint at={[0, -0.32, 0]} scale={[0.26, 0.09, 0.23]} color={skin} glow={0.6} />
          </group>
          <group position={[-0.72, -0.53, 0]} rotation={[0, 0, -0.32]}>
            <Joint at={[0, -0.1, 0]} scale={[0.18, 0.26, 0.19]} color="#ded9f3" />
          </group>
          <group ref={hand} position={[0.74, -0.48, 0.08]}>
            <Joint at={[0, -0.13, 0]} scale={[0.185, 0.28, 0.19]} color="#e2e0f2" />
          </group>
        </group>
      </group>
      <Ring at={[0, -1.32, 0]} r={1.04} tube={0.012} color={skin} />
      <Ring at={[0, -1.39, 0]} r={0.7} tube={0.008} color={p.eyes} />
      {p.particles && (
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particles, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color={new Color('#c6b6ff')}
            transparent
            opacity={0.7}
            size={0.031}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </>
  );
}
export default function Scene(props: {
  p: Preferences;
  mood: Mood;
  onReady: () => void;
  onFail: () => void;
}) {
  return (
    <Canvas
      className={'quality-' + props.p.graphics.toLowerCase()}
      gl={{
        alpha: true,
        antialias: props.p.graphics !== 'Performance',
        powerPreference: 'low-power',
      }}
      camera={{ position: [0, 0.22, 5.9], fov: 35 }}
      frameloop="demand"
      dpr={1}
    >
      <Rig {...props} />
    </Canvas>
  );
}
