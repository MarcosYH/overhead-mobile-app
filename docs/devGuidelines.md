# Règles de développement

## Composants

| Dossier                        | Rôle                                              |
| ------------------------------ | ------------------------------------------------- |
| `src/designSystem/components/` | composants de base, réutilisables (`Typography`…) |
| `src/components/`              | composants métier ou de page, plus gros           |

Chaque composant = deux fichiers côte à côte, en camelCase :

```
<componentName>.tsx
<componentName>.style.ts
```

Dans `src/components/`, chaque composant a son dossier : `src/components/<componentName>/<componentName>.tsx`.

- `<componentName>.style.ts` contient les styles et n'utilise que `src/designSystem` (voir [designSystem.md](designSystem.md)).
- Les pages (`src/app/`) n'ont pas de fichier de style : elles assemblent des composants déjà stylés.
- Un dossier vide est conservé avec un fichier `.gitkeep` vide.

## Services

`src/services/` ne contient que les appels aux API web, un fichier par API : `<apiName>.service.ts` (ex. `celestrak.service.ts`).

Un service ne contient que sa fonction d'appel (requête, cache, erreurs HTTP). La lecture et la validation des réponses vont dans `src/utils/` (ex. `launchParser.ts`, `satelliteParser.ts`).

## Types

Les types de données partagés (`type` et `interface`) vivent dans `src/types/`, un fichier par domaine : `launch.ts`, `satellite.ts`, `place.ts`. Restent sur place : les props d'un composant, les types internes à un fichier, et les types du design system liés à leurs tokens (`ThemeColor`, `IconName`…).

## Code

- Noms de 4 lettres minimum, noms de fichiers en camelCase.
- Types juste après les imports, bloc principal en premier, helpers ensuite.
- Pas de commentaires.

## Checklist avant de terminer

```bash
npx expo lint
npx tsc --noEmit
```

Vérifier sur iOS et Android.
