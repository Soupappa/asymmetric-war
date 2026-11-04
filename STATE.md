# Asymmetric Wars — état de reprise

Mise à jour : 4 novembre 2026

## Situation

- Branche active : `feature/exponential-war-machine`.
- Dernier commit local : `fb01466 fix duplicate soundtrack playback`.
- Travail local validé mais **non poussé** à la demande d’Antoine.
- Dernier jalon fonctionnel : playlist originale et lecteur musical unique, stable lors des rechargements à chaud.
- Le jeu reste jouable et le moteur tient les scénarios exponentiels, y compris à vitesse ×10.

## Jalon terminé — boucle exponentielle et passe de présentation

- Croissance de fin de partie produite par les upgrades et leurs interactions, jamais par un déclencheur temporel caché.
- Télémétrie pédagogique du coût du statu quo : argent, métal, débit de destruction et mouvement stratégique.
- Scénario avancé **Le Trou Noir** pour pousser la logique du jeu jusqu’à son absurdité économique.
- UI de jeu compactée sans simplifier les arbres d’upgrades : stockpiles sur une ligne, opérations en grilles, widgets de situation hiérarchisés et contours de camp dynamiques.
- Prologue missile/interception, briefing des deux dirigeants et nouvel écran titre asymétrique en pixel art pseudo-3D.
- Blason unifié `HAND FREE VS RESILIENCE`, terrain différencié, poupées géantes, coût de l’escalade animé et modes de jeu repositionnés.
- Bande-son originale locale : **Space Wars (Nu Club Acid Edit)** ouvre toujours la session, puis lecture aléatoire sans répétition immédiate de **Excessive**, **Over Isolating**, **Over** et **Dark Disco**.
- Contrôles musique accessibles dans le prologue, l’écran titre, le briefing et le jeu ; `MUSIC ON/OFF` et piste suivante restent indépendants de `SFX ON/OFF`.
- L’autoplay est tenté dès le prologue puis repris au premier geste utilisateur si le navigateur le bloque.

## Validation

- `npm test` : 11 tests réussis sur 11, dont 3 tests dédiés à l’ordre de la playlist.
- `npm run build` : réussi.
- Contrôle navigateur effectué sur le prologue, l’écran titre, le briefing et l’en-tête du jeu.
- Le passage à la piste suivante et l’indépendance musique/SFX ont été vérifiés en situation.
- Le bouton musique pilote un unique élément audio ; arrêt et rechargements successifs vérifiés sans doublon.

## Fichiers structurants de cette passe

- `EXPONENTIAL-OVERHAUL.md` — thèse produit et séquence générale.
- `src/lib/musicManager.ts` — playlist, premier morceau imposé, mélange, persistance on/off et protection anti-doublon.
- `src/components/MusicControls.tsx` — contrôle musical partagé entre les écrans.
- `public/music/` — cinq morceaux originaux d’Antoine.
- `src/components/TitleScreen.tsx` et `src/index.css` — écran titre et composition visuelle.

## Prochaines passes

### 1. Rookie Campaign — prise en main progressive

- Construire une suite de missions très courtes, chacune avec un objectif explicite et une seule notion nouvelle.
- Masquer ou désactiver les commandes non encore introduites, puis les révéler mission après mission.
- Introduire dans l’ordre : achat et lancement, défense/interception, économie, améliorations militaires, puis opérations avancées.
- Conserver l’interface complète comme référence et retrancher les fonctions par mission, plutôt que fabriquer une seconde UI.

### 2. Équilibrage — simulations par lots

- Séparer les scénarios fondés sur des **paramètres modifiés** de ceux qui démarrent avec des **upgrades/niveaux acquis**.
- Constituer des lots reproductibles avec graines fixes et profils de départ représentatifs : débutant, standard, avancé et Trou Noir.
- Mesurer durée, dépenses, métal détruit, débit offensif/défensif, franchissement des caps et issue de la partie.
- Modifier une seule famille de paramètres à la fois, relancer exactement le même lot, puis comparer les écarts.
- Priorité de fine tuning : rendre les déluges de missiles de très haut niveau rattrapables sans casser l’emballement exponentiel ni son propos pédagogique.

## Reprise locale

```powershell
cd C:\Users\ANTOINE\projects\asymmetric-war
npm run dev
```

Ne pas pousser la branche avant validation explicite d’Antoine.
