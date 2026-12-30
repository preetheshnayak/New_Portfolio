import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/soundEngine';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

const ROOM_COLORS = [0xff6a4d, 0x22d3ee, 0xa855f7, 0xf59e0b, 0x38bdf8, 0x10b981];
const ROOM_NAMES = ['01 · ABOUT', '02 · PROJECTS', '03 · INTERNSHIPS', '04 · SKILLS', '05 · EDU & ISRO', '06 · CONTACT'];
const ROOM_SPACING = 22; // z = 0, -22, -44, -66, -88, -110

function createRoomLabelTexture(label, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  context.fillStyle = 'rgba(4, 6, 12, 0.88)';
  context.strokeStyle = `#${color.toString(16).padStart(6, '0')}`;
  context.lineWidth = 5;
  context.beginPath();
  context.roundRect(10, 10, 1004, 124, 24);
  context.fill();
  context.stroke();
  context.font = '700 58px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#ffffff';
  context.shadowColor = `#${color.toString(16).padStart(6, '0')}`;
  context.shadowBlur = 18;
  context.fillText(label, 512, 72);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFloorTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#05070e';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 75);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSecurityGuard(side) {
  const guard = new THREE.Group();
  const uniform = new THREE.MeshStandardMaterial({
    color: 0x182238,
    metalness: 0.32,
    roughness: 0.62,
  });
  const vest = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.28,
    roughness: 0.58,
  });
  const skin = new THREE.MeshStandardMaterial({
    color: 0xc58b67,
    roughness: 0.88,
  });
  const hair = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.8,
  });
  const badge = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x92400e,
    emissiveIntensity: 0.35,
  });
  const weaponMaterial = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.6,
    metalness: 0.76,
    roughness: 0.32,
  });

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.29, 0.62, 4, 10),
    uniform
  );
  torso.position.y = 1.05;
  guard.add(torso);

  const vestPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.43, 0.08),
    vest
  );
  vestPanel.position.set(0, 1.1, 0.25);
  guard.add(vestPanel);

  const badgePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 0.035),
    badge
  );
  badgePlate.position.set(-0.12, 1.27, 0.3);
  guard.add(badgePlate);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 12),
    skin
  );
  head.position.set(0, 1.62, 0.04);
  guard.add(head);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    uniform
  );
  cap.position.set(0, 1.69, 0.02);
  guard.add(cap);

  [-0.065, 0.065].forEach((x) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 8),
      hair
    );
    eye.position.set(x, 1.63, 0.205);
    guard.add(eye);
  });

  [-1, 1].forEach((legSide) => {
    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.48, 4, 8),
      uniform
    );
    leg.position.set(legSide * 0.15, 0.37, 0);
    guard.add(leg);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.14, 0.36),
      hair
    );
    boot.position.set(legSide * 0.15, 0.08, 0.08);
    guard.add(boot);
  });

  const weaponX = side < 0 ? 0.3 : -0.3;
  [-1, 1].forEach((armSide) => {
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.42, 4, 8),
      uniform
    );
    arm.position.set(armSide * 0.36, 1.13, 0.09);
    arm.rotation.z = -armSide * 0.16;
    guard.add(arm);
  });

  const weapon = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.12, 0.5),
    weaponMaterial
  );
  weapon.position.set(weaponX, 1.18, 0.38);
  guard.add(weapon);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8),
    weaponMaterial
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(weaponX, 1.18, 0.72);
  guard.add(barrel);

  const muzzle = new THREE.Vector3(weaponX, 1.18, 0.86);
  const muzzleFlash = new THREE.PointLight(0xff6b35, 0, 3);
  muzzleFlash.position.copy(muzzle);
  guard.add(muzzleFlash);

  guard.position.set(side * 3.35, 0, 8);
  return { group: guard, muzzle, muzzleFlash, weapon, side };
}

/**
 * Builds an intricate, realistic multi-layered 3D Alien Starship
 * using sculpted LatheGeometry hull, glass cockpit dome, rotating
 * emitter ring with 12 plasma nodes, twin ion nacelles, and anti-gravity beam.
 */
