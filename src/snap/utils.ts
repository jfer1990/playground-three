import * as THREE from 'three';

export const SNAP_COMPATIBILITY: Record<string, string> = {
  left_scale: 'right_scale',
  right_scale: 'left_scale',
  top_scale: 'bottom_scale',
  bottom_scale: 'top_scale',
  side_scale: 'side_other_scale',
  side_other_scale: 'side_scale',
};

const SNAP_NAMES = new Set(Object.keys(SNAP_COMPATIBILITY));

export function getSnapPoints(root: THREE.Object3D): THREE.Object3D[] {
  const result: THREE.Object3D[] = [];
  root.traverse((child) => {
    if (SNAP_NAMES.has(child.name)) result.push(child);
  });
  return result;
}

export interface SnapMatch {
  sourcePoint: THREE.Object3D;
  targetPoint: THREE.Object3D;
  distance: number;
}

export function findBestSnap(
  source: THREE.Object3D,
  targets: THREE.Object3D[],
  threshold = 0.5
): SnapMatch | null {
  const spList = getSnapPoints(source);
  let best: SnapMatch | null = null;
  const spWorld = new THREE.Vector3();
  const tpWorld = new THREE.Vector3();

  for (const target of targets) {
    const tpList = getSnapPoints(target);
    for (const sp of spList) {
      const compatible = SNAP_COMPATIBILITY[sp.name];
      if (!compatible) continue;
      for (const tp of tpList) {
        if (tp.name !== compatible) continue;
        sp.getWorldPosition(spWorld);
        tp.getWorldPosition(tpWorld);
        const dist = spWorld.distanceTo(tpWorld);
        if (dist < threshold && (!best || dist < best.distance)) {
          best = { sourcePoint: sp, targetPoint: tp, distance: dist };
        }
      }
    }
  }
  return best;
}

export function alignToSnap(source: THREE.Object3D, match: SnapMatch): void {
  const spWorld = new THREE.Vector3();
  const tpWorld = new THREE.Vector3();
  match.sourcePoint.getWorldPosition(spWorld);
  match.targetPoint.getWorldPosition(tpWorld);
  source.position.add(new THREE.Vector3().subVectors(tpWorld, spWorld));
}

