export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function minutesFromHHMM(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function minutesFromDate(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function asDate(iso: string) {
  return new Date(iso);
}

export function formatHHMM(date: Date) {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
