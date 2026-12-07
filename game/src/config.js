// Shared numbers: the logical screen, the layout of the interface bands, timings and the palette.
// Everything is drawn in a 1280x800 logical frame that is scaled to fit the window.

export const VIEW = { width: 1280, height: 800 };

/** The inventory strip along the bottom edge and the dialogue box above it. */
export const STRIP = { y: 694, height: 106, slot: 84, gap: 12, x: 300 };
export const DIALOGUE = { x: 150, y: 548, width: 980, height: 128 };

/** Walking speed in logical pixels a second, and how near counts as "arrived". */
export const WALK = { speed: 360, reach: 6, runFactor: 2.2 };

/** How fast dialogue text types out, in characters a second (a click shows it all at once). */
export const TEXT = { cps: 90, holdMin: 1.4, holdPerChar: 0.035 };

export const FONT = {
  serif: 'Georgia, "DejaVu Serif", "Times New Roman", serif',
  hand: '"Trebuchet MS", "DejaVu Sans", Arial, sans-serif',
};

export const PALETTE = {
  night: '#141a33',
  dusk: '#2b2c5a',
  violet: '#4a3a72',
  lamp: '#ffc35a',
  ember: '#ff8a3d',
  silver: '#dff1ff',
  moon: '#f4f7ff',
  ink: '#0b0d18',
  paper: '#f3e6c8',
  rust: '#a8552e',
  sea: '#1c3550',
  stone: '#6f6a83',
  moss: '#45604f',
};
