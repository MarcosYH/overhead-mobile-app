export type SatelliteGroup =
  | 'ACTIVE'
  | 'STATIONS'
  | 'VISUAL'
  | 'COSMOS-2251-DEBRIS'
  | 'IRIDIUM-33-DEBRIS'
  | 'FENGYUN-1C-DEBRIS';

const CELESTRAK_ENDPOINT = process.env.EXPO_PUBLIC_CELESTRAK_URL;

export async function queryGroup(group: SatelliteGroup): Promise<unknown> {
  const response = await fetch(`${CELESTRAK_ENDPOINT}?GROUP=${group}&FORMAT=JSON`).catch(() => {
    throw new Error('Connexion à CelesTrak impossible. Vérifie ta connexion internet.');
  });
  if (!response.ok) throw new Error(`CelesTrak (${group}) a répondu avec le statut ${response.status}.`);
  return response.json().catch(() => {
    throw new Error('Réponse CelesTrak illisible.');
  });
}