function buildRealisticAlienShip() {
  const ship = new THREE.Group();

  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.9,
    roughness: 0.18,
  });
  const darkAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.25,
  });
  const glassDomeMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    metalness: 0.95,
    roughness: 0.08,
    transparent: true,
    opacity: 0.78,
  });
  const plasmaMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  // 1. Sculpted Aerodynamic Saucer Hull (LatheGeometry profile)
  const hullPoints = [
    new THREE.Vector2(0.0, -0.28),
    new THREE.Vector2(0.65, -0.26),
    new THREE.Vector2(1.45, -0.14),
    new THREE.Vector2(1.85, 0.0),
    new THREE.Vector2(1.55, 0.14),
    new THREE.Vector2(0.95, 0.26),
    new THREE.Vector2(0.6, 0.28),
    new THREE.Vector2(0.0, 0.28),
  ];
  const mainHull = new THREE.Mesh(new THREE.LatheGeometry(hullPoints, 48), alloyMat);
  ship.add(mainHull);

  // 2. Dark Titanium Upper Armor Collar & Panel Rim
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 1.38, 0.14, 36),
    darkAlloyMat
  );
  collar.position.y = 0.22;
  ship.add(collar);

  // 3. Translucent Glowing Cockpit Dome + Inner Plasma Pilot Core
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    glassDomeMat
  );
  dome.position.y = 0.24;
  ship.add(dome);

  const innerPilotCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 1),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
  );
  innerPilotCore.position.y = 0.42;
  ship.add(innerPilotCore);

  // 4. Rotating Outer Stabilizer Ring + 12 Illuminated Emitter Pods
  const emitterRing = new THREE.Group();
  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.045, 14, 64),
    darkAlloyMat
  );
  ringMesh.rotation.x = Math.PI / 2;
  emitterRing.add(ringMesh);

  const podGeo = new THREE.SphereGeometry(0.065, 10, 10);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pod = new THREE.Mesh(podGeo, i % 2 === 0 ? plasmaMat : new THREE.MeshBasicMaterial({ color: 0xff6a4d }));
    pod.position.set(Math.cos(a) * 1.88, 0, Math.sin(a) * 1.88);
    emitterRing.add(pod);
  }
  ship.add(emitterRing);

  // 5. Twin Rear Swept Ion Thruster Nacelles + Exhaust Flares
  const flareMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });
  const flares = [];
  [-0.95, 0.95].forEach((nx) => {
    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.95, 16),
      darkAlloyMat
    );
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(nx, 0.06, 1.45);
    ship.add(nacelle);

    const nozzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 10, 24), plasmaMat);
    nozzleRing.position.set(nx, 0.06, 1.92);
    ship.add(nozzleRing);

    const flare = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.75, 12), flareMat);
    flare.rotation.x = Math.PI / 2;
    flare.position.set(nx, 0.06, 2.3);
    ship.add(flare);
    flares.push(flare);
  });

  // 6. Under-Hull Anti-Gravity Reactor + Volumetric Scanner Beam
  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.14, 24), plasmaMat);
  reactor.position.y = -0.26;
  ship.add(reactor);

  const tractorBeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 2.2, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  tractorBeam.position.y = -1.35;
  ship.add(tractorBeam);

  // Local point light carried by the ship so nearby corridor walls reflect its glow!
  const shipGlow = new THREE.PointLight(0x22d3ee, 4.5, 14);
  shipGlow.position.set(0, -0.3, 0);
  ship.add(shipGlow);

  return { ship, emitterRing, innerPilotCore, flares, reactor, tractorBeam, shipGlow };
}

/**
 * Responsive 3D Connected Rooms + Realistic Alien Ship Flight:
 * Scrolling flies the Alien Ship smoothly through glowing portals from Room 1 to Room 6.
 */
