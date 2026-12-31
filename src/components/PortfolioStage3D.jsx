import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RESUME } from '../data/resumeData';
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
  const gradient = ctx.createRadialGradient(128, 128, 12, 128, 128, 180);
  gradient.addColorStop(0, '#1b3b5e');
  gradient.addColorStop(0.65, '#102844');
  gradient.addColorStop(1, '#19395d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(52, 115, 171, 0.2)';
  ctx.fillRect(8, 8, 240, 240);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 250, 250);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(18, 20);
  ctx.lineTo(18, 0);
  ctx.moveTo(238, 0);
  ctx.lineTo(238, 18);
  ctx.lineTo(256, 18);
  ctx.moveTo(0, 238);
  ctx.lineTo(18, 238);
  ctx.lineTo(18, 256);
  ctx.moveTo(238, 256);
  ctx.lineTo(238, 238);
  ctx.lineTo(256, 238);
  ctx.stroke();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.52)';
  ctx.fillRect(30, 30, 2, 196);
  ctx.fillRect(224, 30, 2, 196);
  ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
  ctx.fillRect(38, 38, 180, 1);
  ctx.fillRect(38, 217, 180, 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 98);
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

function createRoomScreenTexture(title, subtitle, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const context = canvas.getContext('2d');
  context.fillStyle = '#07111d';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = `#${accent.toString(16).padStart(6, '0')}`;
  context.fillRect(0, 0, canvas.width, 12);
  context.fillStyle = '#7dd3fc';
  context.font = '700 22px Arial, sans-serif';
  context.fillText('PREETHESH  /  PORTFOLIO', 38, 62);
  context.fillStyle = '#ffffff';
  context.font = '700 34px Arial, sans-serif';
  context.fillText(title, 38, 128);
  context.fillStyle = '#a8bacb';
  context.font = '20px Arial, sans-serif';
  const words = subtitle.split(' ');
  let line = '';
  let y = 178;
  words.forEach((word) => {
    const nextLine = line ? `${line} ${word}` : word;
    if (context.measureText(nextLine).width > 680) {
      context.fillText(line, 38, y);
      line = word;
      y += 30;
    } else {
      line = nextLine;
    }
  });
  if (line) context.fillText(line, 38, y);
  context.fillStyle = `#${accent.toString(16).padStart(6, '0')}`;
  context.fillRect(38, 390, 180, 6);
  context.fillStyle = '#dbeafe';
  context.font = '16px Arial, sans-serif';
  context.fillText('LIVE PROJECT SHOWCASE', 38, 430);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addLimb(group, start, end, radius, material) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = to.clone().sub(from);
  const joint = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    material
  );
  joint.position.copy(from);
  group.add(joint);
  const limb = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(direction.length() - radius * 2, 0.02), 4, 10),
    material
  );
  limb.position.copy(from).add(to).multiplyScalar(0.5);
  limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  group.add(limb);
  const endJoint = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    material
  );
  endJoint.position.copy(to);
  group.add(endJoint);
}

function createSemicircleCurve(radius, baseY = 0) {
  const points = Array.from({ length: 49 }, (_, index) => {
    const angle = Math.PI - (index / 48) * Math.PI;
    return new THREE.Vector3(
      Math.cos(angle) * radius,
      baseY + Math.sin(angle) * radius,
      0
    );
  });
  return new THREE.CatmullRomCurve3(points);
}

