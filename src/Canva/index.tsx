import React, { useState } from 'react';
import * as THREE from 'three';
import Module from './Module';
import snapModel from '../assets/GLTF/test_cube.glb?url';

const MODULES: { id: string; initialPosition: [number, number, number] }[] = [
  { id: '0', initialPosition: [-2.5, 0, 0] },
  { id: '1', initialPosition: [0,   0, 0] },
  { id: '2', initialPosition: [2.5, 0, 0] },
];

export default function Canva() {
  const [moduleRefs] = useState<React.RefObject<THREE.Group | null>[]>(() =>
    MODULES.map(() => React.createRef<THREE.Group | null>())
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <>
      {MODULES.map((mod, i) => (
        <Module
          key={mod.id}
          id={mod.id}
          url={snapModel}
          initialPosition={mod.initialPosition}
          groupRef={moduleRefs[i]}
          otherRefs={moduleRefs.filter((_, j) => j !== i)}
          isSelected={selectedId === mod.id}
          onSelect={() => setSelectedId(mod.id)}
        />
      ))}
    </>
  );
}
