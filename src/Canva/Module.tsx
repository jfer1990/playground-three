import { useMemo, useEffect, useState } from 'react';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';

interface ModuleProps {
  url: string;
  groupRef: React.RefObject<THREE.Group | null>;
  initialPosition: [number, number, number];
  isInGroup: boolean;
  onClick: () => void;
  onUnlink: () => void;
}

export default function Module({ url, groupRef, initialPosition, isInGroup, onClick, onUnlink }: ModuleProps) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...initialPosition);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <group
      ref={groupRef}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <primitive object={cloned} />
      {hovered && isInGroup && (
        <Html center position={[0, 1.2, 0]} style={{ pointerEvents: 'none' }}>
          <button
            style={{
              pointerEvents: 'all',
              background: '#ff4444',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onUnlink(); }}
          >
            Unlink
          </button>
        </Html>
      )}
    </group>
  );
}
