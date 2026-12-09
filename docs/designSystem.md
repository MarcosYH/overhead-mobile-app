# Design system

Code source : `src/designSystem/`

## Principe

- TypeScript contient toutes les valeurs de style : couleurs, polices, espacements, échelle typographique.
- `StyleSheet` de React Native est le seul outil de style (iOS et Android).
- Pas de web : pas de CSS, pas de Sass (le natif ignore les fichiers `.css`/`.scss`).

## Couches

Une couche n'importe que depuis les couches situées au-dessus d'elle.

| Dossier       | Contenu                                                              |
| ------------- | -------------------------------------------------------------------- |
| `abstracts/`  | tokens : `colors.ts`, `fonts.ts`, `layout.ts`                        |
| `base/`       | règles communes construites à partir des tokens (vide pour l'instant) |
| `components/` | composants de base construits à partir des tokens et de `base/`      |

Source des valeurs : page Figma « Charte graphique & Design system ».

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

- `<componentName>.style.ts` contient les styles et n'utilise que `src/designSystem` (tokens de `abstracts/`, règles de `base/`).
- Les pages (`src/app/`) n'ont pas de fichier de style : elles assemblent des composants déjà stylés.
- Un dossier de couche vide est conservé avec un fichier `.gitkeep` vide.

## Couleurs

Une seule palette (pas de mode clair/sombre dans Figma). Chaque clé correspond à un style de couleur Figma.

| Clé                | Style Figma                              | Hex       |
| ------------------ | ---------------------------------------- | --------- |
| `backgroundDarker` | Backgrounds \| Darker                    | `#171C30` |
| `backgroundSecond` | Backgrounds second \| Dark               | `#3D5384` |
| `titleDark`        | Dark Titles \| Dark Blue                 | `#1A539A` |
| `titleWhite`       | Titles \| White                          | `#FAF9F6` |
| `textLight`        | Light Texts \| Blue                      | `#D9D9D9` |
| `textLighter`      | Lighter Texts \| Light Blue              | `#C8DAFE` |
| `accentGreen`      | Accentuation 1 \| Green Accent           | `#7FB9C7` |
| `accentOrange`     | Accentuation important \| Orange Accent  | `#FF7266` |

`ThemeColor` est le type d'une clé de couleur (pour typer une prop).

## Typographie

Un style de texte = famille + taille + graisse. Pas d'interligne ni d'espacement de lettres.

Familles par rôle : `title` Quicksand, `body` Roboto, `label` Space Grotesk, `data` DM Mono.

Échelle de tailles (`FontSizes`, un seul endroit) : `tiny` 11, `small` 13, `base` 15, `medium` 17, `large` 20, `huge` 26.

| Variante       | Rôle    | Taille        | Graisse par défaut |
| -------------- | ------- | ------------- | ------------------ |
| `screenTitle`  | `title` | `huge` 26     | `bold`             |
| `sectionTitle` | `title` | `large` 20    | `bold`             |
| `cardTitle`    | `title` | `medium` 17   | `bold`             |
| `body`         | `body`  | `base` 15     | `regular`          |
| `caption`      | `body`  | `small` 13    | `regular`          |
| `label`        | `label` | `base` 15     | `medium`           |
| `overline`     | `label` | `tiny` 11     | `medium`, majuscules |
| `dataSmall`    | `data`  | `small` 13    | `regular`          |
| `data`         | `data`  | `base` 15     | `medium`           |
| `dataLarge`    | `data`  | `medium` 17   | `medium`           |
| `countdown`    | `data`  | `large` 20    | `medium`           |

`Typography` est le point d'entrée unique. `weight` remplace la graisse par défaut ; `italic`, `underline`, `color` sont optionnels ; les autres props de `Text` passent telles quelles :

```tsx
<Typography variant="cardTitle" weight="medium" italic underline color="titleWhite" numberOfLines={1}>
  ISS
</Typography>
```

- Graisses : `light`, `regular`, `medium`, `bold`.
- Pas d'italique pour Quicksand et Space Grotesk, pas de bold pour DM Mono : la retombée se règle au chargement (voir plus bas).
- Ne jamais utiliser `fontWeight` ni `fontStyle` : chaque graisse/italique est un fichier de police distinct.
- Sans `color`, le texte prend la couleur par défaut de React Native (sombre) : la passer sur fond sombre.

### Écarts avec la maquette Figma

Tailles fusionnées dans l'échelle (validé client) :

| Figma | Code | Usage                          |
| ----- | ---- | ------------------------------ |
| 12    | 13   | chiffres petits (`dataSmall`)  |
| 14    | 15   | titre d'élément de liste, chiffres (`data`) |
| 16    | 15   | label de filtre (`label`)      |
| 18    | 17   | chiffres moyens (`dataLarge`)  |
| 22    | 20   | compte à rebours (`countdown`) |

Le zoom +/- (30) est une icône, pas du texte.

## Chargement des polices

**Pas encore fait** : sans chargement, le texte s'affiche avec la police système.

Les noms de police suivent le format `Famille-Graisse[Italic]` (ex. `Quicksand-Bold`, `Roboto-LightItalic`). Le type `FontName` liste les 32 noms. La future table `useFonts` (`expo-font` + paquets `@expo-google-fonts/*`) associe chaque nom à un fichier, retombées comprises, et `satisfies` oblige à n'en oublier aucun :

```ts
const FontFiles = { 'Quicksand-BoldItalic': Quicksand_700Bold, 'DMMono-Bold': DMMono_500Medium, /* … */ } satisfies Record<FontName, number>;
```

Rester sur `useFonts` : avec le plugin de config `expo-font`, les noms viennent des fichiers et ces alias n'existent pas. Changer de méthode ne toucherait que `fontName` dans `typography.style.ts`.

## Ajouter un token

1. Ajouter la clé dans le bon fichier de `abstracts/`.
2. Ne jamais écrire de valeur brute (hex, police, espacement) en dehors de `src/designSystem`.

## Règles

- Noms de 4 lettres minimum, noms de fichiers en camelCase.
- Types juste après les imports, bloc principal en premier, helpers ensuite.
- Pas de commentaires.

## Checklist avant de terminer

```bash
npx expo lint
npx tsc --noEmit
```

Vérifier sur iOS et Android.
