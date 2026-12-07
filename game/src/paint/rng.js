// A small seeded random source, so every painted background comes out the same on every load.

/** mulberry32: returns a function giving floats in [0, 1) from a 32-bit seed. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [lo, hi) from `rand`. */
export function between(rand, lo, hi) {
  return lo + (hi - lo) * rand();
}
