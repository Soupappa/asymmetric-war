# Asymmetric Wars — état de reprise

Mise à jour : 4 novembre 2026

## Situation

- Branche active : `feature/exponential-war-machine`.
- Dernier commit local : `fb01466 fix duplicate soundtrack playback`.
- Travail local validé mais **non poussé** à la demande d’Antoine.
- Dernier jalon fonctionnel : Rookie Campaign complète en cinq missions, de la première frappe à l'opération combinée sous contrainte.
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

## Jalon terminé — Rookie Campaign

- Architecture de missions déclaratives ajoutée au moteur existant : paramètres propres, rôle imposé, commandes autorisées, progression observable et réussite/échec.
- Entrée **Rookie Campaign** activée sur l'écran titre, avec progression sauvegardée localement et déblocage séquentiel.
- Briefing pédagogique dédié, coach contextuel au-dessus du champ de bataille et mise en évidence du seul bouton utile ; les autres commandes restent visibles mais verrouillées.
- Mission 01 **Premier feu** terminée : commander une frappe, observer sa production, la lancer puis suivre l'impact garanti sur une base.
- Mission 02 **Le Bouclier** terminée : acheter un Patriot, déclencher une salve d'exercice de cinq missiles et observer cinq interceptions sans impact.
- Mission 03 **Le Prix du feu** terminée : obligations, impôt, deux cycles de frappe, seuil de Hand Free et limite T90.
- Mission 04 **Voir avant de frapper** terminée : radar, scan sectoriel, cible cachée, leurre et salve simultanée de trois missiles.
- Mission 05 **Épreuve du feu** terminée : recherche Precision Guidance, financement, double Patriot, radar, scans alternés, sept missiles et trois bases à détruire avant T180.
- Difficulté cumulative : chaque mission conserve les gestes déjà appris, réduit l'assistance et ajoute des critères simultanés de temps, renseignement, dette, soutien et saturation.
- Paramètres expressifs mais déterministes : la recherche finale fait passer la précision de 35 % à 100 %, tandis que la victoire reste conditionnée par une préparation économique et défensive correcte.

## Validation

- `npm test` : 16 tests réussis sur 16, dont 5 tests moteur dédiés aux missions Rookie et 3 tests dédiés à l'ordre de la playlist.
- `npm run build` : réussi.
- `npx tsc --noEmit` : réussi.
- Parcours E2E Chrome des cinq missions : réussi en 1 min 36, du menu jusqu'à l'épreuve finale.
- ESLint ciblé sur les nouveaux fichiers de campagne et les tests E2E : réussi.
- `npm run lint` reste non vert sur la dette existante du dépôt (44 erreurs, 18 avertissements) ; aucun des nouveaux fichiers de campagne n'est signalé.
- Contrôle navigateur effectué sur le prologue, l’écran titre, le briefing et l’en-tête du jeu.
- Le passage à la piste suivante et l’indépendance musique/SFX ont été vérifiés en situation.
- Le bouton musique pilote un unique élément audio ; arrêt et rechargements successifs vérifiés sans doublon.

## Fichiers structurants de cette passe

- `EXPONENTIAL-OVERHAUL.md` — thèse produit et séquence générale.
- `src/lib/musicManager.ts` — playlist, premier morceau imposé, mélange, persistance on/off et protection anti-doublon.
- `src/components/MusicControls.tsx` — contrôle musical partagé entre les écrans.
- `public/music/` — cinq morceaux originaux d’Antoine.
- `src/components/TitleScreen.tsx` et `src/index.css` — écran titre et composition visuelle.
- `src/game/campaign.ts` — définitions, paramètres et critères de progression des missions Rookie.
- `src/components/CampaignBriefing.tsx` et `CampaignCoach.tsx` — briefing, guidage contextuel et bilan de mission.
- `src/test/campaign.test.ts` et `e2e/campaign.spec.ts` — validation moteur et parcours navigateur.

## Prochaines passes

### 1. Équilibrage — simulations par lots

- Séparer les scénarios fondés sur des **paramètres modifiés** de ceux qui démarrent avec des **upgrades/niveaux acquis**.
- Constituer des lots reproductibles avec graines fixes et profils de départ représentatifs : débutant, standard, avancé et Trou Noir.
- Mesurer durée, dépenses, métal détruit, débit offensif/défensif, franchissement des caps et issue de la partie.
- Modifier une seule famille de paramètres à la fois, relancer exactement le même lot, puis comparer les écarts.
- Priorité de fine tuning : rendre les déluges de missiles de très haut niveau rattrapables sans casser l’emballement exponentiel ni son propos pédagogique.

### 2. Bêta — validation humaine

- Faire jouer les cinq missions sans explication extérieure et relever les points de blocage, temps morts et contournements.
- Tester ensuite une Escarmouche complète avec un joueur débutant puis un joueur expert.
- Ajuster les textes, paramètres et seuils de mission à partir des comportements observés, sans réduire l'exigence de l'épreuve finale.

## Reprise locale

```powershell
cd C:\Users\ANTOINE\projects\asymmetric-war
npm run dev
```

Ne pas pousser la branche avant validation explicite d’Antoine.
