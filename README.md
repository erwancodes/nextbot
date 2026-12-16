# Nextbot Run

Jeu 3D multijoueur dans le navigateur : fuis les nextbots le plus longtemps possible.

## Lancer en local

    npm install
    npm start

Puis ouvre http://localhost:3000.

## Mettre en ligne sur Render

1. Envoie ce dossier sur un dépôt GitHub (`node_modules` est déjà ignoré).
2. Sur Render : **New > Blueprint**, puis choisis le dépôt. Le fichier `render.yaml` règle tout.

Tout le monde peut importer des nextbots. Pour le réserver à certains, ajoute une variable `ADMIN_CODE` sur Render : ce code sera alors exigé pour ajouter ou supprimer.

## Avec Docker

Le `Dockerfile` construit l'image et lance les tests : si un test échoue, l'image n'est pas construite. Le serveur écoute sur le port 3000. Définir `ADMIN_CODE` pour protéger l'import et la suppression de nextbots.

## Durée de vie des imports

Les images et les sons ne sont pas conservés : ils sont effacés 30 secondes après le départ du dernier
visiteur (un onglet ouvert sur le menu compte), et à chaque démarrage du serveur.

## Modifier la map

Elle est dessinée en texte dans `public/map.js` : `#` mur, `c` caisse, `.` sol,
`B` mur de l'immeuble, `i` intérieur de l'immeuble (et ses portes), `s` escalier, `K` kebab (son plan est dans `public/kebab-plan.js`).
La grille ne décrit que le rez-de-chaussée : les étages, les escaliers et l'héliport sont construits plus bas dans le même fichier.
Garde des lignes de même longueur, un contour de murs, et aucune zone fermée.

## Ambiance

- Cycle jour / nuit partagé par tous les joueurs (6 minutes) : ciel en dégradé, étoiles, lune, brouillard plus épais la nuit. La nuit, les nextbots vont 15 % plus vite et une lampe torche s'allume.
- Sensations : balancement de la tête, bruits de pas, atterrissages, champ de vision qui s'élargit en sprint, tremblements d'écran, battements de cœur quand un nextbot approche.
- Paliers de survie, record personnel, séries de kills (DOUBLE KILL, TRIPLE KILL…).
- Réglages de sensibilité de la souris et de champ de vision dans le menu.
- Map néon : sol violet peint (passages piétons, terrain de basket, smileys, tags au sol), murs de briques colorés par quartier avec des graffitis (NO CAP, RIZZ, SHEESH, GOAT…), néons sur le haut des murs, panneaux d'affichage, caisses colorées. Le décor est construit dans `public/vibe.js`.

## Fonctionnalités

- **Aura** : 14 pièces dorées sur la map, +100 d'aura chacune. Un nextbot qui t'attrape t'en prend la moitié. L'aura s'affiche dans le classement.
- **Trampolines** (roses) : t'envoient en l'air.
- **Flèches bleues** : boost de vitesse 2,5 s sans perdre d'endurance.
- **Dash** : C ou clic droit, coûte 20 % d'endurance, recharge 1,8 s.
- **Emotes** : touches 5 à 9 (💀 🔥 😭 🗿 🫡), visibles au-dessus de ta tête pour les autres joueurs.
- Positions et réglages dans `public/street.js`.

## Secrets

16 easter eggs sont cachés dans le jeu. Le menu affiche ceux trouvés et un indice pour les autres. Quelques pistes : lisez les murs, comptez les canards, regardez le ciel. La liste complète est dans `public/eggs.js` (spoilers).

## Lancer les tests

    npm test
