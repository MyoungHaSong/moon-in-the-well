// Names reflect the same remembered actions as the paintings and puzzle rules.
export function hotspotLabel(spot, story) {
  const f = story.flags;
  if (spot.id === 'crank' && f.crankOiled) return 'Freed crank';
  if (spot.id === 'well' && f.moonCaught) return 'Quiet well';
  if (spot.id === 'lamp' && f.lampSquareLit) return 'Relit street lamp';
  if (spot.id === 'lantern' && f.wrenLit) return 'Lit lantern';
  if (spot.id === 'clock' && f.clockWound) return 'Ticking clock';
  return spot.label;
}

// Hotspots are visible, keyboard-focusable buttons anchored to the painted objects.
export const SCENES = {
  square: {
    title: 'Lamplight Square', subtitle: 'A moon in the well. A town holding its breath.',
    afterTitle: 'Lamplight Square', afterSubtitle: 'A moon in the sky. Bread for the morning.',
    actors: [['oda', 303, 587, 0.91], ['barnaby', 874, 592, 1.02]],
    spots: [
      { id: 'oven', label: 'Bakery oven', verb: 'Look at', x: 185, y: 521, w: 122, h: 50, lx: 115, ly: 476 },
      { id: 'oda', label: 'Oda the baker', verb: 'Talk to', x: 270, y: 410, w: 88, h: 160, lx: 230, ly: 382 },
      { id: 'well', label: 'Moonlit well', verb: 'Look into', x: 548, y: 437, w: 190, h: 126, lx: 551, ly: 520 },
      { id: 'crank', label: 'Rusty crank', verb: 'Turn', x: 740, y: 320, w: 90, h: 74, lx: 756, ly: 285 },
      { id: 'barnaby', label: 'Barnaby', verb: 'Talk to', x: 828, y: 414, w: 106, h: 156, lx: 836, ly: 382 },
      { id: 'lamp', label: 'Street lamp', verb: 'Look at', x: 431, y: 340, w: 45, h: 82, lx: 372, ly: 310 },
      { id: 'go-harbour', label: 'Harbour steps', verb: 'Walk to', x: 28, y: 552, w: 228, h: 36, lx: 28, ly: 552, exit: true },
      { id: 'go-tower', label: 'Clocktower', verb: 'Walk to', x: 1042, y: 522, w: 218, h: 58, lx: 1050, ly: 552, exit: true },
    ],
  },
  harbour: {
    title: 'The Harbour Steps', subtitle: 'The sea has forgotten how to breathe.',
    afterTitle: 'The Harbour Steps', afterSubtitle: 'The sea remembers. The lantern keeps its watch.',
    actors: [['wren', 481, 590, 1.1]],
    spots: [
      { id: 'wren', label: 'Wren, net-mender', verb: 'Talk to', x: 413, y: 400, w: 130, h: 170, lx: 364, ly: 372 },
      { id: 'lantern', label: 'Wren’s lantern', verb: 'Look at', x: 637, y: 398, w: 59, h: 85, lx: 630, ly: 340 },
      { id: 'nets', label: 'Silver nets', verb: 'Examine', x: 95, y: 360, w: 240, h: 150, lx: 137, ly: 326 },
      { id: 'boat', label: 'The Plover', verb: 'Examine', x: 820, y: 420, w: 300, h: 94, lx: 906, ly: 385 },
      { id: 'go-square', label: 'Lamplight Square', verb: 'Walk to', x: 1000, y: 545, w: 250, h: 42, lx: 1000, ly: 545, exit: true },
    ],
  },
  tower: {
    title: 'One Minute to Midnight', subtitle: 'Some things cannot begin until you let them go.',
    afterTitle: 'The First Minute of Tomorrow', afterSubtitle: 'The moon is home. The clock keeps going.',
    actors: [['tamsin', 1000, 590, 1.08]],
    spots: [
      { id: 'hatch', label: 'Roof hatch', verb: 'Look through', x: 70, y: 180, w: 200, h: 285, lx: 94, ly: 486 },
      { id: 'clock', label: 'Clock & keyhole', verb: 'Examine', x: 561, y: 240, w: 200, h: 140, lx: 564, ly: 440 },
      { id: 'tamsin', label: 'Keeper Tamsin', verb: 'Talk to', x: 956, y: 410, w: 109, h: 170, lx: 934, ly: 384 },
      { id: 'go-square', label: 'Down to the square', verb: 'Walk to', x: 30, y: 547, w: 280, h: 39, lx: 30, ly: 547, exit: true },
    ],
  },
};
