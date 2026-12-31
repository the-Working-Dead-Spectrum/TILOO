export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? `${hours} h ${String(minutes).padStart(2, '0')}` : `${minutes} min`;
}

export function formatDateTime(value?: string): string {
  return value ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'jamais';
}

export function formatDay(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function describeRequest(r: { type: string; minutes: number | null; targetApp: string | null; targetUrl: string | null; note: string | null }): string {
  const object = r.type === 'TIME' ? `${r.minutes} minutes de plus`
    : r.type === 'APP' ? `Accès à l’application ${r.targetApp}`
    : `Accès au site ${r.targetUrl}`;
  return r.note ? `${object} : ${r.note}` : object;
}
