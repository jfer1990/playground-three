import { useRef, useEffect, useState, useCallback } from 'react';
import { TransformControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface Props {
  targets: THREE.Group[];
  onDragEnd: () => void;
}

export default function GroupControls({ targets, onDragEnd }: Props) {
  const pivotRef = useRef<THREE.Group | null>(null);
  const tcRef = useRef<any>(null);
  const { controls } = useThree();
  const prevPos = useRef(new THREE.Vector3());
  const [pivotReady, setPivotReady] = useState(false);
  const targetsRef = useRef(targets);
  targetsRef.current = targets;
  const onDragEndRef = useRef(onDragEnd);
  onDragEndRef.current = onDragEnd;

  // Callback ref: runs once when the pivot group mounts
  const setPivotNode = useCallback((g: THREE.Group | null) => {
    pivotRef.current = g;
    if (!g) return;
    const c = new THREE.Vector3();
    for (const t of targetsRef.current) c.add(t.position);
    c.divideScalar(targetsRef.current.length);
    g.position.copy(c);
    prevPos.current.copy(c);
    setPivotReady(true);
  }, []);

  useEffect(() => {
    if (!pivotReady) return;
    const tc = tcRef.current;
    if (!tc) return;

    const onObjectChange = () => {
      if (!pivotRef.current) return;
      const delta = new THREE.Vector3().subVectors(pivotRef.current.position, prevPos.current);
      for (const t of targetsRef.current) t.position.add(delta);
      prevPos.current.copy(pivotRef.current.position);
    };

    const onDraggingChanged = (e: { value: boolean }) => {
      if (controls) (controls as any).enabled = !e.value;
      if (!e.value) onDragEndRef.current();
    };

    tc.addEventListener('objectChange', onObjectChange);
    tc.addEventListener('dragging-changed', onDraggingChanged);
    return () => {
      tc.removeEventListener('objectChange', onObjectChange);
      tc.removeEventListener('dragging-changed', onDraggingChanged);
    };
  }, [pivotReady, controls]);

  return (
    <>
      <group ref={setPivotNode} />
      {pivotReady && pivotRef.current && (
        <TransformControls ref={tcRef} object={pivotRef.current} />
      )}
    </>
  );
}
