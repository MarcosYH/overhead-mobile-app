# Overhead

> « Qu’est-ce qui passe au-dessus de ma tête, là, maintenant ? »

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

| ID | Fonctionnalité | Où |
| --- | --- | --- |
| F1 | Géolocalisation (choix manuel d’une ville si le GPS est refusé) | `sky-context`, écran Infos |
| F2 | Globe 3D : ta position, l’ISS et sa trajectoire, les avions et satellites proches ; fond Plan (Esri gris foncé) ou Satellite (Esri World Imagery), zoom jusqu’aux rues | onglet Globe |
| F3 | Liste « Au-dessus de moi » triée par altitude, filtres, glisser pour rafraîchir | onglet Liste |
| F4 | Fiche détail : mini-globe et orbite, altitude, vitesse, pays, année de lancement | `object/[id]` |
| F5 | Coupe d’altitude du sol à 36 000 km, nombre d’objets par couche | onglet Coupe |
| F6 | Prochains passages de l’ISS (calculés sur le téléphone) | Globe, fiche détail |
| B1 | Mode boussole : flèche vers l’ISS, hauteur et direction | onglet Boussole |
| B2 | Visibilité météo : nuages prévus à l’heure du passage | carte de passage |
| B3 | Notification locale 10 min avant un passage | bouton « Me prévenir » |
| B4 | Favoris enregistrés sur le téléphone | étoile de la fiche, filtre ★ |

## Architecture

Pas de serveur : le téléphone interroge directement 4 API gratuites, puis calcule lui-même la position des satellites.

1. Il lit la position de l’utilisateur (`expo-location`).
2. Il demande à **OpenSky** les avions dans un rayon de 200 km, toutes les 30 s, seulement quand un écran les affiche.
3. Il télécharge une fois par jour les orbites (format **JSON OMM**) sur **CelesTrak** et les met en cache dans AsyncStorage. En cas d’erreur, le cache sert de secours.
4. Il récupère la position en direct de l’ISS sur **wheretheiss.at**, toutes les 5 s quand un écran l’affiche.
5. Il demande à **Open-Meteo** la couverture nuageuse, actuelle et prévue.
6. **satellite.js** (`json2satrec` + SGP4) calcule les positions toutes les 10 s, ainsi que les prochains passages.
7. Le globe (CesiumJS dans une WebView), la liste et la coupe d’altitude affichent le résultat.

```
src/
  app/          Routes Expo Router (fichiers fins qui exportent les écrans)
    (tabs)/     Globe · Liste · Coupe · Boussole (onglets natifs)
    object/     [id] : fiche détail (pile au-dessus des onglets)
    info.tsx    Infos : position, filtres, à propos, crédits
  screens/      GlobeScreen, ListScreen, DetailScreen, AltitudeScreen, CompassScreen, InfoScreen
  components/   ObjectCard, FilterChips, AltitudeScale, PassCard, globe/ (WebView + page CesiumJS)…
  services/     opensky, celestrak, iss, weather, notifications, storage
  context/      SkyContext : position, objets suivis, filtres, favoris, rappels
  hooks/        useNow, useOrientation (boussole), useSkyStatus
  utils/        orbit (satellite.js), geo (distances, zone autour de l’utilisateur), format
```

### Écarts par rapport au cahier des charges

- **Navigation** : on utilise Expo Router, construit sur React Navigation. Les onglets sont des onglets natifs, et la fiche détail est une pile qui reçoit l’`id` de l’objet en paramètre.
- **Globe** : la page CesiumJS est générée dans `components/globe/globe-html.ts` au lieu de `assets/globe.html`. Metro l’intègre directement, sans code de chargement de fichier.
- **satellite.js 6.0.2** : la version 7 embarque un module WebAssembly que Metro ne sait pas empaqueter. La 6.0.2 a la même API (`json2satrec`, `propagate`…).
- **Boussole** : le cap vient de `expo-location` (`watchHeadingAsync`, magnétomètre calibré par le système). L’inclinaison vient de `expo-sensors` (DeviceMotion). Le magnétomètre de `expo-sensors` sert aussi à détecter les interférences.

## Vérifications

```bash
npx expo lint
npx tsc --noEmit
```
