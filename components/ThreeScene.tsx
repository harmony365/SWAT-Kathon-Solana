// Descripcion: components/ThreeScene.tsx - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import solanaLogo from '../assets/solana-logo-transparent.png';

export default function ThreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x00000c, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.set(0, 0, 4.2);

    function resize() {
      const W = window.innerWidth, H = window.innerHeight;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    // ── BRAIN GEOMETRY ────────────────────────────────────────────────────────────
    const brainGeo = new THREE.IcosahedronGeometry(1.1, 5);
    const posArr = brainGeo.attributes.position;
    for (let i = 0; i < posArr.count; i++) {
      const x = posArr.getX(i), y = posArr.getY(i), z = posArr.getZ(i);
      const len = Math.sqrt(x * x + y * y + z * z);
      const nx = x / len, ny = y / len, nz = z / len;

      const flatBot = ny < -0.4 ? 1 + ny * 0.35 : 1;
      const hemi = Math.abs(nx) * 0.18;

      const fold1 = Math.sin(nx * 4.5 + ny * 3.2) * Math.cos(nz * 3.8) * 0.095;
      const fold2 = Math.sin(ny * 6.1 + nz * 5.4) * Math.cos(nx * 4.2) * 0.07;
      const fold3 = Math.sin(nz * 8 + nx * 7) * Math.cos(ny * 6) * 0.04;
      const fold4 = Math.sin(nx * 12 + ny * 9 + nz * 8) * 0.02;

      const frontal = nx > 0 && ny > 0 && nz > 0 ? ny * nz * nx * 0.18 : 0;
      const occipital = nx < -0.2 && ny < 0.1 ? Math.abs(nx) * 0.1 : 0;

      const disp = flatBot * (1 + hemi + fold1 + fold2 + fold3 + fold4 + frontal + occipital);
      posArr.setXYZ(i, x * disp, y * disp, z * disp);
    }
    brainGeo.computeVertexNormals();

    const brainMat = new THREE.MeshPhongMaterial({
      color: 0x1a3a6e,
      emissive: 0x0a1a40,
      specular: 0x4488ff,
      shininess: 80,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      wireframe: false,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1E6FCC,
      transparent: true,
      opacity: 0.22,
      wireframe: true,
    });

    const brainMesh = new THREE.Mesh(brainGeo, brainMat);
    const wireMesh = new THREE.Mesh(brainGeo, wireMat);

    const brainGroup = new THREE.Group();
    brainGroup.add(brainMesh);
    brainGroup.add(wireMesh);
    scene.add(brainGroup);

    // ── INNER GLOW SPHERE ─────────────────────────────────────────────────────────
    const glowGeo = new THREE.SphereGeometry(0.75, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x0d3080, transparent: true, opacity: 0.12, side: THREE.BackSide,
    });
    brainGroup.add(new THREE.Mesh(glowGeo, glowMat));

    // ── SOLANA CORE LOGO ──────────────────────────────────────────────────────────
    const logoMap = new THREE.TextureLoader().load(solanaLogo.src);
    const logoMat = new THREE.SpriteMaterial({ 
      map: logoMap, color: 0x00FFA3, transparent: true, opacity: 0.95, depthTest: false 
    });
    const logoSprite = new THREE.Sprite(logoMat);
    // Ajustar escala según las proporciones de la imagen (más ancho que alto)
    logoSprite.scale.set(0.9, 0.9, 1);
    brainGroup.add(logoSprite);

    // ── NEURAL SURFACE NODES ──────────────────────────────────────────────────────
    const SURFACE_N = 180;
    const surfaceNodes: any[] = [];
    const nodeColors = [0x1E90FF, 0xFF8C00, 0x00FFB0, 0xFF3B3B, 0x8B5CF6, 0xFFD700];

    for (let i = 0; i < SURFACE_N; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / SURFACE_N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      let x = Math.sin(phi) * Math.cos(theta);
      let y = Math.cos(phi);
      let z = Math.sin(phi) * Math.sin(theta);

      const fold1 = Math.sin(x * 4.5 + y * 3.2) * Math.cos(z * 3.8) * 0.095;
      const fold2 = Math.sin(y * 6.1 + z * 5.4) * Math.cos(x * 4.2) * 0.07;
      const flatBot = y < -0.4 ? 1 + y * 0.35 : 1;
      const disp = flatBot * (1 + Math.abs(x) * 0.18 + fold1 + fold2) * 1.12;
      x *= disp; y *= disp; z *= disp;

      const col = nodeColors[Math.floor(Math.random() * nodeColors.length)];
      const isData = Math.random() < 0.35;
      const geo = new THREE.SphereGeometry(isData ? 0.028 : 0.016, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: isData ? 0.9 : 0.55 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      brainGroup.add(mesh);

      surfaceNodes.push({
        mesh, col, isData,
        baseX: x, baseY: y, baseZ: z,
        phase: Math.random() * Math.PI * 2,
        freq: 0.4 + Math.random() * 0.8,
        pulseT: Math.random() * 100,
      });
    }

    // ── FLOATING DATA NODES ───────────────────────────────────────────────────────
    const floatNodes: any[] = [];
    const FLOAT_N = 22;

    for (let i = 0; i < FLOAT_N; i++) {
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      const r = 1.6 + Math.random() * 0.9;
      const col = nodeColors[Math.floor(Math.random() * nodeColors.length)];

      const geo = new THREE.SphereGeometry(0.038, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 });
      const mesh = new THREE.Mesh(geo, mat);

      const bx = Math.sin(theta) * Math.cos(phi) * r;
      const by = (Math.random() - 0.5) * 2.2;
      const bz = Math.sin(theta) * Math.sin(phi) * r;
      mesh.position.set(bx, by, bz);
      scene.add(mesh);

      floatNodes.push({
        mesh, col,
        baseX: bx, baseY: by, baseZ: bz,
        orbitSpeed: 0.003 + Math.random() * 0.008,
        orbitPhase: Math.random() * Math.PI * 2,
        bobSpeed: 0.008 + Math.random() * 0.006,
        bobPhase: Math.random() * Math.PI * 2,
        bobAmp: 0.12 + Math.random() * 0.18,
      });
    }

    // ── SYNAPTIC CONNECTIONS ──────────────────────────────────────────────────────
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x1E90FF, transparent: true, opacity: 0.18,
    });

    const connections: any[] = [];
    floatNodes.forEach((fn) => {
      const sorted = [...surfaceNodes].sort((a, b) => {
        const da = fn.mesh.position.distanceTo(a.mesh.position);
        const db = fn.mesh.position.distanceTo(b.mesh.position);
        return da - db;
      });
      sorted.slice(0, 2).forEach(sn => {
        const pts = [fn.mesh.position.clone(), sn.mesh.position.clone()];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(geo, lineMat.clone());
        scene.add(line);
        connections.push({ line, fn, sn, hot: false, hotTimer: 0 });
      });
    });

    for (let i = 0; i < 60; i++) {
      const a = surfaceNodes[Math.floor(Math.random() * surfaceNodes.length)];
      const b = surfaceNodes[Math.floor(Math.random() * surfaceNodes.length)];
      const d = a.mesh.position.distanceTo(b.mesh.position);
      if (d > 0.4 && d < 1.4) {
        const pts = [a.mesh.position.clone(), b.mesh.position.clone()];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({ color: 0x0d4aaa, transparent: true, opacity: 0.12 });
        const line = new THREE.Line(geo, mat);
        brainGroup.add(line);
      }
    }

    // ── PARTICLE FIELD ────────────────────────────────────────────────────────────
    const starGeo = new THREE.BufferGeometry();
    const starVerts = [];
    for (let i = 0; i < 1200; i++) {
      starVerts.push((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x1a3a6e, size: 0.015, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Points(starGeo, starMat));

    // ── LIGHTING ──────────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x0a1a40, 0.8));
    const light1 = new THREE.PointLight(0x1E90FF, 2.2, 8);
    light1.position.set(2, 1.5, 2); scene.add(light1);
    const light2 = new THREE.PointLight(0xFF8C00, 1.4, 6);
    light2.position.set(-2, -1, 1); scene.add(light2);
    const light3 = new THREE.PointLight(0x8B5CF6, 0.9, 5);
    light3.position.set(0, 2, -2); scene.add(light3);

    // ── SCROLL STATE ──────────────────────────────────────────────────────────────
    let scrollY = window.scrollY, scrollProgress = 0, scrollSpeed = 0, lastScrollY = window.scrollY;
    
    // We need to query content element safely
    let scrollDecayId: any;
    
    const onScroll = () => {
      scrollY = window.scrollY;
      scrollSpeed = scrollY - lastScrollY;
      lastScrollY = scrollY;
      
      const contentEl = document.getElementById('content');
      const maxScroll = contentEl ? contentEl.scrollHeight * 0.6 : 2000;
      scrollProgress = Math.min(scrollY / maxScroll, 1);

      const hero = document.getElementById('hero');
      if (hero) {
        const fade = Math.max(0, 1 - scrollY / 260);
        hero.style.opacity = fade.toString();
        hero.style.transform = `translateY(${scrollY * 0.12}px)`;
      }

      clearTimeout(scrollDecayId);
      scrollDecayId = setTimeout(() => { scrollSpeed = 0; }, 80);
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    // Trigger once
    onScroll();

    // ── ANIMATE ───────────────────────────────────────────────────────────────────
    let t = 0;
    let reqId: number;
    function animate() {
      reqId = requestAnimationFrame(animate);
      t += 0.016;

      const sp = scrollProgress;
      const baseRotSpeed = 0.008;
      const scrollBoost = scrollSpeed * 0.018;
      brainGroup.rotation.y += baseRotSpeed + scrollBoost;
      brainGroup.rotation.x = Math.sin(t * 0.08) * 0.07;
      brainGroup.rotation.z = Math.sin(t * 0.051) * 0.035;

      const sc = 1 - sp * 0.32;
      brainGroup.scale.setScalar(sc);
      brainGroup.position.y = Math.sin(t * 0.45) * 0.07;
      
      // Animate Solana Logo color dynamically with scroll
      // Math: Base hue 0.45 is light green (#00FFA3 like), shifting to 0.8 (purple/magenta)
      const hue = (0.45 + sp * 0.4) % 1.0;
      logoMat.color.setHSL(hue, 1.0, 0.6);

      surfaceNodes.forEach((n: any) => {
        n.pulseT += 0.016;
        const pulse = 0.5 + 0.5 * Math.sin(n.pulseT * n.freq + n.phase);
        const s = n.isData ? 0.8 + pulse * 0.6 : 0.5 + pulse * 0.3;
        n.mesh.scale.setScalar(s);
        n.mesh.material.opacity = n.isData ? 0.4 + pulse * 0.55 : 0.2 + pulse * 0.35;
      });

      connections.forEach((c: any) => {
        if (!c.hot && Math.random() < 0.003) { c.hot = true; c.hotTimer = 0; }
        if (c.hot) {
          c.hotTimer += 0.016;
          c.line.material.color.setHex(0xFF8C00);
          c.line.material.opacity = 0.7 * Math.sin(c.hotTimer * 8);
          if (c.hotTimer > 1.2) { c.hot = false; c.line.material.color.setHex(0x1E90FF); c.line.material.opacity = 0.18; }
        }
        const pts = [c.fn.mesh.position.clone(), c.sn.mesh.position.clone()];
        c.line.geometry.setFromPoints(pts);
      });

      floatNodes.forEach((fn: any) => {
        const angle = fn.orbitPhase + t * fn.orbitSpeed;
        const r = Math.sqrt(fn.baseX * fn.baseX + fn.baseZ * fn.baseZ);
        fn.mesh.position.x = Math.cos(angle) * r;
        fn.mesh.position.z = Math.sin(angle) * r;
        fn.mesh.position.y = fn.baseY + Math.sin(t * fn.bobSpeed + fn.bobPhase) * fn.bobAmp;
        const pulse = 0.8 + 0.2 * Math.sin(t * 1.2 + fn.orbitPhase);
        fn.mesh.scale.setScalar(pulse);
      });

      light1.intensity = 2.2 + Math.sin(t * 0.6) * 0.4;
      light2.intensity = 1.4 + Math.sin(t * 0.4 + 1) * 0.3;

      camera.position.x = Math.sin(t * 0.07) * 0.08;
      camera.position.y = Math.cos(t * 0.05) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      clearTimeout(scrollDecayId);
      cancelAnimationFrame(reqId);
      renderer.dispose();
      // Additional cleanup of Three.js objects can be done here to avoid memory leaks
    };
  }, []);

  return <canvas id="three-canvas" ref={canvasRef}></canvas>;
}
