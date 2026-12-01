// Independent seeded streams keep the scenery stable when effects consume randomness.
export function createRandom(seed) {
 let value = seed | 0;
 return () => { value = Math.imul(value, 1664525) + 1013904223 | 0; return (value >>> 0) / 4294967296; };
}
export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
