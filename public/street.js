// Mobilier de rue, partagé entre le serveur et le client : trampolines, boosts, pièces d'aura et emotes.
import { CELL, COLS, ROWS, cellAt, center } from './map.js';
import { PICKUPS } from './weapons.js';

// Trampolines : t'envoient en l'air. Cases [x, z].
export const JUMP_PADS = [[24, 13], [12, 35], [30, 35], [3, 5], [30, 5], [14, 27], [36, 10]];
export const JUMP_POWER = 19; // vitesse verticale donnée par un trampoline
export const PAD_REACH = 1.3;

// Boosts : vitesse ×BOOST pendant BOOST_MS.
export const BOOST_PADS = [[10, 1], [30, 40], [8, 14], [1, 31], [40, 26], [33, 13]];
export const BOOST = 1.6;
export const BOOST_MS = 2500;
export const BOOST_REACH = 1.6;

// Dash : petite ruée vers l'avant.
export const DASH = { speed: 30, ms: 170, cooldown: 1800, cost: 0.2 };

// Emotes : touches 5 à 9.
export const EMOTES = ['💀', '🔥', '😭', '🗿', '🫡'];
export const EMOTE_MS = 800; // délai minimal entre deux emotes

// Pièces d'aura : ramasse-les, perds-en la moitié si un nextbot t'attrape.
export const COINS = 14;
export const COIN_AURA = 100;
export const COIN_REACH = 1.3;

const near = (list, x, z, d) => list.some(([a, b]) => Math.abs(a - x) <= d && Math.abs(b - z) <= d);

// Cases où une pièce peut apparaître : sol dégagé, loin des armes et des trampolines.
export const COIN_CELLS = [];
for (let z = 0; z < ROWS; z++) for (let x = 0; x < COLS; x++) {
  if (cellAt(x, z) !== '.') continue;
  if (near(PICKUPS.map(([, a, b]) => [a, b]), x, z, 0) || near(JUMP_PADS, x, z, 0) || near(BOOST_PADS, x, z, 0)) continue;
  COIN_CELLS.push([x, z]);
}

// Place une pièce sur une case libre, pas trop près des autres.
export function placeCoin(taken, rand = Math.random) {
  for (let tries = 0; tries < 50; tries++) {
    const [cx, cz] = COIN_CELLS[Math.floor(rand() * COIN_CELLS.length)];
    const x = center(cx), z = center(cz);
    if (taken.every((c) => Math.hypot(c.x - x, c.z - z) > CELL * 3)) return { x, z };
  }
  const [cx, cz] = COIN_CELLS[Math.floor(rand() * COIN_CELLS.length)];
  return { x: center(cx), z: center(cz) };
}

// Trampoline ou boost sous les pieds (au sol uniquement).
const under = (pads, reach) => (x, y, z) => y < 0.3 && pads.some(([cx, cz]) => Math.hypot(center(cx) - x, center(cz) - z) < reach);
export const onJumpPad = under(JUMP_PADS, PAD_REACH);
export const onBoostPad = under(BOOST_PADS, BOOST_REACH);
