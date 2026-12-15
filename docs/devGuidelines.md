# Règles de développement

## Composants

| Dossier                        | Rôle                                              |
| ------------------------------ | ------------------------------------------------- |
| `src/designSystem/components/` | composants de base, réutilisables (`Typography`…) |
| `src/components/`              | composants métier ou de page, plus gros           |

Chaque composant vit dans son propre dossier en PascalCase, qui contient deux fichiers en PascalCase :

```
<ComponentName>/
  <ComponentName>.tsx
  <ComponentName>.style.ts
```

- `<ComponentName>.style.ts` contient les styles et n'utilise que `src/designSystem` (voir [designSystem.md](designSystem.md)).
- Les pages (`src/app/`) n'ont pas de fichier de style : elles assemblent des composants déjà stylés. Seule exception : le style de mise en page de leur racine, en ligne (ex. `style={{ flex: 1 }}`, voir [designSystem.md](designSystem.md#règles)).
- Un dossier vide est conservé avec un fichier `.gitkeep` vide.

## Code

- Noms de 4 lettres minimum.
- Dossiers et fichiers de composants en PascalCase ; tous les autres fichiers en camelCase : routes de `src/app/` (elles deviennent les URL, ex. `profil.tsx`), hooks (`useTrackedObjects.ts`), `src/utils/`, `src/services/` (`<nom>.service.ts`), `src/constants/`, `abstracts/` et `base/` du design system, assets.
- Sous Windows (insensible à la casse), renommer en deux temps (`git mv nom nomTemp` puis `git mv nomTemp Nom`) pour que git enregistre le changement de casse.
- Types juste après les imports, bloc principal en premier, helpers ensuite.
- Pas de commentaires (sauf exception justifiée).

## Checklist avant de terminer

```bash
npx expo lint
npx tsc --noEmit
```

Vérifier sur iOS et Android.
