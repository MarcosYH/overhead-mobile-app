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
