import { useRef, useEffect } from 'react';
import { TransformControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface Props {
  target: THREE.Group;
  onDragEnd: () => void;
}

export default function IndividualControls({ target, onDragEnd }: Props) {
  const tcRef = useRef<any>(null);
  const { controls } = useThree();
  const startZ = useRef(target.position.z);
  const onDragEndRef = useRef(onDragEnd);
  onDragEndRef.current = onDragEnd;

  useEffect(() => {
    const tc = tcRef.current;
    if (!tc) return;

    const onMouseDown = () => { startZ.current = target.position.z; };
    const onObjectChange = () => { target.position.z = startZ.current; };
    const onDraggingChanged = (e: { value: boolean }) => {
      if (controls) (controls as any).enabled = !e.value;
      if (!e.value) onDragEndRef.current();
    };

    tc.addEventListener('mouseDown', onMouseDown);
    tc.addEventListener('objectChange', onObjectChange);
    tc.addEventListener('dragging-changed', onDraggingChanged);
    return () => {
      tc.removeEventListener('mouseDown', onMouseDown);
      tc.removeEventListener('objectChange', onObjectChange);
      tc.removeEventListener('dragging-changed', onDraggingChanged);
    };
  }, [target, controls]);

  return <TransformControls ref={tcRef} object={target} showZ={false} />;
}