function createSemicircleLeafGeometry(radius, side) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  if (side < 0) {
    shape.lineTo(-radius, 0);
    for (let index = 1; index <= 48; index++) {
      const angle = Math.PI - (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  } else {
    shape.lineTo(radius, 0);
    for (let index = 1; index <= 48; index++) {
      const angle = (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  }
  shape.lineTo(0, 0);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function createSemicirclePartitionGeometry(outerRadius, innerRadius, side) {
  const shape = new THREE.Shape();
  if (side < 0) {
    shape.moveTo(-outerRadius, 0);
    for (let index = 1; index <= 48; index++) {
      const angle = Math.PI - (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
    }
    shape.lineTo(0, innerRadius);
    for (let index = 1; index <= 48; index++) {
      const angle = Math.PI / 2 + (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
    }
  } else {
    shape.moveTo(outerRadius, 0);
    for (let index = 1; index <= 48; index++) {
      const angle = (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
    }
    shape.lineTo(0, innerRadius);
    for (let index = 1; index <= 48; index++) {
      const angle = Math.PI / 2 - (index / 48) * (Math.PI / 2);
      shape.lineTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
    }
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function buildPerson({ pose = 'standing', shirtColor = 0x2563eb, pantsColor = 0x1e293b } = {}) {
  const person = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({
    color: 0xd59670,
    emissive: 0x472213,
    emissiveIntensity: 0.4,
    roughness: 0.84,
  });
  const shirt = new THREE.MeshStandardMaterial({
    color: shirtColor,
    emissive: shirtColor,
    emissiveIntensity: 0.35,
    roughness: 0.68,
  });
  const pants = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.76 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x17202d, roughness: 0.82 });
  const shoes = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.54 });
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 });
  const armPivots = [];
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.42, 6, 14), shirt);
  torso.position.set(0, 1.13, 0);
  person.add(torso);
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.27, 0.3), pants);
  pelvis.position.set(0, 0.77, 0);
  person.add(pelvis);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.2, 12), skin);
  neck.position.set(0, 1.47, 0);
  person.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.5;
  person.add(headGroup);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), skin);
  head.scale.set(0.9, 1.13, 0.92);
  head.position.set(0, 0.23, 0.015);
  headGroup.add(head);
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hair
  );
  hairCap.position.set(0, 0.29, -0.015);
  headGroup.add(hairCap);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), skin);
    ear.position.set(side * 0.205, 0.22, 0.005);
    headGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), eyeMaterial);
    eye.position.set(side * 0.075, 0.255, 0.205);
    headGroup.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), skin);
  nose.scale.set(0.72, 1, 1.15);
  nose.position.set(0, 0.205, 0.215);
  headGroup.add(nose);

  if (pose === 'seated') {
    [-1, 1].forEach((side) => {
      addLimb(person, [side * 0.14, 0.78, 0], [side * 0.17, 0.48, 0.36], 0.105, pants);
      addLimb(person, [side * 0.17, 0.48, 0.36], [side * 0.17, 0.12, 0.36], 0.085, pants);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.34), shoes);
      shoe.position.set(side * 0.17, 0.075, 0.48);
      person.add(shoe);
      const arm = new THREE.Group();
      arm.position.set(side * 0.28, 1.34, 0);
      person.add(arm);
      addLimb(arm, [0, 0, 0], [side * 0.07, -0.27, 0.25], 0.082, shirt);
      addLimb(arm, [side * 0.07, -0.27, 0.25], [side * -0.03, -0.4, 0.62], 0.066, skin);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), skin);
      hand.position.set(side * -0.03, -0.4, 0.62);
      arm.add(hand);
      armPivots.push(arm);
    });
    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.13, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x263548, metalness: 0.55, roughness: 0.42 })
    );
    chairSeat.position.set(0, 0.84, -0.3);
    person.add(chairSeat);
    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.88, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x263548, metalness: 0.55, roughness: 0.42 })
    );
    chairBack.position.set(0, 1.25, -0.62);
    person.add(chairBack);
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.72, 12), shoes);
    chairStem.position.set(0, 0.43, -0.3);
    person.add(chairStem);
  } else if (pose === 'holding') {
    [-1, 1].forEach((side) => {
      addLimb(person, [side * 0.14, 0.78, 0], [side * 0.16, 0.42, 0.02], 0.105, pants);
      addLimb(person, [side * 0.16, 0.42, 0.02], [side * 0.16, 0.1, 0.03], 0.085, pants);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.34), shoes);
      shoe.position.set(side * 0.16, 0.075, 0.1);
      person.add(shoe);
      const arm = new THREE.Group();
      arm.position.set(side * 0.27, 1.34, 0.015);
      person.add(arm);
      addLimb(arm, [0, 0, 0], [side * 0.08, 0.21, 0.145], 0.082, shirt);
      addLimb(arm, [side * 0.08, 0.21, 0.145], [side * -0.07, 0.23, 0.325], 0.065, skin);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), skin);
      hand.position.set(side * -0.07, 0.23, 0.325);
      arm.add(hand);
      armPivots.push(arm);
    });
  } else {
    [-1, 1].forEach((side) => {
      addLimb(person, [side * 0.14, 0.78, 0], [side * 0.16, 0.42, 0], 0.105, pants);
      addLimb(person, [side * 0.16, 0.42, 0], [side * 0.16, 0.1, 0], 0.085, pants);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.34), shoes);
      shoe.position.set(side * 0.16, 0.075, 0.07);
      person.add(shoe);
      const arm = new THREE.Group();
      arm.position.set(side * 0.27, 1.34, 0);
      person.add(arm);
      addLimb(arm, [0, 0, 0], [side * 0.13, -0.32, 0.13], 0.082, shirt);
      addLimb(arm, [side * 0.13, -0.32, 0.13], [side * 0.19, -0.22, 0.3], 0.065, skin);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), skin);
      hand.position.set(side * 0.19, -0.22, 0.3);
      arm.add(hand);
      armPivots.push(arm);
    });
  }
  person.userData.animate = (time) => {
    const seated = pose === 'seated';
    const holding = pose === 'holding';
    person.position.y = Math.sin(time * 1.35) * 0.03;
    torso.scale.y = 1 + Math.sin(time * 1.8) * 0.018;
    headGroup.rotation.x = Math.sin(time * 0.9) * 0.05;
    armPivots.forEach((arm, index) => {
      const phase = time * (seated ? 4.8 : 1.3) + index * Math.PI;
      arm.rotation.x = Math.sin(phase) * (seated ? 0.12 : holding ? 0.04 : 0.07);
      arm.rotation.y = Math.cos(phase) * (seated ? 0.13 : holding ? 0.05 : 0.14);
    });
  };
  return person;
}

