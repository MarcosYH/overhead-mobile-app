const numberFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Planes in metres, everything else in km. */
export function formatAltitude(altitudeKm: number): string {
  if (altitudeKm < 30) return `${formatNumber(altitudeKm * 1000)} m`;
  return `${formatNumber(altitudeKm)} km`;
}

export function formatSpeed(speedKmh: number): string {
  return `${formatNumber(speedKmh)} km/h`;
}

export function formatDistance(km: number): string {
  if (km < 10) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${formatNumber(km)} km`;
}

/** 754 000 ms → "12 min", 2h05 → "2 h 05" */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  if (totalMinutes < 1) return "moins d'1 min";
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 24) return `${hours} h ${minutes.toString().padStart(2, '0')}`;
  const days = Math.floor(hours / 24);
  return `${days} j ${hours % 24} h`;
}

/** "il y a 5 s", "il y a 3 min" */
export function formatAgo(timestamp: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000));
  if (seconds < 60) return `il y a ${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `il y a ${hours} h`;
  return `il y a ${Math.round(hours / 24)} j`;
}

const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

/** "aujourd'hui à 21:42", "demain à 05:10", "jeudi 20 novembre à 19:02" */
export function formatPassDate(date: Date, now = new Date()): string {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(date) - startOfDay(now)) / 86400000);
  const time = timeFormat.format(date);
  if (days === 0) return `aujourd'hui à ${time}`;
  if (days === 1) return `demain à ${time}`;
  return `${dayFormat.format(date)} à ${time}`;
}

export function formatTime(date: Date): string {
  return timeFormat.format(date);
}
