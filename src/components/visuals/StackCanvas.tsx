import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const BODY = { width: 1.38, height: 2.18, depth: 1.38 };

type Theme = "light" | "dark";

const palette = (theme: Theme) =>
  theme === "dark"
    ? {
        body: "#e6dfd0",
        panel: "#171512",
        line: "#8c8474",
        faint: "#5d574b",
        top: "#efe8d9",
        accent: "#ff6440",
        darkAccent: "#3a140b",
      }
    : {
        body: "#2f281f",
        panel: "#f4efe4",
        line: "#8a8271",
        faint: "#b3aa97",
        top: "#3a3226",
        accent: "#d63b1f",
        darkAccent: "#3b1008",
      };

type Point = [number, number, number];

type NodeDef = {
  position: Point;
  accent?: boolean;
  phase: number;
};

const nodes: NodeDef[] = [
  { position: [2.2, 0.72, 0.5], phase: 0 },
  { position: [-2.02, -0.58, 0.92], phase: 2.1 },
  { position: [1.16, -1.95, 1.08], accent: true, phase: 4.2 },
];

function Polyline({
  points,
  color,
  opacity,
  dashed = false,
}: {
  points: Point[];
  color: string;
  opacity: number;
  dashed?: boolean;
}) {
  const object = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      points.map((point) => new THREE.Vector3(...point))
    );
    const material = dashed
      ? new THREE.LineDashedMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          dashSize: 0.09,
          gapSize: 0.07,
        })
      : new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
        });
    const line = new THREE.Line(geometry, material);
    if (dashed) line.computeLineDistances();
    return line;
  }, [points, color, opacity, dashed]);

  useEffect(
    () => () => {
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    },
    [object]
  );

  return <primitive object={object} />;
}

function OrbitNode({
  position,
  accent,
  phase,
  colors,
  reduced,
}: NodeDef & { colors: ReturnType<typeof palette>; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current || reduced) return;
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + phase) * 0.07;
  });

  return (
    <group ref={group} position={position}>
      <mesh>
        <icosahedronGeometry args={[0.33, 1]} />
        <meshBasicMaterial color={colors.line} wireframe transparent opacity={0.62} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial
          color={accent ? colors.accent : colors.line}
          emissive={accent ? colors.accent : colors.darkAccent}
          emissiveIntensity={accent ? 0.8 : 0.15}
          roughness={0.35}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.15, 0.2, 0]}>
        <torusGeometry args={[0.46, 0.006, 4, 64]} />
        <meshBasicMaterial color={colors.line} transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

function BoxEdges({
  width,
  height,
  depth,
  color,
  opacity = 0.45,
}: {
  width: number;
  height: number;
  depth: number;
  color: string;
  opacity?: number;
}) {
  const lines = useMemo(() => {
    const geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(width, height, depth));
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    return new THREE.LineSegments(geometry, material);
  }, [width, height, depth, color, opacity]);

  useEffect(
    () => () => {
      lines.geometry.dispose();
      (lines.material as THREE.Material).dispose();
    },
    [lines]
  );

  return <primitive object={lines} />;
}

