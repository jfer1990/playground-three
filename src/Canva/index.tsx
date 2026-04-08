import React, { useState, useCallback, useRef } from 'react';
import * as THREE from 'three';
import Module from './Module';
import IndividualControls from './IndividualControls';
import GroupControls from './GroupControls';
import snapModel from '../assets/GLTF/test_cube.glb?url';
import { findBestSnap, alignToSnap } from '../snap/utils';

const MODULES = [
  { id: '0', initialPosition: [-2.5, 0, 0] as [number, number, number] },
  { id: '1', initialPosition: [0,   0, 0] as [number, number, number] },
  { id: '2', initialPosition: [2.5, 0, 0] as [number, number, number] },
];

export default function Canva() {
  const [moduleRefs] = useState<React.RefObject<THREE.Group | null>[]>(() =>
    MODULES.map(() => React.createRef<THREE.Group | null>())
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snapGroups, setSnapGroups] = useState<string[][]>(() => MODULES.map(m => [m.id]));

  // Keep a ref so event-handler closures always read the latest value
  const snapGroupsRef = useRef(snapGroups);
  snapGroupsRef.current = snapGroups;

  const getGroup = useCallback((id: string) =>
    snapGroupsRef.current.find(g => g.includes(id)) ?? [id],
  []);

  const mergeGroups = useCallback((idA: string, idB: string) => {
    setSnapGroups(prev => {
      const gA = prev.find(g => g.includes(idA));
      const gB = prev.find(g => g.includes(idB));
      if (!gA || !gB || gA === gB) return prev;
      return [...prev.filter(g => g !== gA && g !== gB), [...gA, ...gB]];
    });
  }, []);

  // Called when an individual module finishes being dragged
  const handleDragEnd = useCallback((movedId: string) => {
    const movedIdx = MODULES.findIndex(m => m.id === movedId);
    const movedRef = moduleRefs[movedIdx];
    if (!movedRef.current) return;

    // Only compare against modules that are NOT already in the same snap group
    const movedGroup = getGroup(movedId);
    const others = MODULES
      .filter(m => !movedGroup.includes(m.id))
      .map(m => ({ id: m.id, ref: moduleRefs[MODULES.findIndex(mm => mm.id === m.id)] }))
      .filter(({ ref }) => !!ref.current);

    const match = findBestSnap(movedRef.current, others.map(o => o.ref.current!), 1.2);
    if (!match) return;

    alignToSnap(movedRef.current, match);

    // Find which target module owns the matched snap point
    const matched = others.find(({ ref }) => {
      let node: THREE.Object3D | null = match.targetPoint;
      while (node) {
        if (node === ref.current) return true;
        node = node.parent;
      }
      return false;
    });
    if (matched) mergeGroups(movedId, matched.id);
  }, [getGroup, mergeGroups, moduleRefs]);

  const unlinkModule = useCallback((id: string) => {
    setSnapGroups(prev => {
      const group = prev.find(g => g.includes(id));
      if (!group || group.length < 2) return prev;
      return [
        ...prev.filter(g => g !== group),
        group.filter(m => m !== id),
        [id],
      ];
    });
    // Deselect so controls don't glitch after unlink
    setSelectedId(prev => prev === id ? null : prev);
  }, []);

  const selectedGroup = selectedId ? getGroup(selectedId) : null;
  const isGroupSelection = !!selectedGroup && selectedGroup.length > 1;

  const selectedRef = selectedId != null
    ? moduleRefs[MODULES.findIndex(m => m.id === selectedId)]
    : null;

  const groupTargets = isGroupSelection && selectedGroup
    ? selectedGroup
        .map(id => moduleRefs[MODULES.findIndex(m => m.id === id)].current)
        .filter((r): r is THREE.Group => r !== null)
    : [];

  return (
    <>
      {MODULES.map((mod, i) => (
        <Module
          key={mod.id}
          url={snapModel}
          groupRef={moduleRefs[i]}
          initialPosition={mod.initialPosition}
          isInGroup={getGroup(mod.id).length > 1}
          onClick={() => setSelectedId(mod.id)}
          onUnlink={() => unlinkModule(mod.id)}
        />
      ))}

      {/* Individual: XY-only movement, snaps on release */}
      {!isGroupSelection && selectedRef?.current && (
        <IndividualControls
          key={selectedId!}
          target={selectedRef.current}
          onDragEnd={() => handleDragEnd(selectedId!)}
        />
      )}

      {/* Group: full 3D movement, all members move as one */}
      {isGroupSelection && groupTargets.length > 0 && (
        <GroupControls
          key={selectedGroup!.join(',')}
          targets={groupTargets}
          onDragEnd={() => {}}
        />
      )}
    </>
  );
}

