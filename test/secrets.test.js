import test from 'node:test';
import assert from 'node:assert/strict';
import { DAY_MS, NIGHT_SPEED, botBoost, nightAt } from '../public/cycle.js';
import { CODES, DUCKS, EGGS, UFO, createCodeReader, isCreator } from '../public/eggs.js';
import { BUILDING_H, floorAt, perch, solid } from '../public/map.js';

test('le cycle passe du jour à la nuit et revient', () => {
  assert.equal(nightAt(0), 0); // midi
  assert.equal(nightAt(DAY_MS / 2), 1); // minuit
  assert.equal(nightAt(DAY_MS), 0);
  for (let t = 0; t < DAY_MS; t += DAY_MS / 97) {
    const n = nightAt(t);
    assert.ok(n >= 0 && n <= 1);
  }
});

test('les nextbots ne vont plus vite que la nuit', () => {
  assert.equal(botBoost(0), 1);
  assert.equal(botBoost(DAY_MS / 2), NIGHT_SPEED);
});

test('un code tapé est reconnu, même au milieu d’autres touches', () => {
  const seen = [];
  const read = createCodeReader(CODES, (name) => seen.push(name));
  for (const k of ['z', 'q', ...'LUNE']) read(k);
  for (const k of ['ArrowUp', ...CODES.konami]) read(k);
  assert.deepEqual(seen, ['lune', 'konami']);
});

test('une faute de frappe ne déclenche rien', () => {
  const read = createCodeReader(CODES, () => assert.fail('aucun code attendu'));
  for (const k of 'matirx8bti') read(k);
});

test('chaque secret a un identifiant unique et un indice', () => {
  assert.equal(new Set(EGGS.map((e) => e.id)).size, EGGS.length);
  for (const e of EGGS) assert.ok(e.name && e.hint, e.id);
});

test('les canards sont posés sur un sol accessible, pas dans un mur', () => {
  for (const [x, y, z] of DUCKS) {
    assert.ok(!solid(x, y + 0.3, z), `canard dans un mur en ${x}, ${z}`);
    assert.ok(!perch(x, y, z), `canard sur un perchoir en ${x}, ${z}`);
    assert.ok(Math.abs(floorAt(x, z, y + 0.5) - y) < 0.01, `canard dans le vide en ${x}, ${z}`);
  }
});

test('l’OVNI est au-dessus de tout, hors d’un mur', () => {
  assert.ok(UFO.y > BUILDING_H + 5);
  assert.ok(!solid(UFO.x, UFO.y, UFO.z));
});

test('le pseudo du créateur est reconnu sans accents ni majuscules', () => {
  for (const n of ['Romain', 'romain', ' ROMAIN ', 'Rômain']) assert.ok(isCreator(n), n);
  for (const n of ['Romain2', 'Bob', '', null]) assert.ok(!isCreator(n), String(n));
});
