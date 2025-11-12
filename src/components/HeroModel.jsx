import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import camera0 from "../../horencweb.glb(1).json";
import camera1 from "../../horencweb.glb(2).json";
import camera2 from "../../horencweb.glb(3).json";
import camera3 from "../../horencweb.glb(4).json";

const MODEL_PATH = "/horencweb-opt.glb";
const TARGET_SCENE_SIZE = 350; // normalized max dimension so hero cameras see the plan
const CAMERA_SOURCES = [camera0, camera1, camera2, camera3];
const CAMERA_POS_EPS = 0.0004;
const CAMERA_ROT_EPS = 0.0001;
const DPR_RANGE = [0.6, 1]; // clamp pixel ratio to keep render cost predictable

const CAMERA_KEYFRAMES = CAMERA_SOURCES.map((cam)=>{
  const matrix = new THREE.Matrix4().fromArray(cam.object.matrix);
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  matrix.decompose(position, quaternion, scale);
  return { position, quaternion };
});

const INITIAL_CAMERA = CAMERA_KEYFRAMES[0] ?? {
  position: new THREE.Vector3(0, 1.1, 6),
  quaternion: new THREE.Quaternion()
};

function getCameraState(progress){
  if(CAMERA_KEYFRAMES.length === 0){
    return {
      position: INITIAL_CAMERA.position.clone(),
      quaternion: INITIAL_CAMERA.quaternion.clone()
    };
  }

  if(CAMERA_KEYFRAMES.length === 1){
    return {
      position: CAMERA_KEYFRAMES[0].position.clone(),
      quaternion: CAMERA_KEYFRAMES[0].quaternion.clone()
    };
  }

  const p = THREE.MathUtils.clamp(progress, 0, 1);
  const span = CAMERA_KEYFRAMES.length - 1;
  const scaled = p * span;
  const i = Math.floor(scaled);
  const j = Math.min(i + 1, span);
  const t = scaled - i;

  return {
    position: CAMERA_KEYFRAMES[i].position.clone().lerp(CAMERA_KEYFRAMES[j].position, t),
    quaternion: CAMERA_KEYFRAMES[i].quaternion.clone().slerp(CAMERA_KEYFRAMES[j].quaternion, t)
  };
}

function Lights(){
  return (
    <>
      <hemisphereLight intensity={0.5} groundColor="#333" />
      <directionalLight intensity={0.85} position={[5, 7, 6]} />
      <directionalLight intensity={0.35} position={[-4, 3, -2]} />
    </>
  );
}

function HeroCamera({ progress=0 }){
  const { camera, invalidate } = useThree();
  const targetRef = useRef(getCameraState(progress));
  const animatingRef = useRef(true);

  useEffect(()=>{
    targetRef.current = getCameraState(progress);
    animatingRef.current = true;
    invalidate();
  }, [progress, invalidate]);

  useEffect(()=>{
    invalidate();
  }, [invalidate]);

  useFrame((state, dt)=>{
    if(!animatingRef.current){
      return;
    }

    const target = targetRef.current;
    const factor = 1 - Math.exp(-3.2 * dt);
    camera.position.lerp(target.position, factor);
    camera.quaternion.slerp(target.quaternion, 1 - Math.exp(-4 * dt));
    camera.updateProjectionMatrix();

    const posDiff = camera.position.distanceToSquared(target.position);
    const rotDiff = 1 - Math.abs(camera.quaternion.dot(target.quaternion));
    if(posDiff <= CAMERA_POS_EPS && rotDiff <= CAMERA_ROT_EPS){
      animatingRef.current = false;
      return;
    }

    state.invalidate();
  });

  return null;
}

function Model(){
  const gltf = useLoader(GLTFLoader, MODEL_PATH, (loader)=>{
    loader.setMeshoptDecoder(MeshoptDecoder);
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/");
    loader.setDRACOLoader(draco);
  });

  // clone + material tweaks
  const scene = useMemo(()=>{
    if(!gltf?.scene){
      return null;
    }

    const cloned = gltf.scene.clone(true);
    cloned.traverse((o)=>{
      if(o.isMesh){
        const mats = Array.isArray(o.material)? o.material : [o.material];
        mats.forEach(m=>{
          if(!m) return;
          m.envMapIntensity = 1.0;
          m.roughness = Math.min(m.roughness ?? 0.6, 0.55);
          m.metalness = m.metalness ?? 0.2;
        });
      }
    });

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDimension = Math.max(size.x, size.y, size.z);
    const pivot = new THREE.Vector3(
      (box.min.x + box.max.x) * 0.5,
      box.min.y,
      (box.min.z + box.max.z) * 0.5
    );
    const scale = maxDimension > 0 ? TARGET_SCENE_SIZE / maxDimension : 1;

    cloned.position.sub(pivot);
    cloned.updateMatrixWorld(true);

    const root = new THREE.Group();
    root.add(cloned);
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);

    return root;
  }, [gltf.scene]);

  if(!scene){
    return null;
  }

  return <primitive object={scene} />;
}

export default function HeroModel({ progress=0 }){
  return (
    <Canvas
      shadows={false}
      dpr={DPR_RANGE}
      frameloop="demand"
      camera={{ position: INITIAL_CAMERA.position.toArray(), fov: 34 }}
      gl={{ antialias: true, powerPreference: "low-power", outputColorSpace: THREE.SRGBColorSpace }}
      toneMapping={THREE.ACESFilmicToneMapping}
      toneMappingExposure={0.95}
      style={{ width: "100%", height: "100%", pointerEvents: "none" }}
    >
      <color attach="background" args={["#07101c"]} />
      <HeroCamera progress={progress} />
      <Suspense fallback={null}>
        <Lights />
        <Model />
      </Suspense>
    </Canvas>
  );
}
