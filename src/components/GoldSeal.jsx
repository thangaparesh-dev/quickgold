import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

function Coin() {
  const coin = useRef();
  const rim = useRef();
  const reduceMotion = useReducedMotion();
  useFrame((state, delta) => {
    if (reduceMotion) return;
    coin.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.18;
    coin.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.22) * 0.05;
    rim.current.rotation.z += delta * 0.08;
  });

  return (
    <group ref={coin}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.1, 1.1, 0.16, 64]} />
        <meshStandardMaterial color="#c59a24" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[0.78, 0.025, 12, 72]} />
        <meshStandardMaterial color="#f8e7a1" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh ref={rim} rotation={[0, 0, Math.PI / 4]} position={[0, 0, 0.105]}>
        <torusGeometry args={[0.57, 0.016, 8, 4]} />
        <meshStandardMaterial color="#f8e7a1" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.105]}>
        <circleGeometry args={[0.32, 48]} />
        <meshStandardMaterial color="#e2bf5b" metalness={0.72} roughness={0.34} />
      </mesh>
    </group>
  );
}

export default function GoldSeal() {
  return (
    <div className="gold-seal" aria-label="A rotating gold coin emblem">
      <Canvas camera={{ position: [0, 0, 4.2], fov: 36 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={1.35} />
        <directionalLight position={[2, 3, 4]} intensity={3.5} color="#fff4ce" />
        <pointLight position={[-3, 1, 2]} intensity={3} color="#5e8dd0" />
        <Coin />
      </Canvas>
    </div>
  );
}
