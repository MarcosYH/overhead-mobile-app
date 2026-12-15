const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export function countdownParts(net: number, now: number) {
  const remaining = Math.max(0, net - now);
  const days = Math.floor(remaining / DAY_MS);
  const hours = Math.floor((remaining % DAY_MS) / HOUR_MS);
  return [
    { value: pad(days), label: days > 1 ? 'jours' : 'jour' },
    { value: pad(hours), label: hours > 1 ? 'heures' : 'heure' },
    { value: pad(Math.floor((remaining % HOUR_MS) / MINUTE_MS)), label: 'min' },
  ];
}

export function formatLaunchDelay(net: number, now: number) {
  const remaining = net - now;
  if (remaining <= 0) return 'en cours';
  if (remaining >= 2 * DAY_MS) return `dans ${Math.floor(remaining / DAY_MS)} j`;
  if (remaining >= HOUR_MS) return `dans ${Math.floor(remaining / HOUR_MS)} h`;
  return `dans ${Math.ceil(remaining / MINUTE_MS)} min`;
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}
