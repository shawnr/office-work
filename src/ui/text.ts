export function amount(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: n < 100 ? 1 : 0 });
}

export function duration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return minutes % 60 ? `${hours} hr ${minutes % 60} min` : `${hours} hr`;
}
