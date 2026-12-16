import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CELL, cellAt, center } from '../public/map.js';
import { PICKUPS } from '../public/weapons.js';
import { BOOST_PADS, COIN_CELLS, COINS, JUMP_PADS, onBoostPad, onJumpPad, placeCoin } from '../public/street.js';

test('trampolines et boosts posés sur du sol libre, hors des ramassages', () => {
  for (const [x, z] of [...JUMP_PADS, ...BOOST_PADS]) {
    assert.equal(cellAt(x, z), '.', `${x},${z}`);
    assert.ok(!PICKUPS.some(([, px, pz]) => px === x && pz === z), `${x},${z}`);
  }
});

test('les pièces ne tombent que sur des cases libres', () => {
  assert.ok(COIN_CELLS.length > COINS * 10);
  for (const [x, z] of COIN_CELLS) assert.equal(cellAt(x, z), '.');
});

test('placeCoin : au centre d’une case et loin des autres pièces', () => {
  const coins = [];
  for (let i = 0; i < COINS; i++) coins.push(placeCoin(coins));
  for (const c of coins) {
    assert.equal((c.x / CELL - 0.5) % 1, 0);
    assert.equal((c.z / CELL - 0.5) % 1, 0);
    for (const o of coins) if (o !== c) assert.ok(Math.hypot(c.x - o.x, c.z - o.z) > CELL * 2, 'trop proches');
  }
});

test('on déclenche un trampoline ou un boost au sol, pas en l’air', () => {
  const [jx, jz] = JUMP_PADS[0], [bx, bz] = BOOST_PADS[0];
  assert.ok(onJumpPad(center(jx), 0, center(jz)));
  assert.ok(!onJumpPad(center(jx), 3, center(jz)));
  assert.ok(onBoostPad(center(bx), 0, center(bz)));
  assert.ok(!onBoostPad(center(bx) + CELL, 0, center(bz)));
});
