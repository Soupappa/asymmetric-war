# Journal de fine-tuning de l'equilibrage

## Methode

- Parties 100 % IA, executees par `simulate_batch.ts`.
- Lots de 100 parties, graines 1 a 100, plafond de 5 000 ticks.
- Une seule famille de parametres varie entre deux lots.
- Aucun changement de code pendant cette campagne : uniquement `src/data/balance.json`.
- Les parties sont calculees localement et sans intervention d'un modele pendant leur execution.

## Exploration 1 — 14 decembre 2026

| Profil | Coalition | Regime | Duree mediane | P90 | Echelle industrielle mediane | Engagement median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Reglage d'origine | 8 % | 92 % | 446 | 632 | x1,5 | 663 Md$ |
| Duel tactique | 25 % | 75 % | 527 | 703 | x1,7 | 858 Md$ |
| Course industrielle | 34 % | 66 % | 538 | 705 | x1,8 | 926 Md$ |
| Deluge initial | 26 % | 74 % | 507 | 705 | x1,7 | 802 Md$ |
| Deluge soutenable | 38 % | 62 % | 543 | 761 | x1,9 | 906 Md$ |
| Guerre longue, 30 bases | 41 % | 59 % | 617 | 743 | x2,8 | 1 209 Md$ |
| Guerre longue, 35 bases | **42 %** | **58 %** | **605** | **803** | **x2,7** | **1 199 Md$** |

Le profil actif est actuellement **Guerre longue, 35 bases**. Ses 100 parties se terminent par :

- 42 destructions de toutes les bases du Regime ;
- 47 effondrements politiques de la Coalition ;
- 11 lancements nucleaires reussis.

## Parametres structurants du profil actif

- 35 bases militaires initiales.
- Regime : 60 missiles initiaux, cout 12, production de base en 3 ticks.
- Coalition : soutien public 100, 12 Patriots, 48 intercepteurs.
- Chaque Patriot porte 4 intercepteurs ; le stock initial correspond donc exactement a la capacite.
- Recharge Patriot de base : 3 ticks.
- Amelioration `c_interceptor_reload` : -0,25 tick par niveau, soit une recharge de 1 tick au niveau 8.
- Plancher de recharge Patriot : 1 tick.
- Plancher de production missile : 1 tick.
- Erosion naturelle du soutien : 0,001 par tick.
- Degat politique : 0,3 par impact missile et 0,03 par impact drone, avant les autres modificateurs.

Ces planchers ne creent pas un mode exponentiel separe : ils rendent possible la transformation continue d'une ouverture encore lisible en guerre industrielle extremement rapide.

## Parties representatives rejouables

Toutes utilisent le profil actif.

| Graine | Fin | Ticks | Echelle | Engagement | Lecture |
| ---: | --- | ---: | ---: | ---: | --- |
| 5 | Lancement nucleaire du Regime | 638 | x2,8 | 1 128 Md$ | Course strategique, Coalition encore a 11 % de soutien |
| 7 | Effondrement politique Coalition | 803 | x5,1 | 1 710 Md$ | Longue submersion industrielle du Regime |
| 15 | Destruction des bases du Regime | 881 | x9,0 | 2 210 Md$ | Victoire Coalition tardive apres emballement maximal observe |
| 25 | Destruction des bases du Regime | 614 | x3,1 | 1 365 Md$ | Victoire Coalition disputee, soutien final 49,1 % |

## Enseignements pour le prochain lot

1. Le profil actif est suffisamment proche de l'equilibre pour servir de point d'ancrage, mais reste favorable au Regime de 8 points.
2. La diversite des fins est bonne ; la diversite des moteurs exponentiels ne l'est pas encore.
3. Dans les parties longues, l'IA du Regime concentre sa recherche sur `r_distributed_industry`. Les graines 7 et 15 atteignent respectivement les niveaux 20 et 19, tandis que `r_swarm_carriers`, `r_recursive_warheads` et `r_hydra_cells` restent a 0.
4. Le prochain balayage doit donc modifier uniquement les couts, exposants et temps de recherche des quatre moteurs economiques du Regime. Le but est de rendre temporairement trop cher le moteur dominant, afin que l'IA bascule naturellement vers les ogives, les essaims et Hydra sans scenario artificiel.
5. Ensuite, trois familles seront conservees si elles atteignent chacune 45–55 % de victoire avec des physionomies nettement differentes : tactique, course industrielle, deluge exponentiel.

## Calibration du Trou Noir — puissance de frappe

Le parametre `strikePower`, auparavant sans effet dans la resolution, multiplie
desormais le nombre de cibles traitees par les frappes. Il se combine avec le
multi-ciblage et Carpet Bombing, tandis que precision et renseignement restent
responsables de la probabilite de reussite.

Les tests ont confirme que la recharge minimale n'etait pas le verrou : une
valeur de 0,5 tick produit exactement les memes resultats qu'une valeur de 1
tick lorsque la cadence de lancement et le ciblage sont identiques.

Reglage retenu pour le scenario **Le Trou Noir** :

- `strikePower` : 0,50 ;
- auto-lancement : 1 frappe par tick ;
- recharge minimale : 1 tick ;
- multi-ciblage initial : niveau 3.

Validation finale : 40 graines, 1 500 ticks maximum, 17 victoires Coalition,
19 victoires Regime et 4 statu quo. Parmi les parties decidees, la repartition
est de 47,2 % Coalition contre 52,8 % Regime. L'echelle industrielle mediane
reste autour de x7 112. Les reglages voisins ont produit des effets de seuil
fortement non lineaires : 0,45 favorise nettement le Regime, tandis que 0,55
remonte deja a 57,5 % de victoires Coalition sur le lot combine.
