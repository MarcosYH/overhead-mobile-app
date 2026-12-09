<div align="center">

<img src="assets/images/overhead.png" alt="Overhead" width="300" />

<p><em>« Qu’est-ce qui passe au-dessus de ma tête, là, maintenant ? »</em></p>

<p>
  <img src="https://img.shields.io/badge/Expo-SDK%2057-000020?logo=expo&logoColor=white" alt="Expo SDK 57" />
  <img src="https://img.shields.io/badge/React%20Native-0.86-61DAFB?logo=react&logoColor=black" alt="React Native 0.86" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/plateformes-iOS%20%7C%20Android-lightgrey" alt="iOS | Android" />
  <img src="https://img.shields.io/badge/licence-MIT-green" alt="Licence MIT" />
</p>

<p>
  <a href="#démarrer">Démarrer</a> ·
  <a href="#fonctionnalités">Fonctionnalités</a> ·
  <a href="#architecture">Architecture</a>
</p>

</div>

---

Application mobile Expo / React Native (Android et iOS) qui montre en temps réel les avions, l’ISS, les satellites et les débris spatiaux au-dessus de l’utilisateur.

Projet de groupe du cours de développement mobile React Native, ISEN Méditerranée : Samy Sadaoui, Raphaël Vasseur, Boris Yehouessi.

## Démarrer

```bash
npm install
cp .env.example .env   # optionnel, voir ci-dessous
npx expo start
```

Ouvre l’app dans **Expo Go** : tous les modules utilisés y sont inclus.

### Variables d’environnement (`.env`, jamais commité)

| Variable | Rôle |
| --- | --- |
| `EXPO_PUBLIC_OPENSKY_CLIENT_ID` / `EXPO_PUBLIC_OPENSKY_CLIENT_SECRET` | Client API OpenSky (OAuth2). Sans eux, l’accès est anonyme : 400 crédits par jour au lieu de 4 000. |

Les variables `EXPO_PUBLIC_*` sont intégrées au bundle de l’app. Elles restent hors du dépôt Git, mais pas hors de l’app publiée.

## Fonctionnalités

- **Globe 3D** : ta position, l’ISS et son orbite, les avions et satellites autour de toi.
- **Au-dessus de moi** : tout ce qui passe au-dessus, trié par altitude et filtrable.
- **Fiche détail** : altitude, vitesse, origine, trajet des vols.
- **Passages de l’ISS** : les prochains passages, la météo prévue et un rappel 10 min avant.
- **Lancements** : les prochains décollages de fusées.
- **Favoris** : garde les objets que tu suis.

## Architecture

Pas de serveur : le téléphone interroge directement 6 API gratuites, puis calcule lui-même la position des satellites.

<p align="center">
  <img src="docs/architecture.svg" alt="Architecture d’Overhead : app → components / design-system → hooks / context → lib / services → utils / data / types" width="100%" />
</p>

## Vérifications

```bash
npx expo lint
npx tsc --noEmit
```
