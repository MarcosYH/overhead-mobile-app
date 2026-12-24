# Données du globe

Comment le globe obtient les objets, les garde en cache, calcule leurs positions et les filtre.

```
CelesTrak → fichier de cache → useGlobeObjects → Globe3D (web view) → points
```

## Source

CelesTrak uniquement, au format JSON. L'adresse vient de `EXPO_PUBLIC_CELESTRAK_URL` (`.env`). La catégorie d'un objet vient de son groupe (`GlobeGroups`, dans `src/utils/trackedObjects.ts`).

| Groupe | Catégorie sur le globe |
| --- | --- |
| `ACTIVE`, `STATIONS` | `satellite` |
| `COSMOS-2251-DEBRIS`, `IRIDIUM-33-DEBRIS`, `FENGYUN-1C-DEBRIS` | `debris` |

- Un objet présent dans plusieurs groupes n'est gardé qu'une fois (`NORAD_CAT_ID`), dans le premier de la liste.
- La catégorie `plane` existe mais reste à 0 : aucune source d'avions.
- La page « Au-dessus » a ses propres groupes (`STATIONS`, `VISUAL`, `IRIDIUM-33-DEBRIS`) et passe par le même cache.
- `EXPO_PUBLIC_SATELLITES_MOCK=true` remplace CelesTrak et le cache par des données de démo.

## Cache

`celestrakCache.service.ts` est le seul à appeler `celestrak.service.ts`.

| Élément | Valeur |
| --- | --- |
| Fichier | `celestrak-<groupe>.json` dans `Paths.document`, un par groupe |
| Forme | `{ fetchedAt, records }` |
| Durée de validité | 24 h |

`Paths.document` et non `Paths.cache` : le système peut vider `Paths.cache`, ce qui forcerait un nouveau téléchargement. Or CelesTrak répond **403** si un groupe est redemandé avant sa mise à jour, et trop d'erreurs bloquent l'adresse IP.

### Quand on télécharge

| Situation | Téléchargement |
| --- | --- |
| Premier lancement (pas de fichier, ou fichier illisible) | oui |
| Lancement suivant, même après 24 h | non |
| Rafraîchissement demandé, cache de moins de 24 h | non |
| Rafraîchissement demandé, cache de plus de 24 h | oui |

Sur le globe, le rafraîchissement se fait en tirant l'en-tête vers le bas. Aucun téléchargement n'est déclenché par le temps qui passe. S'il échoue, l'ancien cache reste utilisé.

## Calcul des positions

Les positions du globe sont calculées dans la web view (`Globe3D`), avec satellite.js et sans réseau. L'altitude et la vitesse affichées dans la fiche détail sont calculées côté natif (`useGlobeSelection`).

- Chaque objet reçoit des positions pour l'**heure à venir**, espacées d'un seizième de sa période orbitale.
- L'heure suivante est calculée 5 min avant la fin de la fenêtre, à partir des mêmes données.
- Le calcul avance par lots de 500 objets pour ne pas bloquer l'affichage.
- Un objet dont la position ne peut pas être calculée (retombé, par exemple) n'est pas affiché.

## Mouvement des points

Tous les objets sont des points d'une seule `PointPrimitiveCollection` Cesium. À chaque image, **20 %** des points (curseur tournant) sont déplacés par interpolation linéaire entre les deux positions calculées qui encadrent l'heure actuelle.

> [!IMPORTANT]
> La tranche (`SLICE_RATIO`) doit rester au-dessus de 10 %. Jusqu'à 10 %, Cesium envoie chaque point modifié séparément à la carte graphique ; au-delà, il envoie tout d'un coup. Mesuré sur émulateur Pixel 6a avec 12 000 objets : 16 images/s à 10 %, 40 à 20 %.

## Filtres et sélection

Les filtres s'exécutent **dans la web view** : les points sont affichés ou masqués, jamais recréés.

L'état des filtres et la sélection passent par le **handle impératif** du globe (`applyFilters`, `selectObject`), pas par des props. Expo DOM renvoie toutes les props en un seul bloc à chaque rendu du composant qui l'enveloppe, même si aucune n'a changé : un filtre en prop provoquerait ce rendu et retransférerait tous les objets.

Les compteurs de l'en-tête remontent de la web view (`onCounts`) et comptent les objets qui passent les filtres.

| Portée | Objets affichés |
| --- | --- |
| Tout (par défaut) | tous |
| Autour de moi | au-dessus de l'horizon de l'utilisateur, revérifié chaque minute |
| Orbite basse | altitude < 2 000 km |
| Orbite moyenne | de 2 000 à 35 000 km |
| Orbite haute | altitude > 35 000 km |

Les cases de catégorie (Avions, Satellites, Débris) se combinent avec la portée : un objet n'est affiché que si sa catégorie est cochée et qu'il entre dans la portée choisie.

La catégorie d'altitude est fixée à partir de la première position calculée de l'objet. Les valeurs par défaut des filtres sont dans `src/constants/globeFilters.ts`.
