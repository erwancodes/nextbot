// Cycle jour/nuit, partagé par le serveur et le client : tout le monde voit la même heure.
export const DAY_MS = 6 * 60 * 1000; // une journée complète dure 6 minutes
export const NIGHT_SPEED = 1.15; // la nuit, les nextbots vont 15 % plus vite

const smooth = (t) => t * t * (3 - 2 * t);

// 0 = plein jour, 1 = pleine nuit.
export function nightAt(time) {
  const s = Math.cos(((time % DAY_MS) / DAY_MS) * 2 * Math.PI); // 1 à midi, -1 à minuit
  return smooth(Math.min(1, Math.max(0, (0.2 - s) / 0.55)));
}

// Multiplicateur de vitesse des nextbots à cet instant.
export const botBoost = (time) => 1 + (NIGHT_SPEED - 1) * nightAt(time);
