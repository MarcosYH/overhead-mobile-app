<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logoDark.svg">
  <img src="docs/images/logoLight.svg" alt="Overhead" width="420">
</picture>

**Qu'est-ce qui passe au-dessus de ma tête ?**

Overhead montre en temps réel les stations spatiales, satellites et débris qui survolent ta position, ainsi que les prochains lancements de fusées.

[![Expo SDK 57](https://img.shields.io/badge/Expo-SDK%2057-000020?logo=expo&logoColor=white)](https://docs.expo.dev/versions/v57.0.0/)
[![React Native 0.86](https://img.shields.io/badge/React%20Native-0.86-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android-lightgrey)](#démarrage-rapide)

[Fonctionnalités](#fonctionnalités) •
[Démarrage rapide](#démarrage-rapide) •
[Architecture](#architecture) •
[Documentation](#documentation) •
[Équipe](#équipe)

</div>

---

## Fonctionnalités

| Écran | Ce qu'il fait |
| --- | --- |
| **Globe** | Globe 3D de la Terre de nuit, centré sur ta position. |
| **Au-dessus** | Liste des objets en orbite triés par prochain passage, filtres par type et par zone, fiche détaillée avec position en direct, prochain passage et paramètres d'orbite. |
| **Lancements** | Les prochains lancements dans le monde avec compte à rebours, filtres par agence et par période. |
| **Profil** | Ta position (ville, coordonnées, altitude), les infos du projet et les crédits. |

Les orbites sont **calculées directement sur le téléphone** à partir des éléments orbitaux publics (modèle SGP4). Aucun compte ni clé d'API n'est nécessaire.

## Démarrage rapide

### Prérequis

- [Node.js](https://nodejs.org) LTS
- [Expo Go](https://expo.dev/go) sur ton téléphone, ou un simulateur iOS / émulateur Android

### Installation

```bash
git clone git@github.com:MarcosYH/overhead-mobile-app.git
cd overhead-mobile-app
npm install
npx expo start
```

Ensuite, scanne le QR code avec Expo Go, ou appuie sur `i` (iOS) / `a` (Android) dans le terminal.

> [!TIP]
> Si ton téléphone n'est pas sur le même réseau Wi-Fi que ton ordinateur, lance `npx expo start --tunnel`.

### Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npx expo start` | Lance le serveur de développement |
| `npx expo lint` | Vérifie le style du code |
| `npx tsc --noEmit` | Vérifie les types TypeScript |
| `npx expo install <paquet>` | Ajoute une dépendance compatible avec le SDK |

## Architecture

```mermaid
flowchart LR
    APIs[(CelesTrak<br/>Launch Library 2)] --> Services[services/]
    GPS[expo-location] --> Hooks
    Services --> Hooks[hooks/ · context/]
    Utils[utils/<br/>calculs d'orbite, filtres, formats] --> Hooks
    Hooks --> Screens[app/<br/>écrans Expo Router]
    DS[designSystem/] --> Components[components/]
    Components --> Screens
```

```
src/
├── app/            # Écrans et layouts (Expo Router : 1 fichier = 1 route)
├── components/     # Composants métier, un dossier par composant
├── context/        # État partagé entre plusieurs écrans
├── data/           # Contenus statiques (textes, crédits)
├── designSystem/   # Tokens (couleurs, polices, espacements) et composants de base
├── hooks/          # Hooks React (horloge, position, chargement des données)
├── services/       # Appels aux API web (*.service.ts)
└── utils/          # Fonctions pures : calculs d'orbite, filtres, formatage
```

### Stack technique

- **[Expo](https://expo.dev) SDK 57** et **React Native 0.86**, avec la nouvelle architecture et Hermes
- **[Expo Router](https://docs.expo.dev/router/introduction/)** pour la navigation (barre d'onglets sur mesure)
- **[satellite.js](https://github.com/shashwatak/satellite-js)** pour la propagation d'orbite SGP4
- **[expo-location](https://docs.expo.dev/versions/latest/sdk/location/)** pour la position de l'utilisateur
- **TypeScript** en mode strict, **ESLint** avec la config Expo

## Sources de données

| Source | Utilisation | Limite |
| --- | --- | --- |
| [CelesTrak](https://celestrak.org) | Éléments orbitaux des stations, satellites visibles et débris | Cache de 24 h dans l'app |
| [Launch Library 2](https://thespacedevs.com/llapi) | Prochains lancements | 15 requêtes / h en accès gratuit, cache de 30 min |

## Documentation

- [Règles de développement](docs/devGuidelines.md) : conventions de nommage, structure, services
- [Design system](docs/designSystem.md) : couleurs, typographie, espacements et composants
- [Données du globe](docs/globeData.md) : source CelesTrak, cache, calcul des positions et filtres

Avant d'ouvrir une pull request, vérifie que `npx expo lint` et `npx tsc --noEmit` passent sans erreur.

## Équipe

Projet réalisé dans le cadre du cours de développement mobile React Native.

| | |
| --- | --- |
| **Samy Sadaoui** | Développement |
| **Raphaël Vasseur** | Développement |
| **Boris Yehouessi** | Développement |

## Crédits

Données orbitales : [CelesTrak](https://celestrak.org) · Lancements : [The Space Devs](https://thespacedevs.com) · Calcul d'orbite : [satellite.js](https://github.com/shashwatak/satellite-js) (MIT)
