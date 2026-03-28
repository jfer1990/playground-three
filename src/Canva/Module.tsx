import { useRef, useEffect, useMemo } from 'react';
import { useGLTF, TransformControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { findBestSnap, alignToSnap } from '../snap/utils';

interface ModuleProps {
  id: string;
  url: string;
  initialPosition: [number, number, number];
  groupRef: React.RefObject<THREE.Group | null>;
  otherRefs: React.RefObject<THREE.Group | null>[];
  isSelected: boolean;
  onSelect: () => void;
}

export default function Module({ url, initialPosition, groupRef, otherRefs, isSelected, onSelect }: ModuleProps) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const tcRef = useRef<any>(null);
  const { controls } = useThree();

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...initialPosition);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tc = tcRef.current;
    if (!tc || !isSelected) return;

    const handleDraggingChanged = (e: { value: boolean }) => {
      if (controls) (controls as any).enabled = !e.value;

      // On release: check for snap
      if (!e.value) {
        if (!groupRef.current) return;
        const others = otherRefs
          .map((r) => r.current)
          .filter((r): r is THREE.Group => r !== null);
        const match = findBestSnap(groupRef.current, others, 1.2);
        if (match) alignToSnap(groupRef.current, match);
      }
    };

    tc.addEventListener('dragging-changed', handleDraggingChanged);
    return () => tc.removeEventListener('dragging-changed', handleDraggingChanged);
  }, [controls, otherRefs, groupRef, isSelected]);

  return (
    <>
      <group
        ref={groupRef}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
      >
        <primitive object={cloned} />
      </group>
      {isSelected && groupRef.current && (
        <TransformControls ref={tcRef} object={groupRef.current} />
      )}
    </>
  );
}
