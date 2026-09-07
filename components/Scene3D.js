"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sphere, Stars, Text, MeshDistortMaterial } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";

function FloatingCodeSymbols() {
  const symbols = ["{ }", "< />", "[ ]", "( )", "#", "*"];
  
  // Randomly distribute symbols in space
  const items = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      position: [
        (Math.random() - 0.5) * 15, // x
        (Math.random() - 0.5) * 10, // y
        (Math.random() - 0.5) * 10 - 5, // z
      ],
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
      scale: Math.random() * 0.5 + 0.5,
      speed: Math.random() * 2 + 1,
    }));
  }, []);

  return (
    <>
      {items.map((item) => (
        <Float 
          key={item.id} 
          position={item.position} 
          rotation={item.rotation} 
          speed={item.speed}
          rotationIntensity={1.5}
          floatIntensity={2}
        >
          <Text
            fontSize={0.8 * item.scale}
            color="#8b5cf6" // violet-500
            fillOpacity={0.4}
            outlineWidth={0.02}
            outlineColor="#8b5cf6"
            font="https://fonts.gstatic.com/s/spacegrotesk/v15/V8mQoQDjQSkGpu8pnHXFAAThRQhMw_II0A.woff"
          >
            {item.symbol}
          </Text>
        </Float>
      ))}
    </>
  );
}

function AbstractCore() {
  const sphereRef = useRef();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (sphereRef.current) {
      sphereRef.current.rotation.y = time * 0.2;
      sphereRef.current.rotation.x = time * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1} position={[3, 0, -2]}>
      <mesh ref={sphereRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial 
          color="#8b5cf6"
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>
      {/* Inner glowing core */}
      <Sphere args={[1, 32, 32]}>
        <MeshDistortMaterial 
          color="#4c1d95" // violet-900
          emissive="#8b5cf6"
          emissiveIntensity={0.5}
          distort={0.4}
          speed={2}
          roughness={0.2}
        />
      </Sphere>
    </Float>
  );
}

export default function Scene3D() {
  return (
    <div className="absolute inset-0 pointer-events-none z-0">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }} dpr={[1, 2]}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#8b5cf6" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4c1d95" />
        
        {/* Animated stars in background */}
        <Stars radius={50} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        <AbstractCore />
        <FloatingCodeSymbols />
      </Canvas>
    </div>
  );
}
