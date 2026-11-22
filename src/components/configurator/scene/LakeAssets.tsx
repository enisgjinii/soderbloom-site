"use client";

import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import type { ResolvedLayout } from "@/lib/dock/types";
import { noise2, shoreOffset, terrainY } from "./terrain";

const SCENE_ASSETS = "/models/dock/scene";
const FEET_PER_METER = 1 / 0.3048;
const textureLoaders = new WeakMap<THREE.WebGLRenderer, KTX2Loader>();

function compressedTextures(renderer: THREE.WebGLRenderer) {
  let loader = textureLoaders.get(renderer);
  if (!loader) {
    loader = new KTX2Loader().setTranscoderPath(`${SCENE_ASSETS}/basis/`).setWorkerLimit(2).detectSupport(renderer);
    textureLoaders.set(renderer, loader);
  }
  return loader;
}

function VegetationBatch({ low, reeds = false }: { low: boolean; reeds?: boolean }) {
  const renderer = useThree((s) => s.gl);
  const asset = reeds ? "common-reed" : "norway-spruce";
  const { scene } = useLoader(GLTFLoader, `${SCENE_ASSETS}/${asset}.glb`, (loader) => {
    loader.setKTX2Loader(compressedTextures(renderer)).setMeshoptDecoder(MeshoptDecoder);
  });
  const batch = useMemo(() => {
    scene.updateMatrixWorld(true);
    const trees = new THREE.Group();
    const placement = new THREE.Object3D();
    const matrices: THREE.Matrix4[] = [];
    const count = reeds ? (low ? 12 : 25) : (low ? 18 : 38);
    for (let i = 0; i < count; i++) {
      const row = i % 3;
      const seed = i * 11.3;
      const spread = (i - count / 2) * (low ? 9 : 5.8);
      const side = i % 2 ? -1 : 1;
      const z = reeds
        ? side * (5.4 + Math.floor(i / 2) * 2.3 + noise2(seed + 1, 12) * 3.7)
        : spread + noise2(seed, 12) * 8;
      const x = reeds
        ? shoreOffset(z) - 0.28 - noise2(seed, 2) ** 2 * 2.4
        : -18 - row * 16 - noise2(seed, 4) * 22;
      const size = reeds ? 0.28 + noise2(seed, 25) * 0.64 : 0.53 + noise2(seed, 25) * 0.55;
      placement.position.set(x, terrainY(x, z) - 0.07, z);
      placement.rotation.y = noise2(seed, 0) * Math.PI * 2;
      placement.scale.setScalar(size);
      placement.updateMatrix();
      matrices.push(placement.matrix.clone());
    }
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const mesh = new THREE.InstancedMesh(node.geometry, node.material, matrices.length);
      const matrix = new THREE.Matrix4();
      matrices.forEach((position, i) => mesh.setMatrixAt(i, matrix.multiplyMatrices(position, node.matrixWorld)));
      mesh.castShadow = !low && !reeds;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      trees.add(mesh);
    });
    return trees;
  }, [low, reeds, scene]);
  useLayoutEffect(() => () => {
    batch.traverse((object) => {
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
  }, [batch]);
  return <primitive object={batch} dispose={null} />;
}

export function ShoreVegetation({ low }: { low: boolean }) {
  return (
    <>
      <VegetationBatch low={low} />
      <VegetationBatch low={low} reeds />
    </>
  );
}

function canoePlacement(layout: ResolvedLayout): [number, number] | undefined {
  const kit = layout.byId.get("kit");
  if (!kit || kit.len < 16) return;
  const x = Math.max(8.7, Math.min(13, kit.len * 0.35));
  for (const side of [1, -1]) {
    const z = side * (kit.wid / 2 + 8);
    const blocked = layout.parts.some(({ bbox }) =>
      bbox.x0 < x + 8.45 && bbox.x1 > x - 8.45 && bbox.z0 < z + 5 && bbox.z1 > z - 5);
    const obstructed = layout.accessories.some(({ center }) =>
      Math.abs(center[0] - x) < 9 && Math.abs(center[1] - z) < 5.5);
    if (!blocked && !obstructed) return [x, z];
  }
}

function CanoeModel({ x, z }: { x: number; z: number }) {
  const { scene } = useGLTF(`${SCENE_ASSETS}/red-canoe.glb`, false);
  const model = useMemo(() => {
    const object = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(object);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const length = Math.max(size.x, size.z);
    object.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
    if (size.z > size.x) object.rotation.y = Math.PI / 2;
    object.traverse((node) => {
      if (node instanceof THREE.Mesh) node.castShadow = node.receiveShadow = true;
    });
    const pivot = new THREE.Group();
    pivot.add(object);
    pivot.scale.setScalar(4.8 * FEET_PER_METER / length);

    // The source canoe is an open shell. Add a shallow interior floor so the
    // reflective lake plane cannot show through its missing underside.
    const floorShape = new THREE.Shape();
    floorShape.moveTo(-5.1, 0);
    floorShape.quadraticCurveTo(-5.0, 0.28, -4.65, 0.42);
    floorShape.quadraticCurveTo(-3.4, 0.72, 0, 0.75);
    floorShape.quadraticCurveTo(3.4, 0.72, 4.65, 0.42);
    floorShape.quadraticCurveTo(5.0, 0.28, 5.1, 0);
    floorShape.quadraticCurveTo(5.0, -0.28, 4.65, -0.42);
    floorShape.quadraticCurveTo(3.4, -0.72, 0, -0.75);
    floorShape.quadraticCurveTo(-3.4, -0.72, -4.65, -0.42);
    floorShape.quadraticCurveTo(-5.0, -0.28, -5.1, 0);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: "#781b1b", roughness: 0.78, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(new THREE.ShapeGeometry(floorShape, 16), floorMaterial);
    floor.name = "canoe-interior-floor";
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.62;
    floor.receiveShadow = true;
    pivot.add(floor);
    return pivot;
  }, [scene]);
  return <primitive object={model} position={[x, -0.16, z]} dispose={null} />;
}

export function ScaleCanoe({ layout }: { layout: ResolvedLayout }) {
  const placement = canoePlacement(layout);
  if (!placement) return null;
  return <CanoeModel x={placement[0]} z={placement[1]} />;
}