export default function PortfolioStage3D({ scrollProgress = 0, introStarted = false }) {
  const mountRef = useRef(null);
  const progressRef = useRef(scrollProgress);
  const introStartedRef = useRef(introStarted);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    introStartedRef.current = introStarted;
  }, [introStarted]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !hasWebGL()) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060c);
    scene.fog = new THREE.FogExp2(0x04060c, 0.022);

    const getResponsiveFov = () => (window.innerWidth < 640 ? 68 : 54);
    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(),
      container.clientWidth / container.clientHeight,
      0.1,
      150
    );
    camera.position.set(0, 2.8, 34);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 1.0);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(6, 12, 8);
    scene.add(dirLight);

    // Corridor Floor, Ceiling, Side Walls
    const floorTex = createFloorTileTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 145),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -56);
    scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 145),
      new THREE.MeshStandardMaterial({ color: 0x070a14, roughness: 0.8 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 6.8, -56);
    scene.add(ceiling);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x090d1a, roughness: 0.65, metalness: 0.25 });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(145, 6.8), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-9, 3.4, -56);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(145, 6.8), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(9, 3.4, -56);
    scene.add(rightWall);

    // The first doorway is the About entrance and begins closed.
    const entranceGate = new THREE.Group();
    const entranceFrameMaterial = new THREE.MeshStandardMaterial({
      color: ROOM_COLORS[0],
      emissive: ROOM_COLORS[0],
      emissiveIntensity: 1.2,
      metalness: 0.7,
      roughness: 0.25,
    });
    const entranceHeader = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.18, 0.28),
      entranceFrameMaterial
    );
    entranceHeader.position.set(0, 5.6, 0);
    entranceGate.add(entranceHeader);

    [-4.1, 4.1].forEach((x) => {
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 5.6, 0.28),
        entranceFrameMaterial
      );
      jamb.position.set(x, 2.8, 0);
      entranceGate.add(jamb);
    });
    const gateMaterial = new THREE.MeshStandardMaterial({
      color: 0x0b2233,
      emissive: 0x064e64,
      emissiveIntensity: 0.45,
      metalness: 0.68,
      roughness: 0.38,
    });
    const gateLeaves = [-1, 1].map((side) => {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 4.8, 0.32),
        gateMaterial
      );
      leaf.position.set(side * 2.05, 2.45, 0.05);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 4.3, 0.04),
        entranceFrameMaterial
      );
      stripe.position.set(-side * 1.85, 0, 0.19);
      leaf.add(stripe);
      entranceGate.add(leaf);
      return leaf;
    });
    scene.add(entranceGate);

    // 6 Architectural Rooms & Glowing Portal Doorways
    const pillarGeo = new THREE.BoxGeometry(0.45, 6.6, 0.45);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });
    const roomLabelTextures = [];

    ROOM_COLORS.forEach((hex, idx) => {
      const rz = -idx * ROOM_SPACING;
      const rLight = new THREE.PointLight(hex, 3.6, 24);
      rLight.position.set(1.8, 4.8, rz);
      scene.add(rLight);

      const pad = new THREE.Mesh(
        new THREE.RingGeometry(2.3, 2.55, 48),
        new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(0, 0.02, rz);
      scene.add(pad);

      [-7.2, 7.2].forEach((px) => {
        const p = new THREE.Mesh(pillarGeo, pillarMat);
        p.position.set(px, 3.3, rz);
        scene.add(p);
      });

      if (idx < ROOM_COLORS.length - 1) {
        const portalZ = rz - ROOM_SPACING / 2;
        const pMat = new THREE.MeshBasicMaterial({ color: ROOM_COLORS[idx + 1] });
        const arch = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 0.26), pMat);
        arch.position.set(0, 5.6, portalZ);
        const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.6, 0.26), pMat);
        jambL.position.set(-4.1, 2.8, portalZ);
        const jambR = jambL.clone();
        jambR.position.x = 4.1;

        const divMat = new THREE.MeshStandardMaterial({ color: 0x090d19, transparent: true, opacity: 0.78 });
        const sideL = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 6.8), divMat);
        sideL.position.set(-6.55, 3.4, portalZ);
        const sideR = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 6.8), divMat);
        sideR.position.set(6.55, 3.4, portalZ);
        scene.add(arch, jambL, jambR, sideL, sideR);
      }

      const labelTexture = createRoomLabelTexture(ROOM_NAMES[idx], hex);
      roomLabelTextures.push(labelTexture);
      const roomLabel = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: labelTexture,
          transparent: true,
          depthWrite: false,
        })
      );
      roomLabel.scale.set(7.8, 1.1, 1);
      roomLabel.position.set(0, 6.15, idx === 0 ? rz : rz + ROOM_SPACING / 2);
      scene.add(roomLabel);
    });

    // Room 3D Centerpiece Monuments (placed at x=+3.2 so ship & left typography both stay clear)
    const monuments = [];
    ROOM_COLORS.forEach((hex, idx) => {
      const rz = -idx * ROOM_SPACING;
      const m = new THREE.Mesh(
        idx === 1
          ? new THREE.CylinderGeometry(0.7, 0.7, 1.8, 20)
          : idx === 4
          ? new THREE.OctahedronGeometry(0.95)
          : new THREE.IcosahedronGeometry(0.85, 0),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.45,
          wireframe: idx % 2 === 0,
        })
      );
      m.position.set(3.4, 2.3, rz - 2);
      scene.add(m);
      monuments.push(m);
    });

    // Add the Realistic 3D Alien Ship!
    const { ship, emitterRing, innerPilotCore, flares, tractorBeam, shipGlow } = buildRealisticAlienShip();
    ship.position.set(0.8, 2.1, 26);
    scene.add(ship);

    const guards = [-1, 1].map((side) => {
      const securityGuard = buildSecurityGuard(side);
      scene.add(securityGuard.group);
      return securityGuard;
    });

    const bulletGeometry = new THREE.SphereGeometry(0.11, 12, 10);
    const bulletMaterial = new THREE.MeshBasicMaterial({
      color: 0xffe4b5,
      toneMapped: false,
    });
    const trailGeometry = new THREE.CylinderGeometry(0.025, 0.025, 1, 8);
    const trailMaterial = new THREE.MeshBasicMaterial({
      color: 0xff4538,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    });
    const bullets = guards.flatMap((securityGuard) =>
      [0, 1, 2, 3].map((shotIndex) => {
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
        trail.visible = false;
        bullet.visible = false;
        scene.add(trail, bullet);
        return {
          guard: securityGuard,
          trail,
          bullet,
          startTime: 1.45 + shotIndex * 0.42,
          duration: 0.72,
          fired: false,
          impactSoundPlayed: false,
        };
      })
    );

    const alienBulletGeometry = new THREE.SphereGeometry(0.15, 14, 12);
    const alienBulletMaterial = new THREE.MeshBasicMaterial({
      color: 0xa5f3fc,
      toneMapped: false,
    });
    const alienTrailGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    const alienTrailMaterial = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.95,
      toneMapped: false,
    });
    const alienBullets = guards.map((targetGuard, index) => {
      const trail = new THREE.Mesh(alienTrailGeometry, alienTrailMaterial);
      const bullet = new THREE.Mesh(alienBulletGeometry, alienBulletMaterial);
      trail.visible = false;
      bullet.visible = false;
      scene.add(trail, bullet);
      const startTime = 3.55 + index * 0.4;
      const duration = 0.56;
      const muzzleLocal = new THREE.Vector3(
        targetGuard.group.position.x < 0 ? -1.3 : 1.3,
        0.12,
        -1.5
      );
      const muzzleFlash = new THREE.PointLight(0x22d3ee, 0, 4);
      muzzleFlash.position.copy(muzzleLocal);
      ship.add(muzzleFlash);
      targetGuard.fallAt = startTime + duration;
      return {
        targetGuard,
        trail,
        bullet,
        muzzleLocal,
        muzzleFlash,
        startTime,
        duration,
        fired: false,
        impactPlayed: false,
      };
    });

    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    shield.visible = false;
    ship.add(shield);
    const shieldFlash = new THREE.PointLight(0x22d3ee, 0, 11);
    ship.add(shieldFlash);

    // Star/Dust Particles (1 draw call)
    const pCount = 450;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = 0.4 + Math.random() * 5.8;
      pPos[i * 3 + 2] = 10 - Math.random() * 130;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.09, transparent: true, opacity: 0.7 })
    );
    scene.add(particles);

    // Mouse parallax
    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.fov = getResponsiveFov();
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId;
    const clock = new THREE.Clock();
    const totalFlightDist = ROOM_SPACING * (ROOM_COLORS.length - 1);
    let smoothedProgress = 0;
    const introDuration = 7.2;
    const shotTimes = [1.45, 1.87, 2.29, 2.71];
    const gateOpenStart = 5.7;
    const gateOpenDuration = 1.2;
    let shieldSoundPlayed = false;
    let gateSoundPlayed = false;
    let introStartTime = null;

    const animate = () => {
      const t = clock.getElapsedTime();
      if (introStartedRef.current && introStartTime === null) {
        introStartTime = t;
      }
      const introElapsed = introStartTime === null ? 0 : t - introStartTime;
      const introProgress = introStartTime === null
        ? 0
        : THREE.MathUtils.clamp(introElapsed / introDuration, 0, 1);
      const introEase = introProgress * introProgress * (3 - 2 * introProgress);
      const introActive = introStartTime !== null && introProgress < 1;
      const targetProgress = THREE.MathUtils.clamp(progressRef.current, 0, 1);
      const velocity = targetProgress - smoothedProgress;
      smoothedProgress += velocity * 0.035;

      // Ship position & realistic flight banking along S-curve through rooms
      const isMobile = window.innerWidth < 768;
      const baseShipX = isMobile ? 0 : 1.15;
      const targetShipZ = introStartTime === null
        ? 26
        : introActive
          ? 26 * (1 - introEase)
          : -smoothedProgress * totalFlightDist;
      const weaveX = baseShipX + Math.sin(smoothedProgress * Math.PI * 5) * (isMobile ? 0.5 : 0.9);
      const hoverY = (isMobile ? 2.6 : 2.15) + Math.sin(t * 1.5) * 0.1;

      ship.position.set(weaveX, hoverY, targetShipZ);

      guards.forEach(({ group, muzzleFlash, weapon, side, fallAt }) => {
        group.visible = introStartTime === null || introActive;
        let flash = 0;
        shotTimes.forEach((shotTime) => {
          if (introElapsed >= shotTime && introElapsed < shotTime + 0.12) {
            flash = Math.max(
              flash,
              1 - (introElapsed - shotTime) / 0.12
            );
          }
        });
        muzzleFlash.intensity = introActive ? flash * 12 : 0;
        weapon.position.z = 0.38 - flash * 0.1;
        const fallProgress = introActive && fallAt !== undefined
          ? THREE.MathUtils.clamp((introElapsed - fallAt) / 0.85, 0, 1)
          : 0;
        const fallEase = fallProgress * fallProgress * (3 - 2 * fallProgress);
        group.rotation.z = side * 1.35 * fallEase;
      });

      let shieldStrength = 0;
      bullets.forEach(({ guard, trail, bullet, startTime, duration, fired, impactSoundPlayed }, index) => {
        const shotStartTime = startTime;
        const impactAt = shotStartTime + duration;
        if (introActive && introElapsed >= shotStartTime && introElapsed < impactAt) {
          if (!fired) {
            soundEngine.playLaserShot();
            bullets[index].fired = true;
          }
          const progress = (introElapsed - shotStartTime) / duration;
          const muzzle = guard.group.localToWorld(guard.muzzle.clone());
          const direction = ship.position.clone().sub(muzzle);
          const length = direction.length();
          const normalizedDirection = direction.normalize();
          const bulletPosition = muzzle
            .clone()
            .addScaledVector(normalizedDirection, length * progress);
          const trailLength = Math.min(2.8, length * progress);
          const trailStart = bulletPosition
            .clone()
            .addScaledVector(normalizedDirection, -trailLength);
          trail.position.copy(trailStart).add(bulletPosition).multiplyScalar(0.5);
          trail.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            normalizedDirection
          );
          trail.scale.y = trailLength;
          bullet.position.copy(bulletPosition);
          trail.visible = true;
          bullet.visible = true;
        } else {
          trail.visible = false;
          bullet.visible = false;
        }

        const impactAge = introElapsed - impactAt;
        if (introActive && impactAge >= 0) {
          shieldStrength = Math.max(
            shieldStrength,
            Math.exp(-impactAge * 4.5)
          );
          if (!impactSoundPlayed && !shieldSoundPlayed) {
            soundEngine.playImpact();
            shieldSoundPlayed = true;
            bullets[index].impactSoundPlayed = true;
          }
        }
      });

      alienBullets.forEach(
        ({ targetGuard, trail, bullet, muzzleLocal, muzzleFlash, startTime, duration, fired, impactPlayed }, index) => {
          const impactAt = startTime + duration;
          const flash = introActive && introElapsed >= startTime && introElapsed < startTime + 0.12
            ? 1 - (introElapsed - startTime) / 0.12
            : 0;
          muzzleFlash.intensity = flash * 18;
          if (introActive && introElapsed >= startTime && introElapsed < impactAt) {
            if (!fired) {
              soundEngine.playAlienShot();
              alienBullets[index].fired = true;
            }
            const progress = (introElapsed - startTime) / duration;
            const muzzle = ship.localToWorld(muzzleLocal.clone());
            const target = targetGuard.group.position
              .clone()
              .add(new THREE.Vector3(0, 1.05, 0));
            const direction = target.clone().sub(muzzle);
            const length = direction.length();
            const normalizedDirection = direction.normalize();
            const bulletPosition = muzzle
              .clone()
              .addScaledVector(normalizedDirection, length * progress);
            const trailLength = Math.min(2.8, length * progress);
            const trailStart = bulletPosition
              .clone()
              .addScaledVector(normalizedDirection, -trailLength);
            trail.position.copy(trailStart).add(bulletPosition).multiplyScalar(0.5);
            trail.quaternion.setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              normalizedDirection
            );
            trail.scale.y = trailLength;
            bullet.position.copy(bulletPosition);
            trail.visible = true;
            bullet.visible = true;
          } else {
            trail.visible = false;
            bullet.visible = false;
          }

          if (
            introActive &&
            introElapsed >= impactAt &&
            !impactPlayed
          ) {
            soundEngine.playImpact();
            alienBullets[index].impactPlayed = true;
          }
        }
      );

      const gateProgress = introStartTime === null
        ? 0
        : THREE.MathUtils.clamp(
            (introElapsed - gateOpenStart) / gateOpenDuration,
            0,
            1
          );
      const gateEase = gateProgress * gateProgress * (3 - 2 * gateProgress);
      gateLeaves[0].position.x = -2.05 - gateEase * 6.3;
      gateLeaves[1].position.x = 2.05 + gateEase * 6.3;
      gateLeaves.forEach((leaf) => {
        leaf.visible = gateProgress < 1;
      });
      if (
        introActive &&
        introElapsed >= gateOpenStart &&
        !gateSoundPlayed
      ) {
        soundEngine.playDoorOpen();
        gateSoundPlayed = true;
      }

      shield.visible = shieldStrength > 0.015;
      shield.material.opacity = shieldStrength * 0.62;
      shield.scale.setScalar(1 + (1 - shieldStrength) * 0.16);
      shieldFlash.intensity = shieldStrength * 34;

      // Scroll down moves the ship forward; scroll up moves it backward.
      const bankRoll = -Math.cos(smoothedProgress * Math.PI * 5) * 0.18 - velocity * 1.4;
      const pitchTilt = THREE.MathUtils.clamp(-velocity * 6.5, -0.24, 0.24);
      ship.rotation.z = THREE.MathUtils.lerp(ship.rotation.z, bankRoll, 0.12);
      ship.rotation.x = THREE.MathUtils.lerp(ship.rotation.x, pitchTilt, 0.12);

      // Ship internal animations
      emitterRing.rotation.y = t * 1.6;
      innerPilotCore.rotation.y = -t * 2.2;
      flares.forEach((f) => {
        const thrust = 1 + Math.abs(velocity) * 28 + Math.sin(t * 35) * 0.18;
        f.scale.set(1, thrust, 1);
      });
      tractorBeam.material.opacity = 0.09 + Math.sin(t * 3) * 0.04;

      // Sync ship glow color gently to active room
      const roomIdx = Math.min(ROOM_COLORS.length - 1, Math.round(smoothedProgress * (ROOM_COLORS.length - 1)));
      shipGlow.color.setHex(ROOM_COLORS[roomIdx]);

      // Smooth 3D Chase Camera trailing behind & slightly offset so ship & room shine
      const camOffsetZ = isMobile ? 7.6 : 6.6;
      const desiredCamX = weaveX * 0.45 + mouseX * 0.65;
      const desiredCamY = (isMobile ? 3.5 : 2.85) - mouseY * 0.35;
      const desiredCamZ = targetShipZ + camOffsetZ;

      camera.position.x += (desiredCamX - camera.position.x) * 0.09;
      camera.position.y += (desiredCamY - camera.position.y) * 0.09;
      camera.position.z += (desiredCamZ - camera.position.z) * 0.12;
      camera.lookAt(weaveX * 0.8, hoverY - 0.15, targetShipZ - 3.2);

      // A quick forward or backward scroll stretch gives the chase camera speed feedback.
      const speedFov = THREE.MathUtils.clamp(
        getResponsiveFov() + Math.abs(velocity) * 95,
        getResponsiveFov(),
        getResponsiveFov() + 9
      );
      camera.fov += (speedFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      monuments.forEach((m, i) => {
        m.rotation.y = t * 0.55 + i;
        m.rotation.x = t * 0.3;
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      floorTex.dispose();
      pillarGeo.dispose();
      pGeo.dispose();
      roomLabelTextures.forEach((texture) => texture.dispose());
      const disposeObjectResources = (object) => {
        object.traverse((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach((material) => material.dispose());
            } else {
              child.material.dispose();
            }
          }
        });
      };
      guards.forEach(({ group }) => disposeObjectResources(group));
      disposeObjectResources(shield);
      disposeObjectResources(entranceGate);
      bulletGeometry.dispose();
      bulletMaterial.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
      alienBulletGeometry.dispose();
      alienBulletMaterial.dispose();
      alienTrailGeometry.dispose();
      alienTrailMaterial.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        className="fixed inset-0 z-10 bg-gradient-to-br from-[#04060c] via-[#0d1224] to-[#080a12]"
        aria-hidden="true"
      />
    );
  }

  return <div ref={mountRef} className="fixed inset-0 z-10 h-full w-full" aria-hidden="true" />;
}