function buildRoomScene(index, roomZ, accent) {
  const displayGroup = new THREE.Group();
  displayGroup.position.set(4.8, 0, roomZ - 1.5);
  const people = [];
  const addPerson = (person) => {
    people.push(person);
    displayGroup.add(person);
  };
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.55,
    metalness: 0.55,
    roughness: 0.3,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x172337,
    metalness: 0.52,
    roughness: 0.4,
  });
  const characterLight = new THREE.PointLight(0xffffff, 3.4, 9);
  characterLight.position.set(1.2, 2.8, 1.7);
  displayGroup.add(characterLight);
  const addBox = (size, position, material, parent = displayGroup) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  };
  const addScreen = (title, subtitle, position, size) => {
    const texture = createRoomScreenTexture(title, subtitle, accent);
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(...size), material);
    screen.position.set(...position);
    displayGroup.add(screen);
    return texture;
  };

  if (index === 0) {
    const person = buildPerson({ shirtColor: 0xff6a4d });
    person.position.x = 0.75;
    addPerson(person);
    addBox([1.25, 1.75, 0.12], [1.1, 1.88, -0.15], darkMaterial);
    addScreen('ABOUT ME', RESUME.title, [1.1, 1.88, -0.075], [1.12, 1.6]);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.035, 10, 56), accentMaterial);
    halo.position.set(-0.7, 1.9, -0.5);
    displayGroup.add(halo);
  } else if (index === 1) {
    const person = buildPerson({ pose: 'seated', shirtColor: 0x22d3ee });
    person.position.set(0.75, 0, 0.1);
    addPerson(person);
    addBox([3.8, 0.14, 1.05], [0.75, 1.02, 0.5], darkMaterial);
    addBox([0.12, 0.98, 0.12], [-0.65, 0.52, 0.48], accentMaterial);
    addBox([0.12, 0.98, 0.12], [2.15, 0.52, 0.48], accentMaterial);
    addBox([1.06, 0.07, 0.56], [0.75, 1.14, 0.5], darkMaterial);
    addScreen(
      'PROJECTS',
      RESUME.projects.map((project) => project.title).join('  •  '),
      [0.75, 1.42, 0.42],
      [1.02, 0.5]
    );
    const projector = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.23, 0.3), darkMaterial);
    projector.position.set(1.2, 1.37, -0.1);
    displayGroup.add(projector);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), accentMaterial);
    lens.position.set(1.2, 1.4, 0.08);
    displayGroup.add(lens);
    addScreen(
      'PROJECT LAB',
      RESUME.projects[0].title,
      [2.2, 2.15, -0.5],
      [2.3, 1.45]
    );
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.72, 1.55, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.set(1.7, 1.75, -0.25);
    beam.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0.9, 0.35, -0.4).normalize()
    );
    displayGroup.add(beam);
    return {
      group: displayGroup,
      animate: (time) => people.forEach((person) => person.userData.animate(time)),
    };
  } else if (index === 2) {
    const person = buildPerson({ shirtColor: 0xa855f7 });
    person.position.x = 0.75;
    addPerson(person);
    addBox([1.9, 2.45, 0.16], [1.2, 1.7, -0.2], darkMaterial);
    addScreen('INTERNSHIPS', 'DATA ANALYTICS  •  WEB DEVELOPMENT', [1.2, 1.7, -0.1], [1.75, 2.3]);
    [0.72, 1.25, 1.78].forEach((height, barIndex) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, height, 0.12),
        accentMaterial
      );
      bar.position.set(0.65 + barIndex * 0.32, 0.52 + height / 2, 0.04);
      displayGroup.add(bar);
    });
  } else if (index === 3) {
    addScreen(
      'TECH STACK',
      [...RESUME.skills.programming, ...RESUME.skills.web, ...RESUME.skills.tools].join('  •  '),
      [0, 1.9, -0.45],
      [3.15, 1.82]
    );
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 10, 12), accentMaterial);
    gear.position.set(-1.55, 1.05, 0.15);
    displayGroup.add(gear);
    [-1, 1].forEach((side) => {
      const node = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), accentMaterial);
      node.position.set(side * 2, 1.1 + (side > 0 ? 0.55 : 0), 0.1);
      displayGroup.add(node);
      const trace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1.25, 8),
        accentMaterial
      );
      trace.position.set(side * 1.55, 1.2, 0.1);
      trace.rotation.z = Math.PI / 2;
      displayGroup.add(trace);
    });
    const person = buildPerson({ shirtColor: 0xf59e0b });
    person.position.set(2.85, 0, 0.05);
    addPerson(person);
  } else if (index === 4) {
    const person = buildPerson({ pose: 'holding', shirtColor: 0x38bdf8 });
    person.position.x = 0.75;
    addPerson(person);
    addBox([1.42, 0.58, 0.09], [0.75, 1.3, 0.4], darkMaterial);
    addScreen(
      'CERTIFICATE',
      'ISRO  •  REMOTE SENSING DATA ANALYTICS',
      [0.75, 1.3, 0.45],
      [1.34, 0.54]
    );
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.78, 0.38, 32), darkMaterial);
    pedestal.position.set(1.25, 0.19, -0.15);
    displayGroup.add(pedestal);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.86), accentMaterial);
    cap.position.set(1.25, 0.43, -0.15);
    cap.rotation.y = Math.PI / 4;
    displayGroup.add(cap);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.66, 8), accentMaterial);
    tassel.position.set(1.48, 0.12, -0.15);
    displayGroup.add(tassel);
  } else {
    const person = buildPerson({ pose: 'seated', shirtColor: 0x10b981 });
    person.position.set(0.75, 0, -0.32);
    addPerson(person);
    addBox([2.6, 0.14, 0.85], [0.75, 1.02, 0.42], darkMaterial);
    addBox([0.1, 0.94, 0.1], [-0.35, 0.51, 0.4], accentMaterial);
    addBox([0.1, 0.94, 0.1], [1.85, 0.51, 0.4], accentMaterial);
    addScreen('LET’S CONNECT', RESUME.contact.email, [1.75, 1.75, -0.15], [2, 1.35]);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 16),
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.22,
        wireframe: true,
      })
    );
    globe.position.set(1.75, 0.65, -0.1);
    displayGroup.add(globe);
  }

  return {
    group: displayGroup,
    animate: (time) => people.forEach((person) => person.userData.animate(time)),
  };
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

    // Shared luminous panel design wraps across the corridor floor and ceiling.
    const floorTex = createFloorTileTexture();
    const floorCeilingMaterial = new THREE.MeshBasicMaterial({
      map: floorTex,
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const floorGeometry = new THREE.PlaneGeometry(18, 190);
    const floor = new THREE.Mesh(floorGeometry, floorCeilingMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -48);
    scene.add(floor);

    const ceilingGeometry = new THREE.PlaneGeometry(18, 190);
    const ceiling = new THREE.Mesh(ceilingGeometry, floorCeilingMaterial);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 8.2, -48);
    scene.add(ceiling);

    const floorCeilingRailGeometry = new THREE.BoxGeometry(0.055, 0.025, 190);
    const floorCeilingRailMaterial = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      metalness: 0.55,
      roughness: 0.24,
    });
    [-6.7, -0.38, 0.38, 6.7].forEach((x) => {
      [0.035, 8.165].forEach((y) => {
        const rail = new THREE.Mesh(floorCeilingRailGeometry, floorCeilingRailMaterial);
        rail.position.set(x, y, -48);
        scene.add(rail);
      });
    });

    const windowGlassMaterial = new THREE.MeshStandardMaterial({
      color: 0x1d6fff,
      emissive: 0x073f9e,
      emissiveIntensity: 0.48,
      metalness: 0.24,
      roughness: 0.12,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const windowFrameMaterial = new THREE.MeshStandardMaterial({
      color: 0x16375a,
      emissive: 0x075985,
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.24,
    });
    const windowPaneGeometry = new THREE.BoxGeometry(0.12, 6.5, 18);
    const windowRailGeometry = new THREE.BoxGeometry(0.26, 0.14, 18);
    const windowMullionGeometry = new THREE.BoxGeometry(0.26, 6.5, 0.16);
    const sideBulkheadGeometry = new THREE.BoxGeometry(0.32, 0.9, 190);
    const sideBulkheadTopGeometry = new THREE.BoxGeometry(0.32, 0.8, 190);
    const tunnelRadius = 8;
    const portalOpeningRadius = 4.6;
    const tunnelArchCurve = createSemicircleCurve(tunnelRadius);
    const tunnelGlowCurve = createSemicircleCurve(tunnelRadius - 0.28, 0.18);
    const tunnelArchGeometry = new THREE.TubeGeometry(tunnelArchCurve, 112, 0.11, 10, false);
    const tunnelGlowGeometry = new THREE.TubeGeometry(tunnelGlowCurve, 112, 0.075, 8, false);
    const portalInnerArchGeometry = new THREE.TubeGeometry(
      createSemicircleCurve(portalOpeningRadius, 0.04),
      96,
      0.085,
      8,
      false
    );
    const portalOuterGlowGeometry = new THREE.TubeGeometry(
      createSemicircleCurve(tunnelRadius),
      112,
      0.34,
      10,
      false
    );
    const portalInnerGlowGeometry = new THREE.TubeGeometry(
      createSemicircleCurve(portalOpeningRadius, 0.04),
      96,
      0.26,
      8,
      false
    );
    const portalLeftPartitionGeometry = createSemicirclePartitionGeometry(
      tunnelRadius,
      portalOpeningRadius,
      -1
    );
    const portalRightPartitionGeometry = createSemicirclePartitionGeometry(
      tunnelRadius,
      portalOpeningRadius,
      1
    );
    const tunnelArchMaterial = new THREE.MeshStandardMaterial({
      color: 0x142742,
      emissive: 0x071a36,
      emissiveIntensity: 0.55,
      metalness: 0.86,
      roughness: 0.28,
    });
    const tunnelGlowMaterial = new THREE.MeshBasicMaterial({
      color: 0x27ddff,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    });
    const tunnelRibs = new THREE.Group();
    for (let z = 42; z >= -139; z -= 5.5) {
      const arch = new THREE.Mesh(tunnelArchGeometry, tunnelArchMaterial);
      arch.position.z = z;
      tunnelRibs.add(arch);
      const glow = new THREE.Mesh(tunnelGlowGeometry, tunnelGlowMaterial);
      glow.position.z = z + 0.12;
      tunnelRibs.add(glow);
    }
    scene.add(tunnelRibs);

    const tunnelEndCapGroup = new THREE.Group();
    const tunnelEndCapZ = -130;
    const tunnelEndCapMaterial = new THREE.MeshBasicMaterial({
      color: 0x176ba6,
      side: THREE.DoubleSide,
      fog: false,
      toneMapped: false,
    });
    const tunnelEndCapSignalGeometry = new THREE.BoxGeometry(5.6, 0.14, 0.06);
    const tunnelEndCapSignalMaterial = new THREE.MeshBasicMaterial({
      color: 0x45e7ff,
      fog: false,
      toneMapped: false,
    });
    const tunnelEndCapFrameMaterial = new THREE.MeshBasicMaterial({
      color: ROOM_COLORS[ROOM_COLORS.length - 1],
      fog: false,
      toneMapped: false,
    });
    const tunnelEndCapShape = new THREE.Shape();
    tunnelEndCapShape.moveTo(-tunnelRadius, 0);
    for (let index = 1; index <= 96; index++) {
      const angle = Math.PI - (index / 96) * Math.PI;
      tunnelEndCapShape.lineTo(
        Math.cos(angle) * tunnelRadius,
        Math.sin(angle) * tunnelRadius
      );
    }
    tunnelEndCapShape.closePath();
    const tunnelEndCapGeometry = new THREE.ShapeGeometry(tunnelEndCapShape);
    const endCapPanel = new THREE.Mesh(tunnelEndCapGeometry, tunnelEndCapMaterial);
    endCapPanel.position.z = tunnelEndCapZ;
    const endCapOuterFrame = new THREE.Mesh(tunnelArchGeometry, tunnelEndCapFrameMaterial);
    endCapOuterFrame.position.z = tunnelEndCapZ + 0.22;
    const endCapInnerFrame = new THREE.Mesh(portalInnerArchGeometry, tunnelEndCapFrameMaterial);
    endCapInnerFrame.position.z = tunnelEndCapZ + 0.26;
    const endCapSignals = [1.5, 3.4, 5.3].map((y) => {
      const signal = new THREE.Mesh(tunnelEndCapSignalGeometry, tunnelEndCapSignalMaterial);
      signal.position.set(0, y, tunnelEndCapZ + 0.32);
      return signal;
    });
    tunnelEndCapGroup.add(
      endCapPanel,
      endCapOuterFrame,
      endCapInnerFrame,
      ...endCapSignals
    );
    scene.add(tunnelEndCapGroup);

    const exteriorStarCount = 360;
    const exteriorStarPositions = new Float32Array(exteriorStarCount * 3);
    for (let i = 0; i < exteriorStarCount; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      exteriorStarPositions[i * 3] = side * (10 + Math.random() * 21);
      exteriorStarPositions[i * 3 + 1] = 0.8 + Math.random() * 5.2;
      exteriorStarPositions[i * 3 + 2] = 48 - Math.random() * 190;
    }
    const exteriorStarGeometry = new THREE.BufferGeometry();
    exteriorStarGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(exteriorStarPositions, 3)
    );
    const exteriorStarMaterial = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.11,
      transparent: true,
      opacity: 0.8,
    });
    const exteriorStars = new THREE.Points(exteriorStarGeometry, exteriorStarMaterial);
    scene.add(exteriorStars);

    const windowSectionCenters = [
      36,
      18,
      ...ROOM_COLORS.map((_, index) => -index * ROOM_SPACING),
      -128,
    ];
    [-1, 1].forEach((side) => {
      [
        { y: 0.45, geometry: sideBulkheadGeometry },
        { y: 7.8, geometry: sideBulkheadTopGeometry },
      ].forEach(({ y, geometry }) => {
        const bulkhead = new THREE.Mesh(geometry, windowFrameMaterial);
        bulkhead.position.set(side * 8.96, y, -48);
        scene.add(bulkhead);
      });

      windowSectionCenters.forEach((roomZ) => {
        const pane = new THREE.Mesh(windowPaneGeometry, windowGlassMaterial);
        pane.position.set(side * 8.78, 4.15, roomZ);
        scene.add(pane);

        [0.9, 7.4].forEach((y) => {
          const rail = new THREE.Mesh(windowRailGeometry, windowFrameMaterial);
          rail.position.set(side * 8.72, y, roomZ);
          scene.add(rail);
        });

        [-8.92, 0, 8.92].forEach((offset) => {
          const mullion = new THREE.Mesh(windowMullionGeometry, windowFrameMaterial);
          mullion.position.set(side * 8.72, 4.15, roomZ + offset);
          scene.add(mullion);
        });
      });
    });

    // The first doorway is the About entrance and begins closed.
    const entranceGate = new THREE.Group();
    const entranceFrameMaterial = new THREE.MeshStandardMaterial({
      color: ROOM_COLORS[0],
      emissive: ROOM_COLORS[0],
      emissiveIntensity: 1.2,
      metalness: 0.7,
      roughness: 0.25,
    });
    const entranceArch = new THREE.Mesh(tunnelArchGeometry.clone(), entranceFrameMaterial);
    entranceGate.add(entranceArch);
    const gateMaterial = new THREE.MeshStandardMaterial({
      color: 0x0b2233,
      emissive: 0x064e64,
      emissiveIntensity: 0.45,
      metalness: 0.68,
      roughness: 0.38,
    });
    const gateLeaves = [-1, 1].map((side) => {
      const leaf = new THREE.Mesh(createSemicircleLeafGeometry(tunnelRadius, side), gateMaterial);
      leaf.position.set(0, 0, 0.05);
      entranceGate.add(leaf);
      return leaf;
    });
    scene.add(entranceGate);

    // 6 Architectural Rooms & Glowing Portal Doorways
    const pillarGeo = new THREE.BoxGeometry(0.36, 4, 0.36);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });
    const roomLabelTextures = [];
    const portalFrameMaterials = [];
    const portalDividerMaterials = [];
    const portalGlowMaterials = [];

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

      [-6.6, 6.6].forEach((px) => {
        const p = new THREE.Mesh(pillarGeo, pillarMat);
        p.position.set(px, 2, rz);
        scene.add(p);
      });

      if (idx < ROOM_COLORS.length - 1) {
        const portalZ = rz - ROOM_SPACING / 2;
        const dividerColor = ROOM_COLORS[idx + 1];
        const pMat = new THREE.MeshBasicMaterial({
          color: dividerColor,
          toneMapped: false,
        });
        portalFrameMaterials.push(pMat);
        const arch = new THREE.Mesh(tunnelArchGeometry, pMat);
        arch.position.z = portalZ;
        const innerArch = new THREE.Mesh(portalInnerArchGeometry, pMat);
        innerArch.position.z = portalZ + 0.04;
        const glowMat = new THREE.MeshBasicMaterial({
          color: dividerColor,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        });
        portalGlowMaterials.push(glowMat);
        const outerGlow = new THREE.Mesh(portalOuterGlowGeometry, glowMat);
        outerGlow.position.z = portalZ - 0.055;
        const innerGlow = new THREE.Mesh(portalInnerGlowGeometry, glowMat);
        innerGlow.position.z = portalZ - 0.015;
        const divMat = new THREE.MeshBasicMaterial({
          color: dividerColor,
          transparent: true,
          opacity: 0.38,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        portalDividerMaterials.push(divMat);
        const sideL = new THREE.Mesh(portalLeftPartitionGeometry, divMat);
        const sideR = new THREE.Mesh(portalRightPartitionGeometry, divMat);
        sideL.position.z = portalZ + 0.02;
        sideR.position.z = portalZ + 0.02;
        scene.add(outerGlow, innerGlow, arch, innerArch, sideL, sideR);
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

    // Room-specific 3D scenes keep each portfolio stop visually distinct.
    const roomDisplays = [];
    ROOM_COLORS.forEach((hex, idx) => {
      const rz = -idx * ROOM_SPACING;
      const display = buildRoomScene(idx, rz, hex);
      scene.add(display.group);
      roomDisplays.push(display);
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
      new THREE.SphereGeometry(2, 24, 16),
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
    const shieldFlash = new THREE.PointLight(0x22d3ee, 0, 7);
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
    let previousFrameTime = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      const frameDelta = Math.min(Math.max(t - previousFrameTime, 0), 0.05);
      previousFrameTime = t;
      const progressSmoothing = 1 - Math.exp(-frameDelta * 11);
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
      smoothedProgress += velocity * progressSmoothing;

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
      gateLeaves[0].position.x = -gateEase * (tunnelRadius + 0.2);
      gateLeaves[1].position.x = gateEase * (tunnelRadius + 0.2);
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
      shield.material.opacity = shieldStrength * 0.55;
      shield.scale.setScalar(1 + (1 - shieldStrength) * 0.08);
      shieldFlash.intensity = shieldStrength * 18;
      const impactRattle = Math.sin(introElapsed * 48) * shieldStrength * 0.08;
      const impactRecoil = shieldStrength * 0.12;
      ship.position.set(
        weaveX + impactRattle,
        hoverY + impactRecoil,
        targetShipZ + impactRecoil * 0.65
      );

      // Scroll down moves the ship forward; scroll up moves it backward.
      const bankRoll = -Math.cos(smoothedProgress * Math.PI * 5) * 0.18 - velocity * 1.4
        + impactRattle * 0.6;
      const pitchTilt = THREE.MathUtils.clamp(-velocity * 6.5, -0.24, 0.24);
      const rotationSmoothing = 1 - Math.exp(-frameDelta * 8);
      ship.rotation.z = THREE.MathUtils.lerp(ship.rotation.z, bankRoll, rotationSmoothing);
      ship.rotation.x = THREE.MathUtils.lerp(ship.rotation.x, pitchTilt, rotationSmoothing);

      // Ship internal animations
      emitterRing.rotation.y = t * 1.6;
      innerPilotCore.rotation.y = -t * 2.2;
      flares.forEach((f) => {
        const thrust = 1 + Math.abs(velocity) * 28 + Math.sin(t * 35) * 0.18;
        f.scale.set(1, thrust, 1);
      });
      tractorBeam.material.opacity = 0.09 + Math.sin(t * 3) * 0.04;
      tunnelGlowMaterial.opacity = 0.82 + Math.sin(t * 2.1) * 0.08;

      // Sync ship glow color gently to active room
      const roomIdx = Math.min(ROOM_COLORS.length - 1, Math.round(smoothedProgress * (ROOM_COLORS.length - 1)));
      shipGlow.color.setHex(ROOM_COLORS[roomIdx]);

      // Smooth 3D Chase Camera trailing behind & slightly offset so ship & room shine
      const camOffsetZ = isMobile ? 7.6 : 6.6;
      const desiredCamX = weaveX * 0.45 + mouseX * 0.65;
      const desiredCamY = (isMobile ? 3.5 : 2.85) - mouseY * 0.35;
      const scrollCameraLag = THREE.MathUtils.clamp(-targetShipZ * 0.1, 0, 11);
      const desiredCamZ = targetShipZ + camOffsetZ + scrollCameraLag;

      const cameraSmoothing = 1 - Math.exp(-frameDelta * 12);
      camera.position.x += (desiredCamX - camera.position.x) * cameraSmoothing;
      camera.position.y += (desiredCamY - camera.position.y) * cameraSmoothing;
      camera.position.z += (desiredCamZ - camera.position.z) * cameraSmoothing;
      const shipViewOffsetX = isMobile ? 0 : smoothedProgress * 7;
      camera.lookAt(
        weaveX * 0.8 - shipViewOffsetX,
        hoverY - 0.15,
        targetShipZ - 3.2
      );

      // A quick forward or backward scroll stretch gives the chase camera speed feedback.
      const speedFov = THREE.MathUtils.clamp(
        getResponsiveFov() + Math.abs(velocity) * 95,
        getResponsiveFov(),
        getResponsiveFov() + 9
      );
      const fovSmoothing = 1 - Math.exp(-frameDelta * 5);
      camera.fov += (speedFov - camera.fov) * fovSmoothing;
      camera.updateProjectionMatrix();

      roomDisplays.forEach(({ group, animate }, i) => {
        group.position.y = Math.sin(t * 0.8 + i) * 0.024;
        animate(t);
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
      floorGeometry.dispose();
      ceilingGeometry.dispose();
      floorCeilingMaterial.dispose();
      floorCeilingRailGeometry.dispose();
      floorCeilingRailMaterial.dispose();
      windowPaneGeometry.dispose();
      windowRailGeometry.dispose();
      windowMullionGeometry.dispose();
      sideBulkheadGeometry.dispose();
      sideBulkheadTopGeometry.dispose();
      windowGlassMaterial.dispose();
      windowFrameMaterial.dispose();
      tunnelArchGeometry.dispose();
      tunnelGlowGeometry.dispose();
      portalInnerArchGeometry.dispose();
      portalOuterGlowGeometry.dispose();
      portalInnerGlowGeometry.dispose();
      portalLeftPartitionGeometry.dispose();
      portalRightPartitionGeometry.dispose();
      tunnelEndCapGeometry.dispose();
      tunnelEndCapSignalGeometry.dispose();
      tunnelArchMaterial.dispose();
      tunnelGlowMaterial.dispose();
      tunnelEndCapMaterial.dispose();
      tunnelEndCapSignalMaterial.dispose();
      tunnelEndCapFrameMaterial.dispose();
      exteriorStarGeometry.dispose();
      exteriorStarMaterial.dispose();
      pillarGeo.dispose();
      portalDividerMaterials.forEach((material) => material.dispose());
      portalGlowMaterials.forEach((material) => material.dispose());
      pGeo.dispose();
      roomLabelTextures.forEach((texture) => texture.dispose());
      const disposeObjectResources = (object) => {
        object.traverse((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach((material) => {
                if (material.map) material.map.dispose();
                material.dispose();
              });
            } else {
              if (child.material.map) child.material.map.dispose();
              child.material.dispose();
            }
          }
        });
      };
      guards.forEach(({ group }) => disposeObjectResources(group));
      roomDisplays.forEach(({ group }) => disposeObjectResources(group));
      disposeObjectResources(shield);
      disposeObjectResources(entranceGate);
      portalFrameMaterials.forEach((material) => material.dispose());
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