import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, useTexture, Center } from '@react-three/drei';
import * as THREE from 'three';
import { useStore, DimensionMode } from '../store/useStore';
import { createModelGeometry } from '../lib/geometry';

function LithophaneModel({ url, depthScale, dimensionMode, smoothness }: { url: string, depthScale: number, dimensionMode: DimensionMode, smoothness: number }) {
  const texture = useTexture(url) as THREE.Texture;
  const meshRef = useRef<THREE.Mesh>(null);
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const generate = async () => {
      setIsGenerating(true);
      try {
        const geo = await createModelGeometry(url, depthScale, dimensionMode, smoothness);
        if (isMounted) {
          setGeometry(geo);
        }
      } catch (err) {
        console.error("Failed to generate geometry", err);
      } finally {
        if (isMounted) setIsGenerating(false);
      }
    };

    // Debounce the generation slightly if depth changes rapidly
    const timeout = setTimeout(generate, 100);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [url, depthScale, dimensionMode, smoothness]);

  useEffect(() => {
    // Cleanup old geometries to prevent memory leaks
    return () => {
      if (geometry) {
        geometry.dispose();
      }
    };
  }, [geometry]);

  if (!geometry) return null;

  return (
    <Center>
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={texture}
          roughness={0.2}
          metalness={0.3}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          side={THREE.DoubleSide}
          wireframe={dimensionMode === '1D'}
          transparent={isGenerating}
          opacity={isGenerating ? 0.5 : 1}
        />
      </mesh>
    </Center>
  );
}

export function Preview3D() {
  const imageUrl = useStore((state) => state.imageUrl);
  const status = useStore((state) => state.status);
  const depthScale = useStore((state) => state.depthScale);
  const dimensionMode = useStore((state) => state.dimensionMode);
  const smoothness = useStore((state) => state.smoothness);
  const colorTheme = useStore((state) => state.colorTheme);

  if (!imageUrl || status === 'idle') return null;

  const themeLight1 = {
    indigo: "#6366f1", // indigo-500
    rose: "#f43f5e", // rose-500
    emerald: "#10b981", // emerald-500
    amber: "#f59e0b", // amber-500
    cyan: "#06b6d4", // cyan-500
  };

  const themeLight2 = {
    indigo: "#a855f7", // purple-500
    rose: "#fb923c", // orange-400
    emerald: "#34d399", // emerald-400
    amber: "#fcd34d", // amber-300
    cyan: "#38bdf8", // sky-400
  };
  
  const spinnerBorderMap = {
    indigo: "border-indigo-500/30 border-t-indigo-500",
    rose: "border-rose-500/30 border-t-rose-500",
    emerald: "border-emerald-500/30 border-t-emerald-500",
    amber: "border-amber-500/30 border-t-amber-500",
    cyan: "border-cyan-500/30 border-t-cyan-500",
  };

  return (
    <div className="w-full h-[600px] rounded-3xl overflow-hidden border border-white/10 bg-black/50 relative shadow-2xl backdrop-blur-sm">
      <Canvas camera={{ position: [0, 0, 15], fov: 45 }} shadows>
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 10, 30]} />
        
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[10, 10, 10]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={1024}
        />
        <spotLight
          position={[-10, 10, -10]}
          intensity={2}
          color={themeLight1[colorTheme]}
          penumbra={1}
        />
        <spotLight
          position={[10, -10, 10]}
          intensity={2}
          color={themeLight2[colorTheme]}
          penumbra={1}
        />

        <group position={[0, -1, 0]}>
          <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
            {status === 'success' && (
              <LithophaneModel url={imageUrl} depthScale={depthScale} dimensionMode={dimensionMode} smoothness={smoothness} />
            )}
          </Float>
          <ContactShadows 
            position={[0, -6, 0]} 
            opacity={0.5} 
            scale={20} 
            blur={2} 
            far={10} 
          />
        </group>

        <OrbitControls 
          makeDefault
          enablePan={true} 
          enableRotate={true}
          enableZoom={true}
          minDistance={2}
          maxDistance={50}
        />
        <Environment preset="city" />
      </Canvas>

      {status === 'success' && (
        <div className="absolute bottom-4 left-4 flex gap-4 text-xs font-mono text-gray-400 bg-black/40 px-4 py-2 rounded-xl backdrop-blur-md border border-white/5 z-10 transition-all">
          <span>Left Click: Rotate</span>
          <span>Right Click: Pan</span>
          <span>Scroll: Zoom</span>
        </div>
      )}

      {status === 'converting' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md z-10 transition-all">
          <div className={`w-16 h-16 border-4 rounded-full animate-spin mb-6 transition-colors duration-500 ${spinnerBorderMap[colorTheme]}`} />
          <h3 className="text-xl font-medium text-white tracking-wider">Generating Mesh...</h3>
          <p className="text-sm text-gray-400 mt-2 font-mono">Analyzing depth vectors</p>
        </div>
      )}
    </div>
  );
}
