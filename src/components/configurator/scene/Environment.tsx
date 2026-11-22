"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Environment, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Water } from "three/addons/objects/Water.js";
import { ShoreVegetation } from "./LakeAssets";
import { waterNormalMap } from "./materials";
import { groundY, noise2, shoreOffset, terrainY } from "./terrain";

/** Shore + lake bed: a 2D height-field with a curved shoreline, sandy beach strip, grass and lake bed. */
export function Terrain() {
  const ground = useTexture("/models/dock/shore-ground.jpg");
  const texture = useMemo(() => {
    const image = ground.clone();
    image.wrapS = image.wrapT = THREE.RepeatWrapping;
    image.colorSpace = THREE.SRGBColorSpace;
    image.anisotropy = 8;
    return image;
  }, [ground]);
  useLayoutEffect(() => () => texture.dispose(), [texture]);

  const geo = useMemo(() => {
    // Follow the shoreline with a row of vertices at the waterline. The close
    // rows keep the sand transition smooth as the bank curves away from the dock.
    const near = [-8, -6, -4, -2.8, -1.8, -1, -0.45, 0, 0.7, 2, 5, 9];
    const rows = [
      ...Array.from({ length: 26 }, (_, i) => -650 + 23 * i),
      ...Array.from({ length: 13 }, (_, i) => -73 + 5 * i),
      ...near,
      ...Array.from({ length: 60 }, (_, i) => 12 + 5 * i),
    ];
    const bankRows = [
      ...Array.from({ length: 25 }, (_, i) => -650 + 21.5 * i),
      ...Array.from({ length: 127 }, (_, i) => -126 + 2 * i),
      ...Array.from({ length: 25 }, (_, i) => 134 + 21.5 * i),
    ];
    const g = new THREE.PlaneGeometry(1, 1, rows.length - 1, bankRows.length - 1);
    g.rotateX(-Math.PI / 2);
    const pos = g.getAttribute("position");
    const uv = g.getAttribute("uv");
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const sand = new THREE.Color("#c0b597");
    const wet = new THREE.Color("#968979");
    const grassA = new THREE.Color("#657851");
    const grassB = new THREE.Color("#778d58");
    const bed = new THREE.Color("#91866b");
    const deep = new THREE.Color("#5d6e68");
    for (let i = 0; i < pos.count; i++) {
      const z = bankRows[Math.floor(i / rows.length)]!;
      const fromShore = rows[i % rows.length]!;
      const x = fromShore + shoreOffset(z);
      pos.setXYZ(i, x, groundY(fromShore), z);
      uv.setXY(i, x / 4.2 + Math.sin(z * 0.17) * 0.35, z / 4.2 + Math.sin(x * 0.19) * 0.32);
      const n = noise2(x, z);
      if (fromShore > 0) c.copy(bed).lerp(deep, Math.min(1, fromShore / 54));
      else if (fromShore > -2) c.copy(wet).lerp(sand, -fromShore / 2);
      else if (fromShore > -8) c.copy(sand).lerp(grassB, Math.min(1, Math.max(0, (-fromShore - 2) / 6 + (n - 0.5) * 0.55)));
      else c.copy(grassA).lerp(grassB, n);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} receiveShadow dispose={null}>
      <meshStandardMaterial map={texture} vertexColors roughness={1} />
    </mesh>
  );
}

const ROCKS = "/models/dock/shore-rocks/rock_moss_set_01_1k.gltf";

function ShoreRocks({ low }: { low: boolean }) {
  const { scene } = useGLTF(ROCKS, false, false);
  const instances = useMemo(() => {
    const rocks: THREE.Mesh[] = [];
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) rocks.push(obj);
    });
    const random = (i: number) => noise2(i * 13.71, i * 22.67);
    return Array.from({ length: low ? 14 : 32 }, (_, i) => {
      const rock = rocks[i % rocks.length]!;
      const side = i % 2 === 0 ? -1 : 1;
      const distance = Math.floor(i / 2);
      const z = side * (4.2 + distance * (low ? 4.8 : 2.1) + random(i) * 1.3);
      const x = shoreOffset(z) - 0.45 - (random(i + 4) ** 2) * 3.6;
      const size = 0.14 + random(i + 2) ** 2 * 0.77;
      return { rock, x, z, y: terrainY(x, z) - size * 0.1, size, yaw: random(i + 8) * Math.PI * 2 };
    });
  }, [scene, low]);

  return <group dispose={null}>{instances.map(({ rock, x, y, z, size, yaw }, i) => (
    <mesh key={i} geometry={rock.geometry} material={rock.material} position={[x, y, z]} rotation-y={yaw} scale={size} receiveShadow castShadow />
  ))}</group>;
}

