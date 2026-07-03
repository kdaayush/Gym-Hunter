import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const HunterAvatar = ({ rank = 'E_RANK', level = 1 }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 300;
    const height = containerRef.current.clientHeight || 350;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 8;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // Rank-based color configuration
    let coreColor = 0x94a3b8; // Slate (E)
    if (rank.startsWith('D')) coreColor = 0x10b981; // Green
    else if (rank.startsWith('C')) coreColor = 0x00d4ff; // Cyan
    else if (rank.startsWith('B')) coreColor = 0x3b82f6; // Blue
    else if (rank.startsWith('A')) coreColor = 0xa855f7; // Purple
    else if (rank.startsWith('S')) coreColor = 0xff007f; // Pink/Magenta

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(coreColor, 2, 20);
    pointLight.position.set(0, 2, 4);
    scene.add(pointLight);

    // Procedural geometry groups
    const avatarGroup = new THREE.Group();

    // Core Orb
    const orbGeo = new THREE.IcosahedronGeometry(1.5, 2);
    const orbMat = new THREE.MeshPhongMaterial({
      color: coreColor,
      emissive: coreColor,
      emissiveIntensity: 0.8,
      wireframe: true,
      transparent: true,
      opacity: 0.9
    });
    const coreOrb = new THREE.Mesh(orbGeo, orbMat);
    avatarGroup.add(coreOrb);

    // Orbiting Shield Ring
    const ringGeo = new THREE.TorusGeometry(2.3, 0.08, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: coreColor,
      roughness: 0.1,
      metalness: 0.8
    });
    const shieldRing1 = new THREE.Mesh(ringGeo, ringMat);
    shieldRing1.rotation.x = Math.PI / 3;
    avatarGroup.add(shieldRing1);

    const shieldRing2 = new THREE.Mesh(ringGeo, ringMat);
    shieldRing2.rotation.x = -Math.PI / 3;
    shieldRing2.rotation.y = Math.PI / 4;
    avatarGroup.add(shieldRing2);

    scene.add(avatarGroup);

    // Animation loop
    let animationFrameId;
    const animate = () => {
      coreOrb.rotation.y += 0.005;
      coreOrb.rotation.x += 0.003;

      shieldRing1.rotation.z += 0.01;
      shieldRing2.rotation.z -= 0.008;

      avatarGroup.rotation.y += 0.002;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      orbGeo.dispose();
      orbMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [rank, level]);

  return (
    <div className="relative w-full h-full flex items-center justify-center min-h-[300px]">
      <div ref={containerRef} className="w-full h-full absolute inset-0" />
      <div className="absolute bottom-4 text-center font-display pointer-events-none select-none z-10">
        <span className="text-[10px] text-hunter-light tracking-widest uppercase">3D CORE VISUALIZER</span>
        <h4 className="text-sm font-black text-white uppercase tracking-wider">{rank.replace(/_/g, ' ')}</h4>
        <span className="text-xs text-hunter-primary font-bold">LEVEL {level}</span>
      </div>
    </div>
  );
};

export default HunterAvatar;
