// Objets cachés dans la map : canards, OVNI, graffitis et couronne du créateur.
import * as THREE from 'three';
import { DUCKS, UFO } from './eggs.js';
import { SIZE_X, SIZE_Z } from './map.js';

const lambert = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });

export function makeDuck() {
  const g = new THREE.Group();
  const yellow = lambert(0xffd21f, { emissive: 0x3a2a00 }), orange = lambert(0xff8a1f), black = lambert(0x111111);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), yellow);
  body.scale.set(1.25, 0.9, 1);
  body.position.y = 0.3;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), yellow);
  head.position.set(0.3, 0.62, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 10), orange);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.52, 0.6, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 8), yellow);
  tail.rotation.z = Math.PI / 2.6;
  tail.position.set(-0.4, 0.42, 0);
  g.add(body, head, beak, tail);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), black);
    eye.position.set(0.42, 0.68, s * 0.12);
    g.add(eye);
  }
  return g;
}

export function makeCrown() {
  const gold = lambert(0xffc21a, { emissive: 0x4a3200 });
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 20, 1, true), new THREE.MeshLambertMaterial({ color: 0xffc21a, emissive: 0x4a3200, side: THREE.DoubleSide }));
  g.add(band);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), gold);
    spike.position.set(Math.cos(a) * 0.27, 0.16, Math.sin(a) * 0.27);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff3355, 0x33aaff, 0x33ff88][i % 3] }));
    gem.position.set(Math.cos(a) * 0.3, 0.02, Math.sin(a) * 0.3);
    g.add(spike, gem);
  }
  return g;
}

function makeUfo() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 12), lambert(0x9aa3ad, { emissive: 0x1a1d22 }));
  hull.scale.y = 0.22;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0x7fe0ff, emissive: 0x1d6f88, transparent: true, opacity: 0.75 }));
  dome.position.y = 0.55;
  // Le pilote : un petit bonhomme vert.
  const alien = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), lambert(0x6be36b, { emissive: 0x1a4a1a }));
  alien.position.y = 0.9;
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    e.scale.set(1, 1.5, 0.6);
    e.position.set(s * 0.22, 1.0, 0.5);
    eyes.push(e);
  }
  const rim = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    m.position.set(Math.cos(a) * 3.85, 0, Math.sin(a) * 3.85);
    rim.push(m);
    g.add(m);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 5, 30, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9dffb0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.position.y = -15;
  g.add(hull, dome, alien, ...eyes, beam);
  g.position.set(UFO.x, UFO.y, UFO.z);
  return { group: g, rim, beam, alien };
}

// Graffitis : indices peints sur les murs extérieurs, côté intérieur de la map.
function graffiti(lines, color, w = 7, h = 3) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 * h / w);
  const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const size = c.height / (lines.length + 0.6);
  lines.forEach((text, i) => {
    g.font = `400 ${size}px Impact, "Arial Black", sans-serif`;
    const y = c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.05;
    g.save();
    g.translate(c.width / 2, y);
    g.rotate((Math.random() - 0.5) * 0.08);
    g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(10,10,10,.85)';
    g.strokeText(text, 0, 0, c.width * 0.94);
    g.fillStyle = color;
    g.fillText(text, 0, 0, c.width * 0.94);
    g.restore();
  });
  // Coulures de peinture
  g.fillStyle = color;
  for (let i = 0; i < 9; i++) g.fillRect(Math.random() * c.width, c.height * 0.55 + Math.random() * c.height * 0.2, 5, 20 + Math.random() * 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.receiveShadow = true;
  return m;
}