/** Reflected dock and shoreline on desktop, with a lighter material on mobile. */
export function Lake({ animate, low }: { animate: boolean; low: boolean }) {
  const { invalidate } = useThree();
  const normalMap = useMemo(() => waterNormalMap(), []);
  const mirror = useMemo(() => {
    if (low) return null;
    const mesh = new Water(new THREE.PlaneGeometry(1600, 1600), {
      textureWidth: 640, textureHeight: 384, waterNormals: normalMap,
      waterColor: 0x315458, sunColor: 0xd0e0dc, alpha: 0.96, distortionScale: 0.92,
      sunDirection: new THREE.Vector3(-26, 46, 30).normalize(), fog: true,
    });
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.x = 40;
    mesh.receiveShadow = true;
    mesh.renderOrder = 1;
    mesh.material.transparent = true;
    mesh.material.fragmentShader = mesh.material.fragmentShader.replace(
      "* getShadowMask()", "* mix(0.58, 1.0, getShadowMask())",
    );
  mesh.material.uniforms.size!.value = 8;
    return mesh;
  }, [low, normalMap]);
  useLayoutEffect(() => () => {
    if (!mirror) return;
    const texture = mirror.material.uniforms.mirrorSampler?.value as THREE.Texture | undefined;
    texture?.renderTarget?.dispose();
    mirror.geometry.dispose();
    mirror.material.dispose();
  }, [mirror]);

  useEffect(() => {
    if (!animate || !mirror) return;
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 96 || document.hidden) return;
      last = t;
      mirror.material.uniforms.time!.value = t * 0.00065;
      invalidate();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, invalidate, mirror]);

  if (mirror) return <primitive object={mirror} dispose={null} />;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[40, 0, 0]} receiveShadow renderOrder={1}>
      <planeGeometry args={[1600, 1600]} />
      <meshPhysicalMaterial color="#31575a" roughness={0.16} ior={1.33} transparent opacity={0.96}
        normalMap={normalMap} normalScale={[0.22, 0.22]} envMapIntensity={1.1} />
    </mesh>
  );
}

export function SkyAndLight({ center, radius, shadowSize, low, showLake }: { center: [number, number]; radius: number; shadowSize: number; low: boolean; showLake: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const target = useRef<THREE.Object3D>(null);
  const sun: [number, number, number] = [center[0] - 26, 46, center[1] + 30];
  useLayoutEffect(() => {
    const l = light.current;
    const t = target.current;
    if (!l || !t) return;
    l.target = t;
    const cam = l.shadow.camera;
    cam.left = -radius;
    cam.right = radius;
    cam.top = radius;
    cam.bottom = -radius;
    cam.near = 1;
    cam.far = 140;
    cam.updateProjectionMatrix();
    l.shadow.bias = -0.0005;
    l.shadow.normalBias = 0.04;
  }, [radius, center]);
  return (
    <>
      <color attach="background" args={[showLake ? "#a1b3b5" : "#354654"]} />
      <fog attach="fog" args={showLake ? ["#a1b3b5", 120, 500] : ["#354654", 35, 160]} />
      <hemisphereLight args={["#e9f3ff", "#9f9888", 1.1]} />
      <directionalLight ref={light} position={sun} intensity={2.1} color="#fff4e5" castShadow shadow-mapSize={[shadowSize, shadowSize]} />
      <object3D ref={target} position={[center[0], 0, center[1]]} />
      <Suspense fallback={null}>
        <Environment
          files="/models/dock/radkow-lake-1k.hdr"
          environmentIntensity={0.76}
          environmentRotation={[0, -0.73, 0]}
        />
      </Suspense>
      {showLake ? (
        <Suspense fallback={null}>
          <Terrain />
          <ShoreRocks low={low} />
          <Suspense fallback={null}><ShoreVegetation low={low} /></Suspense>
        </Suspense>
      ) : (
        <mesh rotation-x={-Math.PI / 2} position-y={-9.15} receiveShadow>
          <planeGeometry args={[1000, 1000]} />
          <meshStandardMaterial color="#455765" roughness={0.92} />
        </mesh>
      )}
    </>
  );
}
