import React, { useEffect, useState, Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Grid, Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { VRMLoaderPlugin, VRMUtils, VRM } from '@pixiv/three-vrm';
import { Emotion, Action } from '../../domain/models/AIModels';

interface ModelProps {
  url: string;
  emotion: Emotion;
  action: Action;
  onLoaded?: (data: { boneCount: number }) => void;
  onLoading?: (loading: boolean) => void;
}

interface VRMAvatarProps {
  url: string | null;
  emotion: Emotion;
  action: Action;
  onLoaded?: (data: { boneCount: number }) => void;
  onLoading?: (loading: boolean) => void;
}

function VRMModel({ url, emotion, action, onLoaded, onLoading }: ModelProps) {
  const [vrm, setVrm] = useState<VRM | null>(null);
  const [loading, setLoading] = useState(true);
  const proxyGroupRef = useRef<THREE.Group>(new THREE.Group());
  const proxyMixerRef = useRef<THREE.AnimationMixer | null>(null);
  const proxyActionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const mixamoBonesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const currentActionNameRef = useRef<string>('neutral');

  useEffect(() => {
    if (!url) return;
    setLoading(true);
    if (onLoading) onLoading(true);
    
    const loadAssets = async () => {
      try {
        const gltfLoader = new GLTFLoader();
        gltfLoader.register((parser) => new VRMLoaderPlugin(parser));
        const fbxLoader = new FBXLoader();
        const gltf = await gltfLoader.loadAsync(url);
        const vrmData = gltf.userData.vrm as VRM;
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.combineSkeletons(gltf.scene);

        const box = new THREE.Box3().setFromObject(vrmData.scene);
        const center = box.getCenter(new THREE.Vector3());
        vrmData.scene.position.set(-center.x, -box.min.y, -center.z);

        const animFiles = { 'neutral': '/animations/Neutral Idle.fbx', 'happy': '/animations/Happy Idle.fbx', 'sad': '/animations/Sad Idle.fbx', 'talking': '/animations/Talking.fbx' };
        const animKeys = Object.keys(animFiles);
        const fbxs = await Promise.all(Object.values(animFiles).map(path => fbxLoader.loadAsync(path)));
        const proxyModel = fbxs[0]; 
        proxyGroupRef.current.clear();
        proxyGroupRef.current.add(proxyModel);
        const mixer = new THREE.AnimationMixer(proxyModel);
        const actions: Record<string, THREE.AnimationAction> = {};
        const boneMap = new Map<string, THREE.Object3D>();
        proxyModel.traverse((obj) => { if (obj.name.includes('mixamorig')) boneMap.set(obj.name.replace(/ /g, '').replace(/:/g, ''), obj); });
        mixamoBonesRef.current = boneMap;
        fbxs.forEach((fbx, index) => { if (fbx.animations.length > 0) actions[animKeys[index]] = mixer.clipAction(fbx.animations[0]); });
        if (actions['neutral']) actions['neutral'].play();
        proxyMixerRef.current = mixer;
        proxyActionsRef.current = actions;
        setVrm(vrmData);
        setLoading(false);
        if (onLoading) onLoading(false);
        if (onLoaded) onLoaded({ boneCount: 50 });
      } catch (err) { console.error(err); setLoading(false); }
    };
    loadAssets();
  }, [url]);

  useEffect(() => {
    if (!proxyMixerRef.current) return;
    let next = action === 'speaking' ? 'talking' : (emotion === 'happy' ? 'happy' : (emotion === 'angry' ? 'sad' : 'neutral'));
    if (currentActionNameRef.current !== next) {
      const prev = proxyActionsRef.current[currentActionNameRef.current];
      const nextAction = proxyActionsRef.current[next];
      if (nextAction) { if (prev) prev.fadeOut(0.4); nextAction.reset().fadeIn(0.4).play(); currentActionNameRef.current = next; }
    }
  }, [action, emotion]);

  useFrame((state, delta) => {
    if (vrm && proxyMixerRef.current && vrm.humanoid) {
      proxyMixerRef.current.update(delta);
      vrm.update(delta);
      if (vrm.expressionManager) {
        const t = performance.now() * 0.001;
        vrm.expressionManager.setValue(emotion === 'happy' ? 'joy' : (emotion === 'surprised' ? 'surprise' : (emotion === 'angry' ? 'angry' : 'neutral')) as any, 1);
        vrm.expressionManager.setValue('blink', Math.pow(Math.sin(t * 0.5), 50) > 0.5 ? 1 : 0);
        if (action === 'speaking') vrm.expressionManager.setValue('aa', Math.abs(Math.sin(t * 15)) * 0.6); else vrm.expressionManager.setValue('aa', 0);
      }
    }
  });

  return loading ? <Html center><div className="text-cyan-400 font-bold">CARGANDO VRM...</div></Html> : <primitive object={vrm!.scene} />;
}

// --- READY PLAYER ME LOGIC (Nueva Estrategia) ---
function RPMModel({ url, emotion, action, onLoaded, onLoading }: ModelProps) {
  const { scene } = useGLTF(url);
  const [animations, setAnimations] = useState<Record<string, THREE.AnimationClip>>({});
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentActionNameRef = useRef<string>('neutral');

  useMemo(() => {
    scene.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.frustumCulled = false;
        if (obj.material) {
          obj.material.side = THREE.DoubleSide;
        }
      }
    });
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    scene.position.set(-center.x, -box.min.y, -center.z);
    console.log("RPM Engine: Scene Stabilized and Centered");
  }, [scene]);

  useEffect(() => {
    const fbxLoader = new FBXLoader();
    const animFiles = { 
      'neutral': '/animations/Neutral Idle.fbx', 
      'happy': '/animations/Happy Idle.fbx', 
      'sad': '/animations/Sad Idle.fbx', 
      'talking': '/animations/Talking.fbx' 
    };

    const loadAnims = async () => {
      onLoading?.(true);
      try {
        const animPromises = Object.entries(animFiles).map(async ([key, path]) => {
          const fbx = await fbxLoader.loadAsync(path);
          const clip = fbx.animations[0].clone();
          clip.tracks.forEach(track => {
            track.name = track.name.replace('mixamorig:', '').replace('mixamorig', '');
            if (track.name.endsWith('.position')) {
              for (let i = 0; i < track.values.length; i++) {
                track.values[i] *= 0.01;
              }
            }
          });
          return { key, clip };
        });
        const fbxs = await Promise.all(animPromises);
        const anims: any = {};
        fbxs.forEach(a => anims[a.key] = a.clip);
        setAnimations(anims);
        onLoading?.(false);
        onLoaded?.({ boneCount: 60 });
      } catch (err) {
        console.error("RPM Engine Error:", err);
        onLoading?.(false);
      }
    };
    loadAnims();
  }, [url]);

  useEffect(() => {
    if (!scene || Object.keys(animations).length === 0) return;
    const mixer = new THREE.AnimationMixer(scene);
    const actions: any = {};
    Object.entries(animations).forEach(([key, clip]) => {
      actions[key] = mixer.clipAction(clip);
    });
    if (actions['neutral']) actions['neutral'].play();
    mixerRef.current = mixer;
    actionsRef.current = actions;
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [scene, animations]);

  useEffect(() => {
    if (!mixerRef.current) return;
    let next = action === 'speaking' ? 'talking' : (emotion === 'happy' ? 'happy' : (emotion === 'angry' ? 'sad' : 'neutral'));
    if (currentActionNameRef.current !== next) {
      const prev = actionsRef.current[currentActionNameRef.current];
      const nextAction = actionsRef.current[next];
      if (nextAction) { if (prev) prev.fadeOut(0.4); nextAction.reset().fadeIn(0.4).play(); currentActionNameRef.current = next; }
    }
  }, [action, emotion]);

  useFrame((state, delta) => {
    mixerRef.current?.update(delta);
    scene.traverse((obj: any) => {
      if (obj.isMesh && obj.morphTargetInfluences) {
        const t = performance.now() * 0.001;
        const blinkIndex = obj.morphTargetDictionary?.['eyeBlinkLeft'] || obj.morphTargetDictionary?.['EyeBlinkLeft'];
        if (blinkIndex !== undefined) {
          const bValue = Math.pow(Math.sin(t * 0.5), 50) > 0.5 ? 1 : 0;
          obj.morphTargetInfluences[blinkIndex] = bValue;
          const blinkRight = obj.morphTargetDictionary?.['eyeBlinkRight'] || obj.morphTargetDictionary?.['EyeBlinkRight'];
          if (blinkRight !== undefined) obj.morphTargetInfluences[blinkRight] = bValue;
        }
        const mouthOpenIndex = obj.morphTargetDictionary?.['mouthOpen'] || obj.morphTargetDictionary?.['MouthOpen'] || obj.morphTargetDictionary?.['jawOpen'];
        if (mouthOpenIndex !== undefined) {
          if (action === 'speaking') {
            obj.morphTargetInfluences[mouthOpenIndex] = Math.abs(Math.sin(t * 15)) * 0.6;
          } else {
            obj.morphTargetInfluences[mouthOpenIndex] = 0;
          }
        }
      }
    });
  });

  return <primitive object={scene} />;
}

export function VRMAvatar({ url, emotion, action, onLoaded, onLoading }: VRMAvatarProps) {
  const isVRM = url?.toLowerCase().endsWith('.vrm');

  return (
    <div className="w-full h-full bg-[#05060a]">
      <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 1.3, 2]} fov={35} />
          <ambientLight intensity={1.5} />
          <spotLight position={[5, 5, 5]} angle={0.15} penumbra={1} intensity={2} castShadow />
          <Environment preset="city" />
          
          {isVRM ? (
            <VRMModel url={url!} emotion={emotion} action={action} onLoaded={onLoaded} onLoading={onLoading} />
          ) : (
            <RPMModel url={url!} emotion={emotion} action={action} onLoaded={onLoaded} onLoading={onLoading} />
          )}

          <Grid infiniteGrid fadeDistance={12} cellColor="#1e293b" sectionColor="#22d3ee" />
          <OrbitControls target={[0, 1.1, 0]} enableDamping dampingFactor={0.05} makeDefault />
        </Suspense>
      </Canvas>
    </div>
  );
}
