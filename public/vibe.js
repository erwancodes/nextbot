// Ambiance « street » : murs peints en couleurs vives, graffitis, néons, sol peint, panneaux,
// trampolines, boosts et pièces d'aura.
import * as THREE from 'three';
import { CELL, COLS, CRATE_H, GRID, ROWS, SIZE_X, SIZE_Z, WALL_H, center } from './map.js';
import { BOOST_PADS, EMOTES, JUMP_PADS } from './street.js';
import { canvasTexture, speckle } from './draw.js';

export const NEON = ['#ff2e88', '#00d8ff', '#b4ff39', '#a855f7', '#ffcf1f', '#ff6a3d', '#3d7bff', '#00f5a0'];
const IMPACT = 'Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif';

// Petit hasard reproductible : même case, même couleur, chez tous les joueurs.
const hash = (x, z) => {
  let h = (x * 374761393 + z * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const pick = (list, x, z) => list[Math.floor(hash(x, z) * list.length)];

// ---------- Murs ----------
const TAGS = [null, null, null, null, null, null, null, null, null, null, 'NO CAP', 'W', 'RIZZ', 'SLAY', 'AURA', 'FR FR', 'GOAT', 'SHEESH', 'BOB?', 'RUN', 'L', 'GYATT'];

function wallTexture(tag, seed) {
  return canvasTexture(256, (g, s) => {
    speckle(g, s, '#f4f1ff', 900, .07);
    // briques claires
    g.strokeStyle = 'rgba(40,20,80,.13)'; g.lineWidth = 2;
    for (let y = 0; y < 6; y++) {
      g.strokeRect(-4, y * 43, s + 8, 43);
      for (let x = 0; x < 4; x++) {
        const px = x * 64 + (y % 2) * 32;
        g.beginPath(); g.moveTo(px, y * 43); g.lineTo(px, y * 43 + 43); g.stroke();
      }
    }
    // bande sombre au pied du mur
    g.fillStyle = 'rgba(20,10,40,.35)'; g.fillRect(0, s - 22, s, 22);
    if (!tag) return;
    // graffiti : lettres blanches cernées de noir, avec coulures
    g.save();
    g.translate(s / 2, s * 0.52);
    g.rotate((seed - 0.5) * 0.35);
    g.scale(1, 0.68); // la face d'un mur est plus haute que large
    const size = tag.length <= 2 ? 190 : tag.length <= 4 ? 120 : 82;
    g.font = `${size}px ${IMPACT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 18; g.strokeStyle = '#120a24'; g.strokeText(tag, 0, 0, 236);
    g.fillStyle = '#ffffff'; g.fillText(tag, 0, 0, 236);
    g.lineWidth = 3; g.strokeStyle = 'rgba(18,10,36,.6)'; g.strokeText(tag, 4, -4, 236);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 7; i++) {
      const x = 50 + hash(i, seed * 999) * 156, y = 150 + hash(seed * 999, i) * 20;
      g.fillRect(x, y, 4, 18 + hash(i, i + seed) * 50);
    }
  });
}
const crateTexture = () => canvasTexture(128, (g, s) => {
  speckle(g, s, '#ffffff', 300, .08);
  g.strokeStyle = 'rgba(20,10,40,.55)'; g.lineWidth = 10; g.strokeRect(6, 6, s - 12, s - 12);
  g.beginPath(); g.moveTo(6, 6); g.lineTo(s - 6, s - 6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(14, 14, 30, 8);
});

function instanced(scene, cells, geo, mat, y, color) {
  const mesh = new THREE.InstancedMesh(geo, mat, cells.length);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  cells.forEach(([x, z], i) => {
    mesh.setMatrixAt(i, m.makeTranslation(center(x), typeof y === 'function' ? y(x, z) : y, center(z)));
    mesh.setColorAt(i, c.set(color(x, z)));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// Couleur d'un pan de mur : par blocs de 3×3 cases, pour que les murs voisins se suivent.
const wallColor = (x, z) => pick(NEON, Math.floor(x / 3) + 7, Math.floor(z / 3) + 3);

// ---------- Sol peint ----------
function groundTexture() {
  const S = 2048, k = S / SIZE_X, cell = CELL * k;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  // dalles violettes, chaque case un peu différente
  for (let z = 0; z < ROWS; z++) for (let x = 0; x < COLS; x++) {
    const h = 255 + hash(x + 11, z) * 30, l = 50 + hash(x, z + 5) * 8;
    g.fillStyle = `hsl(${h} 62% ${l}%)`;
    g.fillRect(x * cell, z * cell, cell + 1, cell + 1);
  }
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
  for (let i = 0; i <= COLS; i++) { g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, S); g.stroke(); }
  for (let i = 0; i <= ROWS; i++) { g.beginPath(); g.moveTo(0, i * cell); g.lineTo(S, i * cell); g.stroke(); }
  const W = (v) => v * k; // unités du monde -> pixels

  // passages piétons
  g.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, z, vertical] of [[6, 21, true], [33, 21, true], [21, 14.6, false], [21, 26.5, false]]) {
    for (let i = 0; i < 6; i++) {
      if (vertical) g.fillRect(W(center(x) - 5 + i * 1.8), W(center(z) - 3), W(0.9), W(6));
      else g.fillRect(W(center(x) - 6), W(center(z) - 5 + i * 1.8), W(12), W(0.9));
    }
  }
  // terrain de basket au sud
  g.strokeStyle = '#ffcf1f'; g.lineWidth = W(0.35);
  g.beginPath(); g.arc(W(center(21)), W(center(35.5)), W(5), 0, 7); g.stroke();
  g.strokeRect(W(center(5)), W(center(35) - 2), W(center(37) - center(5)), W(6));
  // gros smiley
  const smile = (x, z, r, col) => {
    g.fillStyle = col; g.beginPath(); g.arc(W(x), W(z), W(r), 0, 7); g.fill();
    g.fillStyle = '#1a0d33';
    g.beginPath(); g.ellipse(W(x - r * .35), W(z - r * .25), W(r * .12), W(r * .2), 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(W(x + r * .35), W(z - r * .25), W(r * .12), W(r * .2), 0, 0, 7); g.fill();
    g.lineWidth = W(r * .1); g.strokeStyle = '#1a0d33';
    g.beginPath(); g.arc(W(x), W(z), W(r * .55), .3, Math.PI - .3); g.stroke();
  };
  smile(center(36), center(36), 3.2, '#ffcf1f');
  smile(center(4.5), center(13.5), 2.6, '#b4ff39');
  // mots peints au sol
  const word = (text, x, z, size, col, rot = 0) => {
    g.save(); g.translate(W(x), W(z)); g.rotate(rot);
    g.font = `${W(size)}px ${IMPACT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = W(size * .12); g.strokeStyle = 'rgba(20,10,40,.8)'; g.strokeText(text, 0, 0);
    g.fillStyle = col; g.fillText(text, 0, 0);
    g.restore();
  };
  word('NO CAP ZONE', center(14), center(5.5), 3.4, '#ff2e88');
  word('RUN.', center(30), center(13.5), 4, '#00d8ff');
  word('+AURA', center(20), center(40), 3, '#ffcf1f');
  word('SKILL ISSUE', center(30.5), center(27), 3, '#b4ff39', -0.05);
  word('BOB ARRIVE', center(9), center(27.5), 2.6, '#00f5a0', 0.04);
  // étoiles et éclats
  for (let i = 0; i < 160; i++) {
    const x = hash(i, 3) * S, y = hash(7, i) * S, r = 4 + hash(i, i) * 10;
    g.fillStyle = NEON[i % NEON.length];
    g.save(); g.translate(x, y); g.rotate(hash(i, 9) * 3);
    g.beginPath();
    for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2, rr = j % 2 ? r * .4 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- Panneaux ----------
const BOARDS = [
  ['NO CAP', 'les nextbots ont 0 aura', '#ff2e88', '#a855f7'],
  ['SKILL ISSUE', 'cours plus vite fr 💀', '#00d8ff', '#3d7bff'],
  ['BOB EST GOATED', 'ou pas', '#ffcf1f', '#ff6a3d'],
  ['+1000 AURA', 'ramasse les pièces ✨', '#b4ff39', '#00f5a0'],
  ['TRAMPOLINES', 'saute dessus 🦘', '#a855f7', '#ff2e88'],
  ['MAIN CHARACTER', 'energy only', '#ff6a3d', '#ffcf1f'],
  ["IT'S GIVING", 'survie 🔥', '#00f5a0', '#00d8ff'],
  ['W RUN', 'Nextbot Run', '#3d7bff', '#a855f7'],
];
function boardTexture([title, sub, a, b]) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, a); grad.addColorStop(1, b);
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 9; i++) g.fillRect(i * 64 - 20, 0, 22, 256);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = `92px ${IMPACT}`;
  g.lineWidth = 14; g.strokeStyle = '#120a24'; g.strokeText(title, 256, 104, 470);
  g.fillStyle = '#fff'; g.fillText(title, 256, 104, 470);
  g.font = '700 34px system-ui, sans-serif';
  g.lineWidth = 8; g.strokeText(sub, 256, 196, 470);
  g.fillStyle = '#fff'; g.fillText(sub, 256, 196, 470);
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 240);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function addBoards(scene, glowing) {
  const frameMat = new THREE.MeshLambertMaterial({ color: 0x1a0d33 });
  const poleGeo = new THREE.BoxGeometry(0.25, 1.2, 0.25), frameGeo = new THREE.BoxGeometry(10.6, 5.6, 0.3), faceGeo = new THREE.PlaneGeometry(10, 5);
  const y = WALL_H + 0.6 + 2.8;
  const spots = [ // [x, z, rotation] sur le haut des murs d'enceinte, tournés vers l'intérieur
    [40, 2, 0], [120, 2, 0], [50, SIZE_Z - 2, Math.PI], [130, SIZE_Z - 2, Math.PI],
    [2, 70, Math.PI / 2], [2, 140, Math.PI / 2], [SIZE_X - 2, 50, -Math.PI / 2], [SIZE_X - 2, 120, -Math.PI / 2],
  ];
  spots.forEach(([x, z, rot], i) => {
    const board = new THREE.Group();
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.castShadow = true;
    const mat = new THREE.MeshBasicMaterial({ map: boardTexture(BOARDS[i % BOARDS.length]) });
    glowing.push(mat);
    const face = new THREE.Mesh(faceGeo, mat);
    face.position.z = 0.16;
    board.add(frame, face);
    for (const side of [-3.5, 3.5]) {
      const pole = new THREE.Mesh(poleGeo, frameMat);
      pole.position.set(side, -3.4, 0);
      board.add(pole);
    }
    board.position.set(x, y, z);
    board.rotation.y = rot;
    scene.add(board);
  });
}

// ---------- Trampolines et boosts ----------
function padTexture() {
  return canvasTexture(256, (g, s) => {
    for (let i = 6; i > 0; i--) {
      g.fillStyle = i % 2 ? '#ff2e88' : '#ffcf1f';
      g.beginPath(); g.arc(s / 2, s / 2, (i / 6) * s / 2, 0, 7); g.fill();
    }
    g.font = `110px ${IMPACT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.strokeStyle = '#120a24'; g.strokeText('↑', s / 2, s / 2 + 6);
    g.fillStyle = '#fff'; g.fillText('↑', s / 2, s / 2 + 6);
  });
}
function chevronTexture() {
  return canvasTexture(256, (g, s) => {
    g.fillStyle = '#0d1b4d'; g.fillRect(0, 0, s, s);
    g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      g.strokeStyle = i ? '#00d8ff' : '#b4ff39';
      const y = 40 + i * 128;
      g.beginPath(); g.moveTo(40, y + 70); g.lineTo(128, y); g.lineTo(216, y + 70); g.stroke();
    }
  });
}

// ---------- Construction ----------
export function buildStreet(scene) {
  const glowing = []; // matériaux lumineux, plus intenses la nuit

  // Sol
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE_X, SIZE_Z), new THREE.MeshLambertMaterial({ map: groundTexture() }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(SIZE_X / 2, 0, SIZE_Z / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  // Murs : un groupe par graffiti
  const walls = new Map();
  GRID.forEach((row, z) => [...row].forEach((c, x) => {
    if (c !== '#') return;
    const tag = pick(TAGS, x + 101, z + 37);
    if (!walls.has(tag)) walls.set(tag, []);
    walls.get(tag).push([x, z]);
  }));
  const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
  let seed = 0;
  for (const [tag, cells] of walls) {
    instanced(scene, cells, wallGeo, new THREE.MeshLambertMaterial({ map: wallTexture(tag, (seed++ * 0.37) % 1) }), WALL_H / 2,
      (x, z) => wallColor(x, z));
  }
  const allWalls = [...walls.values()].flat();

  // Néons sur le haut des murs
  const neonMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  glowing.push(neonMat);
  const neon = instanced(scene, allWalls, new THREE.BoxGeometry(CELL + 0.08, 0.22, CELL + 0.08), neonMat, (x, z) => WALL_H - 0.08 + ((x + z) % 2) * 0.012, // décalés : pas de scintillement entre voisins
    (x, z) => new THREE.Color(wallColor(x, z)).offsetHSL(0, 0.1, 0.12));
  neon.castShadow = false;

  // Caisses
  const crates = [];
  GRID.forEach((row, z) => [...row].forEach((c, x) => c === 'c' && crates.push([x, z])));
  instanced(scene, crates, new THREE.BoxGeometry(CELL, CRATE_H, CELL), new THREE.MeshLambertMaterial({ map: crateTexture() }), CRATE_H / 2,
    (x, z) => pick(['#ff2e88', '#ffcf1f', '#00d8ff', '#b4ff39', '#ff6a3d'], x, z));

  addBoards(scene, glowing);

  // Trampolines
  const jumpTop = new THREE.MeshBasicMaterial({ map: padTexture() });
  const jumpSide = new THREE.MeshLambertMaterial({ color: 0x1a0d33 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff2e88, transparent: true, opacity: 0.8, depthWrite: false });
  glowing.push(jumpTop);
  const pads = JUMP_PADS.map(([cx, cz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.22, 32), [jumpSide, jumpTop, jumpSide]);
    pad.position.set(center(cx), 0.11, center(cz));
    pad.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 40), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(center(cx), 0.3, center(cz));
    scene.add(pad, ring);
    return { pad, ring, squash: 0 };
  });

  // Boosts
  const chevrons = chevronTexture();
  const boostMat = new THREE.MeshBasicMaterial({ map: chevrons });
  glowing.push(boostMat);
  for (const [cx, cz] of BOOST_PADS) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), boostMat);
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(center(cx), 0.03, center(cz));
    scene.add(plate);
  }

  // Pièces d'aura
  const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 28);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshLambertMaterial({ color: 0xffd21f, emissive: 0x8a5a00 });
  const sparkTex = canvasTexture(64, (g, s) => {
    const grad = g.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255,240,150,.9)'); grad.addColorStop(1, 'rgba(255,46,136,0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
  });
  const glowMat = new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const coins = [];

  return {
    // Fait rebondir le trampoline le plus proche.
    bounce(x, z) {
      let best = null, d = Infinity;
      for (const p of pads) {
        const dd = Math.hypot(p.pad.position.x - x, p.pad.position.z - z);
        if (dd < d) { d = dd; best = p; }
      }
      if (best) best.squash = 1;
    },
    syncCoins(list = []) {
      while (coins.length < list.length) {
        const g = new THREE.Group();
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.castShadow = true;
        const glow = new THREE.Sprite(glowMat);
        glow.scale.setScalar(1.8);
        g.add(glow, coin);
        scene.add(g);
        coins.push(g);
      }
      coins.forEach((g, i) => {
        g.visible = i < list.length;
        if (g.visible) { g.userData.x = list[i][0]; g.userData.z = list[i][1]; }
      });
    },
    update(now, dt, night) {
      const glow = 0.8 + night * 0.35;
      for (const m of glowing) m.color.setScalar(glow);
      for (const [i, g] of coins.entries()) {
        if (!g.visible) continue;
        g.position.set(g.userData.x, 1 + Math.sin(now / 300 + i) * 0.15, g.userData.z);
        g.children[1].rotation.y = now / 400 + i;
      }
      const pulse = 1 + Math.sin(now / 200) * 0.08;
      for (const p of pads) {
        p.squash = Math.max(0, p.squash - dt * 4);
        p.pad.scale.set(1 + p.squash * 0.15, 1 - p.squash * 0.6, 1 + p.squash * 0.15);
        p.ring.scale.setScalar(pulse + p.squash);
        p.ring.position.y = 0.3 + p.squash * 1.2;
      }
      chevrons.offset.y = (now / 900) % 1;
      ringMat.color.setHSL((now / 3000) % 1, 1, 0.6);
    },
  };
}

// Bulle d'emote au-dessus d'un joueur.
const emoteCache = new Map();
export function makeEmote(i) {
  if (!emoteCache.has(i)) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.font = '100px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(EMOTES[i], 64, 72);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    emoteCache.set(i, t);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoteCache.get(i), transparent: true, depthWrite: false }));
  s.scale.setScalar(1.3);
  return s;
}
