/** Highlight colors to choose from, spread around the color wheel. */
const CANDIDATES = ["#f0524f", "#f28c28", "#e3c21f", "#5fbf45", "#22b8a6", "#3b9cf0", "#8f6bf2", "#e557b5"];

export function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const degrees = (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI;
  return (degrees + 360) % 360;
}

export function hueDistance(a: string, b: string): number {
  const gap = Math.abs(hue(a) - hue(b));
  return Math.min(gap, 360 - gap);
}

/** Picks colors as far as possible from the opening tints and from each other. */
export function fixColors(taken: string[], count: number): string[] {
  const picked: string[] = [];
  while (picked.length < count) {
    const room = (color: string) => Math.min(...[...taken, ...picked].map((other) => hueDistance(color, other)));
    picked.push(CANDIDATES.reduce((best, color) => (room(color) > room(best) ? color : best)));
  }
  return picked;
}
