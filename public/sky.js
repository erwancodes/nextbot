// Ciel : dégradé, soleil, étoiles et une lune qui ressemble étrangement à Bob.
import * as THREE from 'three';
import { nightAt } from './cycle.js';

const R = 170; // tout reste dans la portée de la caméra (far = 200)
const lerp = (a, b, t) => a + (b - a) * t;

function moonTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const halo = g.createRadialGradient(128, 128, 60, 128, 128, 128);
  halo.addColorStop(0, 'rgba(230,236,255,.35)');
  halo.addColorStop(1, 'rgba(230,236,255,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#eef0f6'; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,128,150,.35)';
  for (const [x, y, r] of [[100, 92, 9], [160, 150, 12], [150, 96, 6], [96, 160, 7], [176, 120, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // Le visage, à peine visible…
  g.fillStyle = 'rgba(60,64,80,.55)';
  g.beginPath(); g.ellipse(108, 116, 8, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(148, 116, 8, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(128, 152, 20, 13, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function sunTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,252,235,1)');
  grad.addColorStop(0.18, 'rgba(255,240,200,.95)');
  grad.addColorStop(0.4, 'rgba(255,220,150,.25)');
  grad.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createSky(scene, { hemi, sun }) {
  const top = new THREE.Color(), bottom = new THREE.Color();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R + 10, 32, 16), new THREE.ShaderMaterial({
    uniforms: { top: { value: top }, bottom: { value: bottom } },
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying vec3 vDir;
      void main() { float h = clamp(vDir.y * 1.7 + 0.08, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.75)), 1.0);
      #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -3;
  dome.frustumCulled = false;

  const sky = new THREE.Group(); // suit la caméra
  sky.add(dome);

  const starPos = [];
  for (let i = 0; i < 700; i++) {
    const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 0.95 + 0.05, Math.random() * 2 - 1).normalize().multiplyScalar(R);
    starPos.push(v.x, v.y, v.z);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }));
  stars.renderOrder = -2;
  sky.add(stars);

  const moonDir = new THREE.Vector3(-0.55, 0.5, -0.65).normalize();
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTexture(), transparent: true, depthWrite: false, fog: false }));
  moon.scale.setScalar(26);
  moon.position.copy(moonDir).multiplyScalar(R - 5);
  moon.renderOrder = -1;
  const sunDir = sun.position.clone().sub(sun.target.position).normalize();
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTexture(), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sunDisc.scale.setScalar(40);
  sunDisc.position.copy(sunDir).multiplyScalar(R - 5);
  sunDisc.renderOrder = -1;
  sky.add(moon, sunDisc);
  scene.add(sky);

  const C = (hex) => new THREE.Color(hex);
  const DAY = { top: C(0x2f7bff), bottom: C(0x9fe8ff), hemiSky: C(0xf2ecff), hemiGround: C(0x6a4f8f), sun: C(0xfff3dc) };
  const NIGHT = { top: C(0x10032e), bottom: C(0x4a1380), hemiSky: C(0x8c6bff), hemiGround: C(0x3a1660), sun: C(0xb9a3ff) };
  const DUSK = C(0xff5fa2);
  const tmp = new THREE.Color();

  return {
    moonDir,
    night: 0,
    update(camera, time) {
      const n = nightAt(time), dusk = 4 * n * (1 - n);
      this.night = n;
      sky.position.copy(camera.position);
      top.copy(DAY.top).lerp(NIGHT.top, n);
      bottom.copy(DAY.bottom).lerp(NIGHT.bottom, n).lerp(DUSK, dusk * 0.55);
      scene.fog.color.copy(bottom);
      scene.fog.near = lerp(30, 16, n);
      scene.fog.far = lerp(135, 100, n);
      hemi.intensity = lerp(1.7, 0.8, n);
      hemi.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, n);
      hemi.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, n);
      sun.intensity = lerp(2.2, 0.3, n);
      sun.color.copy(tmp.copy(DAY.sun).lerp(NIGHT.sun, n)).lerp(DUSK, dusk * 0.4);
      stars.material.opacity = Math.max(0, n * 1.2 - 0.2);
      moon.material.opacity = n;
      sunDisc.material.opacity = 1 - n;
    },
  };
}
