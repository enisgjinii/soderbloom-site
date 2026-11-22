"use client";

import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

/** One rigid mesh per product asset. Bake any GLB quantization transform into feet. */
export function useDockMeshGeometry(path: string, adjust?: (geometry: THREE.BufferGeometry) => void) {
  const { scene } = useGLTF(path, false);
  const geometry = useMemo(() => {
    scene.updateMatrixWorld(true);
    const mesh = scene.getObjectByProperty("isMesh", true);
    if (!(mesh instanceof THREE.Mesh)) throw new Error(`No mesh in ${path}`);
    const result = mesh.geometry.clone();
    for (const name of ["position", "normal"]) {
      const attribute = result.getAttribute(name);
      const values = new Float32Array(attribute.count * 3);
      for (let i = 0; i < attribute.count; i++) {
        values.set([attribute.getX(i), attribute.getY(i), attribute.getZ(i)], i * 3);
      }
      result.setAttribute(name, new THREE.BufferAttribute(values, 3));
    }
    result.applyMatrix4(mesh.matrixWorld);
    adjust?.(result);
    return result;
  }, [adjust, path, scene]);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}
