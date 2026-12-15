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
| `base/`       | règles communes construites à partir des tokens : `fonts.ts`         |
| `components/` | composants de base construits à partir des tokens et de `base/`      |

Source des valeurs : page Figma « Charte graphique & Design system ».

Rangement des composants, fichiers `.style.ts`, règles de code et checklist : voir [devGuidelines.md](devGuidelines.md).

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
| `kindStation`      | Pastille type \| Station                 | `#F29A38` |
| `kindSatellite`    | Légende \| Satellites                    | `#8972FF` |
| `kindDebris`       | Légende \| Débris                        | `#FF7266` |
| `textDark`         | Text primary (fiche détail)              | `#161412` |
| `surfaceLight`     | Fond des cartes claires (80 %)           | `#FAF9F6CC` |
| `overlay`          | Voile derrière une feuille du bas        | noir 60 % |
| `imageShade`       | Voile sur une photo pour lire le texte   | `#171C30` 72 % |
| `surfaceSecond`    | Case compte à rebours (30 %)             | `#3D53844D` |
| `surfaceRaised`    | Fond du panneau de filtres               | `#232A45` |
| `border`           | Bordure des filtres, poignée du panneau  | `#C8DAFE2E` |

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

Les noms de police suivent le format `Famille-Graisse[Italic]` (ex. `Quicksand-Bold`, `Roboto-LightItalic`). Le type `FontName` liste les 32 noms.

- `base/fonts.ts` exporte `FontFiles` : chaque nom → un fichier des paquets `@expo-google-fonts/*`. `satisfies Record<FontName, number>` fait échouer la compilation si un nom manque.
- `src/app/_layout.tsx` charge la table avec `useFonts` (`expo-font`) et n'affiche rien tant que ce n'est pas fini : l'écran de démarrage reste visible.
- En cas d'erreur de chargement, l'app continue avec la police système.
- Chaque fichier est importé depuis son sous-chemin (ex. `@expo-google-fonts/quicksand/700Bold`) : seuls les fichiers utilisés sont embarqués.

Retombées :

| Nom                                 | Fichier utilisé            |
| ----------------------------------- | -------------------------- |
| `Quicksand-*Italic`                 | version droite             |
| `SpaceGrotesk-*Italic`              | version droite             |
| `DMMono-Bold` / `DMMono-BoldItalic` | `500Medium` (et son italique) |

Rester sur `useFonts` : avec le plugin de config `expo-font`, les noms viennent des fichiers et ces alias n'existent pas. Changer de méthode ne toucherait que `fontName` dans `typography.style.ts`.

## Mise en page

`layout.ts` : `Spacing`, `Radius`, `BorderWidths` (`thin` 1, `thick` 2.5), `IconSizes` (`small` 16, `medium` 20, `large` 30, `xlarge` 32), `AvatarSize` (110), `ProfileLogoSize` (88 × 60), `HandleSize` (40 × 4), `ImageSizes` (`thumbnail` 48, `hero` 220, `map` 180).

## Composants de base

| Composant       | Rôle                                                              |
| --------------- | ----------------------------------------------------------------- |
| `Typography`    | tout le texte                                                     |
| `Icon`          | icônes SVG de `assets/icons/`, teintées avec une couleur du thème |
| `Screen`        | fond de page et marge de la barre d'état                          |
| `ScreenHeader`  | titre de page, sous-titre, action à droite, bouton retour         |
| `IconButton`    | icône cliquable (retour, fermer)                                  |
| `FilterChips`  | rangée de filtres à choisir, avec pastille de couleur et compteur |
| `FilterSheet`  | panneau « Filtres » qui monte du bas, bouton « Terminé »          |
| `FilterSection` | titre d'un groupe de filtres dans le `FilterSheet`              |
| `ValueTile`     | case valeur + libellé (compte à rebours)                          |
| `Badge`         | pastille colorée avec point (statut, « En direct »)               |
| `TextSection`   | titre de section + texte, contenu optionnel en dessous (Profil)   |
| `InfoCard`      | carte claire « libellé / valeur » (style Fiche détail)            |
| `DataColumns`   | deux colonnes de données en DM Mono                               |
| `FilterButton`  | bouton « Filtres »                                                |
| `ListRow`       | ligne de liste : icône, titre, détail, chevron ou élément à droite |
| `KindDot`       | pastille de couleur par type d'objet                              |
| `Button`        | bouton d'action, `primary` pour la version pleine               |
| `StatusMessage` | chargement, erreur ou écran vide, avec action optionnelle         |

La barre d'onglets (`src/components/navBar/navBar.tsx`) utilise les onglets sans interface d'`expo-router/ui` : même rendu sur iOS et Android.

## Ajouter un token

1. Ajouter la clé dans le bon fichier de `abstracts/`.
2. Ne jamais écrire de valeur brute (hex, police, espacement) en dehors de `src/designSystem`.
