// Secrets du jeu : liste, codes à taper et cachettes. Sans Three.js, donc testable avec node.
import { BUILDING, BUILDING_H, FLOORS, center } from './map.js';

// Chaque secret trouvé est gardé dans le navigateur du joueur.
export const EGGS = [
  { id: 'konami', name: 'Fiesta', hint: 'Un vieux code de console…' },
  { id: 'lune', name: 'Gravité lunaire', hint: 'Un mot sur un mur' },
  { id: '8bit', name: 'Rétro 8 bits', hint: 'Un mot sur un mur' },
  { id: 'matrix', name: 'Pilule rouge', hint: 'Un mot sur un mur' },
  { id: 'canards', name: 'Chasseur de canards', hint: 'Coin coin ×5' },
  { id: 'ovni', name: 'Rencontre du 3e type', hint: 'Tout là-haut, dans un coin' },
  { id: 'moon', name: 'La lune te regarde', hint: 'Lève les yeux, la nuit' },
  { id: 'romain', name: 'Le créateur', hint: 'Joue avec celui qui a fait le jeu' },
  { id: 'titre', name: 'Touche pas au titre', hint: 'Le menu n’aime pas qu’on l’embête' },
  { id: 'respect', name: 'Press F', hint: 'Rends hommage, une fois mort' },
  { id: 'tomate', name: 'Sauce tomate', hint: 'Trois fois dans les yeux' },
  { id: '42', name: 'La grande question', hint: 'Survis jusqu’à la réponse' },
  { id: '67', name: 'Six-seven', hint: 'Survis jusqu’au mème' },
  { id: 'console', name: 'Hacker', hint: 'Ouvre la console (F12)' },
  { id: 'skibidi', name: 'Skibidi mode', hint: 'Le mot le plus gen Z, tapé au clavier' },
  { id: 'aura', name: 'Main character', hint: 'Atteins 1000 d’aura' },
];

// Codes tapés au clavier (e.key) : ils marchent dans le menu comme en jeu.
const letters = (word) => [...word];
export const CODES = {
  konami: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'],
  lune: letters('lune'),
  '8bit': letters('8bit'),
  matrix: letters('matrix'),
  coincoin: letters('coincoin'),
  skibidi: letters('skibidi'),
};

// Lit les touches une à une et appelle onCode(nom) quand la fin de la saisie forme un code.
export function createCodeReader(codes, onCode) {
  const longest = Math.max(...Object.values(codes).map((c) => c.length));
  let typed = [];
  return (key) => {
    typed.push(key.length === 1 ? key.toLowerCase() : key);
    if (typed.length > longest) typed = typed.slice(-longest);
    for (const [name, seq] of Object.entries(codes)) {
      if (typed.length >= seq.length && seq.every((k, i) => typed[typed.length - seq.length + i] === k)) {
        typed = [];
        onCode(name);
        return name;
      }
    }
    return null;
  };
}

// Les cinq canards : [x, y, z] dans le monde. Tous accessibles à pied.
const { x0, z0 } = BUILDING;
export const DUCKS = [
  [center(8), 1.4, center(2)], // sur une caisse, au nord-ouest
  [center(1), 0, center(38)], // caché dans le couloir le long du mur, au sud-ouest
  [x0 + 6, 0, z0 + 26], // dans une pièce du rez-de-chaussée de l'immeuble
  [x0 + 36, FLOORS[3], z0 + 28], // au 3e étage, dans un coin
  [x0 + 1.6, BUILDING_H, z0 + 1.6], // sur le toit, loin de l'héliport
];

// L'OVNI flotte dans un coin du ciel : seul l'hélicoptère peut l'approcher.
export const UFO = { x: 14, y: 33, z: 14, reach: 10 };

// Pseudo du créateur du jeu (accents et majuscules ignorés).
export const isCreator = (name) => String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() === 'romain';