function Server({ colors }: { colors: ReturnType<typeof palette> }) {
  const vents = [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42];
  const sideVents = [0.44, 0.3, 0.16, 0.02, -0.12];

  return (
    <group>
      <mesh>
        <boxGeometry args={[BODY.width, BODY.height, BODY.depth]} />
        <meshStandardMaterial color={colors.body} roughness={0.44} metalness={0.28} />
      </mesh>

      <BoxEdges
        width={BODY.width}
        height={BODY.height}
        depth={BODY.depth}
        color={colors.line}
        opacity={0.5}
      />

      <mesh position={[0, 1.092, 0]}>
        <boxGeometry args={[1.32, 0.018, 1.32]} />
        <meshStandardMaterial color={colors.top} roughness={0.52} metalness={0.2} />
      </mesh>

      <mesh position={[0, -0.01, 0.704]}>
        <boxGeometry args={[1.05, 1.84, 0.035]} />
        <meshStandardMaterial color={colors.panel} roughness={0.66} metalness={0.08} />
      </mesh>

      <mesh position={[0, 0.905, 0.703]}>
        <boxGeometry args={[1.38, 0.015, 0.02]} />
        <meshStandardMaterial color={colors.accent} emissive={colors.accent} emissiveIntensity={0.35} />
      </mesh>

      {vents.map((y) => (
        <mesh key={y} position={[0, y + 0.2, 0.725]}>
          <boxGeometry args={[0.78, 0.012, 0.012]} />
          <meshBasicMaterial color={colors.line} transparent opacity={0.55} />
        </mesh>
      ))}

      <mesh position={[0, -0.83, 0.73]}>
        <boxGeometry args={[0.72, 0.012, 0.012]} />
        <meshBasicMaterial color={colors.line} transparent opacity={0.6} />
      </mesh>

      {[-0.3, 0, 0.3].map((x, index) => (
        <mesh key={x} position={[x, -0.67, 0.73]}>
          <boxGeometry args={[0.075, 0.075, 0.03]} />
          <meshStandardMaterial
            color={index === 0 ? colors.accent : colors.line}
            emissive={index === 0 ? colors.accent : colors.darkAccent}
            emissiveIntensity={index === 0 ? 1.1 : 0.2}
            roughness={0.4}
          />
        </mesh>
      ))}

      {sideVents.map((y) => (
        <mesh key={`side-${y}`} position={[-0.696, y, 0.06]}>
          <boxGeometry args={[0.008, 0.018, 0.52]} />
          <meshBasicMaterial color={colors.line} transparent opacity={0.5} />
        </mesh>
      ))}

      <mesh position={[-0.697, -0.46, 0.26]}>
        <boxGeometry args={[0.007, 0.22, 0.3]} />
        <meshStandardMaterial color={colors.panel} roughness={0.7} metalness={0.05} />
      </mesh>

      <mesh position={[-0.702, -0.4, 0.16]}>
        <boxGeometry args={[0.005, 0.03, 0.05]} />
        <meshStandardMaterial
          color={colors.accent}
          emissive={colors.accent}
          emissiveIntensity={0.9}
        />
      </mesh>

      <mesh position={[-0.702, -0.4, 0.3]}>
        <boxGeometry args={[0.005, 0.03, 0.05]} />
        <meshBasicMaterial color={colors.line} />
      </mesh>

      <mesh position={[-0.697, 0.74, 0.18]}>
        <boxGeometry args={[0.007, 0.026, 0.4]} />
        <meshBasicMaterial color={colors.accent} transparent opacity={0.8} />
      </mesh>

      {[-0.45, -0.49, -0.53].map((y) => (
        <mesh key={`badge-${y}`} position={[-0.7015, y, 0.27]}>
          <boxGeometry args={[0.003, 0.011, 0.17]} />
          <meshBasicMaterial color={colors.line} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent({
  theme,
  active,
  reduced,
}: {
  theme: Theme;
  active: boolean;
  reduced: boolean;
}) {
  const colors = palette(theme);
  const orbit = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);

  const dust = useMemo(() => {
    const count = 60;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const radius = 2.7 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = radius * Math.cos(phi) * 0.65;
      positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  const baseCircle = useMemo(() => {
    const rings: Point[][] = [];
    for (let ring = 0; ring < 3; ring += 1) {
      const radius = 1.52 + ring * 0.62;
      const points: Point[] = [];
      for (let index = 0; index <= 128; index += 1) {
        const angle = (index / 128) * Math.PI * 2;
        points.push([Math.cos(angle) * radius, -2.34, Math.sin(angle) * radius]);
      }
      rings.push(points);
    }

    const spokes: Point[][] = [];
    for (let index = 0; index < 16; index += 1) {
      const angle = (index / 16) * Math.PI * 2;
      spokes.push([
        [Math.cos(angle) * 1.52, -2.34, Math.sin(angle) * 1.52],
        [Math.cos(angle) * 2.76, -2.34, Math.sin(angle) * 2.76],
      ]);
    }

    return { rings, spokes };
  }, []);

  const shadowMap = useMemo(() => {
    if (typeof document === "undefined") return null;
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return null;
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(0,0,0,0.62)");
    gradient.addColorStop(0.42, "rgba(0,0,0,0.3)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => () => shadowMap?.dispose(), [shadowMap]);

  useFrame((state) => {
    if (!active) return;
    if (!reduced && orbit.current) {
      orbit.current.rotation.y = 0.62 + Math.sin(state.clock.elapsedTime * 0.2) * 0.26;
      orbit.current.rotation.x = 0.09 + Math.sin(state.clock.elapsedTime * 0.13) * 0.02;
      orbit.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.03;
    }
    if (tilt.current) {
      const targetX = 0.04 - state.pointer.y * 0.1;
      const targetY = state.pointer.x * 0.13;
      tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, targetX, 0.04);
      tilt.current.rotation.y = THREE.MathUtils.lerp(tilt.current.rotation.y, targetY, 0.04);
    }
  });

  return (
    <>
      <ambientLight intensity={theme === "dark" ? 1.35 : 1.15} />
      <directionalLight position={[3.5, 5, 4]} intensity={2.4} />
      <directionalLight position={[-4, -1, 3]} intensity={theme === "dark" ? 0.55 : 0.35} />
      <directionalLight
        position={[-5, 2.5, -4]}
        intensity={theme === "dark" ? 0.7 : 0.5}
        color={colors.line}
      />
      <directionalLight
        position={[-4, -2, 2]}
        intensity={theme === "dark" ? 0.12 : 0.1}
        color={colors.accent}
      />

      <group ref={tilt} scale={0.9} position={[0, 0.12, 0]}>
        <group ref={orbit} rotation={[0.09, 0.62, -0.03]}>
          <Server colors={colors} />

          <mesh rotation={[Math.PI / 2.45, 0.12, 0]}>
            <torusGeometry args={[2.48, 0.008, 6, 180]} />
            <meshBasicMaterial color={colors.line} transparent opacity={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 1.85, -0.35, 0.2]}>
            <torusGeometry args={[2.12, 0.005, 6, 180]} />
            <meshBasicMaterial color={colors.line} transparent opacity={0.18} />
          </mesh>

          {nodes.map((node) => (
            <Polyline
              key={`link-${node.position.join(",")}`}
              points={[
                [0, 0, 0],
                node.position,
              ]}
              color={node.accent ? colors.accent : colors.line}
              opacity={node.accent ? 0.55 : 0.4}
              dashed
            />
          ))}

          {nodes.map((node) => (
            <OrbitNode key={node.position.join(",")} {...node} colors={colors} reduced={reduced} />
          ))}

          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[dust, 3]} />
            </bufferGeometry>
            <pointsMaterial
              size={0.03}
              color={colors.line}
              transparent
              opacity={0.6}
              sizeAttenuation
              depthWrite={false}
            />
          </points>
        </group>

        {shadowMap && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.105, 0]}>
            <planeGeometry args={[2.35, 2.35]} />
            <meshBasicMaterial
              map={shadowMap}
              transparent
              depthWrite={false}
              opacity={theme === "dark" ? 0.42 : 0.72}
            />
          </mesh>
        )}

        {baseCircle.rings.map((ring, index) => (
          <Polyline
            key={`ring-${index}`}
            points={ring}
            color={colors.line}
            opacity={index === 0 ? 0.35 : 0.18}
          />
        ))}

        {baseCircle.spokes.map((spoke, index) => (
          <Polyline
            key={`spoke-${index}`}
            points={spoke}
            color={colors.line}
            opacity={0.14}
          />
        ))}
      </group>
    </>
  );
}

export default function StackCanvas({
  theme,
  active,
  reduced,
}: {
  theme: Theme;
  active: boolean;
  reduced: boolean;
}) {
  return (
    <Canvas
      camera={{ position: [0, 1.9, 6.9], fov: 40 }}
      dpr={[1, 1.6]}
      flat
      onCreated={({ camera }) => {
        camera.lookAt(0, -0.25, 0);
      }}
      frameloop={active ? "always" : "demand"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ width: "100%", height: "100%" }}
    >
      <SceneContent theme={theme} active={active} reduced={reduced} />
    </Canvas>
  );
}