export function createWorldSecrets(scene, found) {
  // Canards
  const ducks = DUCKS.map(([x, y, z], i) => {
    const mesh = makeDuck();
    mesh.position.set(x, y, z);
    mesh.rotation.y = i * 1.3;
    mesh.visible = !found.has(i);
    scene.add(mesh);
    return { mesh, i, x, y, z };
  });

  const ufo = makeUfo();
  scene.add(ufo.group);

  // Murs du bord : intérieur à 4 et à SIZE - 4.
  const tags = [
    [['↑ ↑ ↓ ↓ ← → ← →', 'B  A'], '#ff4fd8', [30, 3, 4.02], 0],
    [['COIN COIN', '× 5'], '#ffd21f', [4.02, 3, 54], Math.PI / 2],
    [['TAPE :', 'L _ N E  ·  8 B _ T  ·  M _ T R _ X'], '#5cf2ff', [62, 3, SIZE_Z - 4.02], Math.PI],
    [['LA NUIT,', 'REGARDE LA LUNE…'], '#ffffff', [SIZE_X - 4.02, 3, 62], -Math.PI / 2],
    [['ROMAIN', 'ÉTAIT LÀ'], '#7dff6b', [96, 3, 4.02], 0],
    [['IL Y A QUELQUE CHOSE', 'DANS LE CIEL ↖'], '#ff9a3c', [SIZE_X - 4.02, 3, 22], -Math.PI / 2],
  ];
  for (const [lines, color, [x, y, z], rot] of tags) {
    const m = graffiti(lines, color);
    m.position.set(x, y, z);
    m.rotation.y = rot;
    scene.add(m);
  }

  return {
    ducks,
    ufo,
    collect(i) { ducks[i].mesh.visible = false; },
    update(now) {
      for (const d of ducks) {
        if (!d.mesh.visible) continue;
        d.mesh.position.y = d.y + 0.15 + Math.sin(now / 400 + d.i) * 0.12;
        d.mesh.rotation.y += 0.01;
      }
      const t = now / 1000;
      ufo.group.position.set(UFO.x + Math.sin(t * 0.4) * 3, UFO.y + Math.sin(t * 1.3) * 0.6, UFO.z + Math.cos(t * 0.33) * 3);
      ufo.group.rotation.y = t * 0.6;
      ufo.group.rotation.z = Math.sin(t * 0.9) * 0.06;
      ufo.rim.forEach((m, i) => m.material.color.setHSL(((i / ufo.rim.length) + t * 0.5) % 1, 1, Math.sin(t * 8 + i) > 0 ? 0.6 : 0.3));
      ufo.beam.material.opacity = 0.08 + Math.sin(t * 3) * 0.04;
      ufo.alien.rotation.y = Math.sin(t * 2) * 0.5;
    },
  };
}

// Pluie de caractères verts, dessinée dans un canvas 2D par-dessus le jeu.
export function createMatrixRain(canvas) {
  const g = canvas.getContext('2d');
  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789BOBNEXTBOT';
  let drops = [], on = false, raf = 0, lastT = 0;
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (t - lastT < 50) return;
    lastT = t;
    const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
    const size = 18, cols = Math.ceil(w / size);
    while (drops.length < cols) drops.push(Math.random() * -50);
    g.clearRect(0, 0, w, h);
    g.font = `${size}px monospace`;
    for (let i = 0; i < cols; i++) {
      const y = drops[i] * size;
      for (let k = 0; k < 14; k++) {
        g.fillStyle = k === 0 ? 'rgba(220,255,220,.95)' : `rgba(40,255,90,${0.7 - k * 0.05})`;
        g.fillText(chars[(Math.random() * chars.length) | 0], i * size, y - k * size);
      }
      drops[i] += 1;
      if (y - 14 * size > h && Math.random() > 0.96) drops[i] = 0;
    }
  }
  return {
    get on() { return on; },
    toggle(v = !on) {
      on = v;
      canvas.hidden = !on;
      cancelAnimationFrame(raf);
      if (on) { drops = []; raf = requestAnimationFrame(frame); }
    },
  };
}

// Confettis en DOM : de petits rectangles qui tombent en tournant.
export function confetti(layer, count = 120) {
  const colors = ['#ffd21f', '#ff4fd8', '#5cf2ff', '#7dff6b', '#ff6b5c', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = `${2.2 + Math.random() * 2.5}s`;
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    p.style.setProperty('--drift', `${(Math.random() - 0.5) * 30}vw`);
    p.style.setProperty('--spin', `${(Math.random() - 0.5) * 1440}deg`);
    p.addEventListener('animationend', () => p.remove());
    layer.append(p);
  }
}
