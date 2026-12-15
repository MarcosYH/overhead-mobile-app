# Design system

Code : `src/designSystem/`. Source des valeurs : Figma « Charte graphique & Design system ». Style uniquement via `StyleSheet` (pas de CSS).

## Couches

Une couche n'importe que depuis les couches au-dessus : `abstracts/` → `base/` → `components/`.

| Dossier       | Contenu                                                    |
| ------------- | ---------------------------------------------------------- |
| `abstracts/`  | tokens : `colors.ts`, `fonts.ts`, `layout.ts`              |
| `base/`       | `fonts.ts` (`FontFiles`), `icons.ts` (`IconFiles`), `assets.d.ts` |
| `components/` | composants de base (un dossier PascalCase par composant)   |

## Couleurs (`Colors`, type `ThemeColor`)

| Clé | Valeur | Clé | Valeur |
| --- | --- | --- | --- |
| `backgroundDarker` | `#171C30` | `textLight` | `#D9D9D9` |
| `backgroundDarkerGlass` | `rgba(23, 28, 48, 0.6)` | `textLighter` | `#C8DAFE` |
| `backgroundSecond` | `#3D5384` | `accentGreen` | `#7FB9C7` |
| `titleDark` | `#1A539A` | `accentPurple` | `#8972FF` |
| `titleWhite` | `#FAF9F6` | `accentOrange` | `#FF7266` |
| `transparent` | `transparent` | | |

## Mise en page (`layout.ts`)

| Token | Valeurs |
| --- | --- |
| `Spacing` | `tiny` 4, `small` 8, `medium` 12, `large` 16, `xlarge` 24, `huge` 32 |
| `Radius` | `small` 4, `medium` 8, `large` 12, `xlarge` 20, `full` 999 |
| `IconSizes` | `small` 20, `medium` 30, `large` 40 (type `IconSize`) |
| `BorderWidths` | `thin` 1, `regular` 2 |
| `Layers` | `base` 0, `raised` 1, `overlay` 2, `floating` 3 (`zIndex` + `elevation`, à étaler : `...Layers.raised`) |

## Typographie (`fonts.ts`)

Familles : `title` Quicksand, `body` Roboto, `label` Space Grotesk, `data` DM Mono. Tailles `FontSizes` : `tiny` 11, `small` 13, `base` 15, `medium` 17, `large` 20, `huge` 26. Graisses : `light`, `regular`, `medium`, `bold`.

| Variante | Rôle / taille / graisse | Variante | Rôle / taille / graisse |
| --- | --- | --- | --- |
| `screenTitle` | title / huge / bold | `overline` | label / tiny / medium, majuscules |
| `sectionTitle` | title / large / bold | `dataSmall` | data / small / regular |
| `cardTitle` | title / medium / bold | `data` | data / base / medium |
| `body` | body / base / regular | `dataLarge` | data / medium / medium |
| `caption` | body / small / regular | `countdown` | data / large / medium |
| `label` | label / base / medium | | |

Texte uniquement via `Typography` (`variant`, `weight?`, `italic?`, `underline?`, `color?` + props de `Text`). Jamais `fontWeight`/`fontStyle`. Polices chargées par `useFonts` dans `src/app/_layout.tsx`.

## Composants (`components/`)

| Composant | Rôle | Props |
| --- | --- | --- |
| `Typography` | tout texte | voir plus haut |
| `RoundButton` | pilule blanche avec icône système (`expo-symbols`) | `symbol`, `label`, `onPress` |
| `IconButton` | icône SVG cliquable sans fond | `icon`, `label`, `size`, `onPress`, `hitSlop?` |
| `LegendItem` | ligne de légende : nom, compteur, pastille | `label`, `count`, `tone` |
| `Dropdown` | bouton + panneau sous le bouton (dans une modale transparente), un tap sur le bouton ouvre, un tap à côté ferme | `label`, `icon`, `children` |
| `Checkbox` | case à cocher avec libellé (rôle `checkbox`) | `label`, `selected`, `onPress` |
| `Radio` | bouton radio avec libellé (rôle `radio`) ; groupe dans une `View` `radiogroup` | `label`, `selected`, `onPress` |
| `Screen` | fond et marges d'une page | `children` |
| `ScreenHeader` | titre de page, sous-titre, action, retour | `title`, `subtitle?`, `action?`, `onBack?` |
| `HeaderButton` | icône cliquable du `ScreenHeader` (retour) | `icon`, `label`, `onPress`, `size?`, `color?`, `flipped?` |
| `Icon` | icône SVG recolorée | `name`, `size?`, `color?`, `flipped?` |
| `Button` | bouton texte | `label`, `onPress`, `primary?` |
| `Badge` | pastille avec point et bordure colorés | `label`, `color` |
| `KindDot` | point coloré d'un type d'objet | `color` |
| `ListRow` | ligne de liste cliquable | `title`, `detail`, `leading?`, `trailing?`, `detailVariant?`, `onPress?` |
| `InfoCard` | carte titre + lignes libellé/valeur | `title`, `rows` |
| `ValueTile` | valeur + libellé (compte à rebours) | `value`, `label` |
| `DataColumns` | deux colonnes de données | `left`, `right` |
| `TextSection` | titre + paragraphe | `title`, `text`, `children?` |
| `StatusMessage` | chargement, erreur ou liste vide | `message`, `loading?`, `action?` |
| `FilterButton` | bouton « Filtres » | `onPress?` |
| `FilterSheet` | panneau de filtres en bas d'écran | `visible`, `onClose`, `children` |
| `FilterSection` | titre + contenu d'un filtre | `title`, `children` |
| `FilterChips` | puces de choix | `options`, `selected`, `onPress` |

Un bouton sans texte visible prend un `label` (lecteur d'écran).

## Icônes

SVG Figma dans `assets/icons/` (jamais modifiés), affichés avec `Image` d'`expo-image` (`tintColor` pour recolorer) ; icônes système via `expo-symbols`. Préchargées dans `_layout.tsx`.

1. Déposer le SVG dans `assets/icons/` (nom camelCase).
2. L'importer dans `base/icons.ts` et l'ajouter à `IconFiles`.
3. L'utiliser par son nom : `<IconButton icon="share" … />`.

## Règles

- Aucune valeur brute (hex, police, taille) hors de `src/designSystem/abstracts`.
- Une valeur utilisée par un seul composant reste une constante locale de son fichier de style.
- Un élément qui doit se détacher du fond prend `backgroundSecond`.
- `elevation` (dans `Layers`) dessine une ombre sur Android si la vue a un fond.
- La racine de page (`SafeAreaView` `flex: 1`) porte la zone sûre et doit être l'unique enfant plein écran : sur Android le conteneur d'écran coupe ses enfants directs à leurs bords.
- Nouveau token : l'ajouter au bon fichier de `abstracts/`.
