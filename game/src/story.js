// All puzzle rules and remembered conversations; no rendering or browser dependencies.
export const ITEMS = {
  taper: { name: 'Wax taper', clue: 'A lamplighter never leaves home without a little tomorrow.', icon: 'taper' },
  flame: { name: 'Living flame', clue: 'Oda’s oven has given me a flame. The harbour lantern needs it.', icon: 'flame' },
  oil: { name: 'Lamp oil', clue: 'For stubborn machinery as well as stubborn darkness.', icon: 'oil' },
  bun: { name: 'Warm bun', clue: 'Oda’s last currant bun. Barnaby has not had his supper.', icon: 'bun' },
  key: { name: 'Clock key', clue: 'The brass key from the bucket fits the tower clock.', icon: 'key' },
  net: { name: 'Silver net', clue: 'Wren’s fine mesh catches things too delicate for a bucket.', icon: 'net' },
  moon: { name: 'The moon', clue: 'Small as a plum, heavy as a promise. Return it through the tower hatch.', icon: 'moon' },
};
export function newStory() {
  return { scene: 'square', inventory: ['taper', 'oil'], flags: {}, selected: null,
    speaker: 'NELL', line: 'The moon fell into our well. Somebody ought to fetch it. I suppose somebody is me.',
    choices: [], notes: ['The moon is in the well. A bucket would bruise it.'], solved: 0, ending: false };
}
export function say(s, speaker, line, choices = []) {
  s.speaker = speaker; s.line = line; s.choices = choices;
}
export function rememberedKindness(s) {
  const who = s.speaker.split(' · ')[0];
  if (who === 'BARNABY' && s.flags.barnabyFed) return 'Remembers: you brought supper';
  if (who === 'WREN' && s.flags.wrenLit) return 'Remembers: you lit her lantern';
  if (who === 'TAMSIN' && s.flags.clockWound) return 'Remembers: you returned her key';
  return '';
}
function note(s, text) { if (!s.notes.includes(text)) s.notes.push(text); }
function earn(s, flag, text) { if (!s.flags[flag]) { s.flags[flag] = true; s.solved++; note(s, text); } }
function replace(s, old, item) { s.inventory = s.inventory.filter(i => i !== old); if (item && !s.inventory.includes(item)) s.inventory.push(item); s.selected = null; }
export function objective(s) {
  if (s.ending) return 'Every light has someone behind it.';
  if (s.flags.moonCaught && s.flags.clockWound) return 'Return the moon through the roof hatch.';
  if (s.flags.moonCaught && s.flags.keyFound) return 'Wind the tower clock with its key.';
  if (s.flags.netGiven && !s.flags.moonCaught) return 'Catch the moon gently with Wren’s net.';
  if (!s.flags.flameLit) return 'Find a flame that can brave the harbour wind.';
  if (!s.flags.barnabyFed) return 'A warm supper might soften the well-keeper.';
  if (!s.flags.keyFound) return 'Free the rusty crank. Something lies in the bucket.';
  return 'Bring light to Wren at the harbour.';
}
export function hint(s) {
  if (s.ending) {
    say(s, 'A SMALL NUDGE', 'The moon is home. Nothing left to mend tonight — visit your neighbours and see what tomorrow holds.');
    return;
  }
  const text = !s.flags.flameLit ? 'Select the wax taper below, then click the glowing bakery oven.'
    : !s.flags.bunGiven ? 'Talk to Oda and ask about her last bun.'
    : !s.flags.barnabyFed ? 'Give the warm bun to Barnaby. He has been guarding the well all evening.'
    : !s.flags.crankOiled ? 'Use lamp oil on the rusty crank at the right of the well roof.'
    : !s.flags.keyFound ? 'Click the freed crank with no item selected to lift the bucket.'
    : !s.flags.wrenLit ? 'Visit the harbour. Use the living flame on the dark lantern.'
    : !s.flags.netGiven ? 'Talk to Wren again. Now she can see her stitches.'
    : !s.flags.moonCaught ? 'Back in the square, use the silver net on the moonlit well.'
    : !s.flags.clockWound ? 'At the clocktower, use the brass clock key on the clock’s centre.'
    : 'Use the moon on the open roof hatch. Midnight is waiting for you.';
  say(s, 'A SMALL NUDGE', text);
}
export function talk(s, who) {
  s.selected = null;
  if (s.ending) {
    const goodbye = GOODNIGHTS[who];
    if (goodbye) say(s, goodbye.speaker, goodbye.line, [{ id: `after-${who}`, text: goodbye.question }]);
    return;
  }
  if (who === 'oda') {
    say(s, 'ODA · THE BAKER', s.flags.bunGiven ? 'I saved the last bun for Barnaby. Did he pretend not to be pleased?' : 'No moon, no rising tide. No rising tide, no flour boat. Even bread needs the sky.',
      [{ id: 'bun', text: s.flags.bunGiven ? 'About that bun…' : 'May I take your last bun?' }, { id: 'oven', text: 'Could I borrow a flame?' }]);
  } else if (who === 'barnaby') {
    const thanks = s.flags.crankOiled ? 'You brought my supper, Nell. I remember. Take what you need from the well.' : 'You brought my supper, Nell. I remember. The crank is yours — a drop of oil will free it.';
    say(s, 'BARNABY · WELL-KEEPER', s.flags.barnabyFed ? thanks : 'Nobody touches this crank on an empty stomach. Mine, I mean. Been here since supper.',
      [{ id: 'moonstory', text: 'How did the moon fall?' }, { id: 'bucket', text: 'What is in the bucket?' }]);
  } else if (who === 'wren') {
    if (s.flags.wrenLit && !s.flags.netGiven) {
      earn(s, 'netGiven', 'A kindness returned: Wren lent me her silver net.'); s.inventory.push('net');
      say(s, 'WREN · NET-MENDER', 'You lit my lantern. I remember small kindnesses. Take my silver net — catch the moon, not its reflection.');
    } else say(s, 'WREN · NET-MENDER', s.flags.netGiven ? 'Still burning, your little light. When the tide comes home, I’ll tell it who to thank.' : 'My fingers know the knots, but my eyes need a lantern. A bucket cannot hold moonlight. A silver net can.',
      [{ id: 'tide', text: 'Does the sea miss the moon?' }]);
  } else if (who === 'tamsin') {
    say(s, 'TAMSIN · CLOCK-KEEPER', s.flags.clockWound ? 'You found my key! Midnight can finally begin. The hatch is the shortest road to the sky.' : 'The clock stopped when I dropped its key down the well. The sky waits for midnight — even the moon must keep an appointment.',
      [{ id: 'midnight', text: 'How do I send the moon home?' }]);
  }
}
export function choose(s, id) {
  if (s.ending) {
    const goodbye = GOODNIGHTS[id.slice(6)];
    if (id.startsWith('after-') && goodbye && s.choices.some(choice => choice.id === id)) {
      say(s, goodbye.speaker, goodbye.reply);
    }
    return;
  }
  if (id === 'bun') {
    if (!s.flags.bunGiven) { s.flags.bunGiven = true; s.inventory.push('bun'); note(s, 'Oda’s last bun is for Barnaby.'); }
    say(s, 'ODA', 'For Barnaby. He always says he isn’t hungry when he is. Tell him I put extra currants in.');
  } else if (id === 'oven') say(s, 'ODA', 'Take a flame from the oven with your taper. Fire is the one thing you can give away and still keep.');
  else if (id === 'moonstory') say(s, 'BARNABY', s.flags.moonCaught ? 'You really did it. A whole sky, rescued with a fishing net.' : 'It leaned down to admire itself. Vanity, Nell. Or loneliness. Hard to tell at that distance.');
  else if (id === 'bucket') say(s, 'BARNABY', 'Tamsin dropped something brass in there. The crank seized trying to fetch it. A drop of oil would do.');
  else if (id === 'tide') say(s, 'WREN', 'The sea has forgotten how to breathe. I mended every net while I waited. Now I’m mending the same one twice.');
  else if (id === 'midnight') say(s, 'TAMSIN', 'Wind the clock with its brass key. Then lift the moon through the open hatch. A lamplighter’s pole is just long enough.');
}
export function interact(s, id) {
  const item = s.selected;
  if (id.startsWith('go-')) {
    s.scene = id.slice(3); s.selected = null; s.choices = [];
    if (s.ending) {
      say(s, 'NELL', {
        square: 'The moon is back in the sky. The well has only our reflections to look after now.',
        harbour: 'Moonlight on the water again. The sea has remembered how to breathe.',
        tower: 'Midnight came and went. The clock is keeping ordinary, wonderful time.',
      }[s.scene]);
      return 'travel';
    }
    say(s, 'NELL', { square: 'The well is keeping a piece of the sky.', harbour: s.flags.wrenLit ? 'A small flame. A whole harbour less alone.' : 'The sea is holding its breath.', tower: 'One minute to midnight. It has been one minute for hours.' }[s.scene]);
    return 'travel';
  }
  if (s.ending) {
    if (item) {
      say(s, 'NELL', 'No more repairs tonight. I can put this away and say goodnight to the people who helped.');
      return;
    }
    if (GOODNIGHTS[id]) { talk(s, id); return 'talk'; }
    const lines = {
      oven: 'Oda is baking for the morning boat. Tomorrow already smells of bread.',
      well: 'Just water and a reflection. The real moon has a whole sky to wander in.',
      crank: 'It turns easily now. Tomorrow it will lift water, not lost keys.',
      lamp: s.flags.lampSquareLit ? 'My little flame is still here. The moon has company tonight.' : 'A quiet lamp beneath the moon. My next round can wait until tomorrow.',
      lantern: 'Wren’s lantern is still burning. A small kindness, keeping its watch.',
      boat: 'The Plover has a silver road home now. Wren is ready for the morning tide.',
      nets: 'No moon tangled in these nets. Just tomorrow’s work, neatly mended.',
      clock: 'Tick. Tomorrow. Tock. Tomorrow. No more waiting for a missing key.',
      hatch: 'The moon is home beyond the hatch. Some doors are meant for letting things go.',
    };
    say(s, 'NELL', lines[id] || 'A quiet corner of a town that can dream again.');
    return;
  }
  if (item === 'taper' && id === 'oven') {
    replace(s, 'taper', 'flame'); earn(s, 'flameLit', 'Oda’s oven lit my taper. Wren needs a flame.');
    say(s, 'NELL', 'A little tomorrow, borrowed from tonight’s bread.'); return 'success';
  }
  if (item === 'bun' && id === 'barnaby') {
    replace(s, 'bun'); earn(s, 'barnabyFed', 'Barnaby let me use the crank. Its axle needs oil.');
    say(s, 'BARNABY', 'Extra currants. She remembered! Go on, then. The crank is yours. You’ll need oil for that rust.'); return 'success';
  }
  if (item === 'oil' && id === 'crank') {
    if (!s.flags.barnabyFed) { say(s, 'BARNABY', 'Supper first, machinery second. Ask Oda. She understands these things.'); return; }
    replace(s, 'oil'); earn(s, 'crankOiled', 'The crank turns freely now.');
    say(s, 'NELL', 'There. Even old iron remembers how to move. Now to turn the crank.'); return 'success';
  }
  if (item === 'flame' && (id === 'lantern' || id === 'lamp')) {
    const flag = id === 'lantern' ? 'wrenLit' : 'lampSquareLit';
    if (!s.flags[flag]) { s.flags[flag] = true; note(s, id === 'lantern' ? 'Wren can see her stitches now. Speak to her.' : 'The square’s lamp burns again.'); }
    s.selected = null; say(s, 'NELL', id === 'lantern' ? 'There you are, Wren. Enough light for one more knot.' : 'One lamp at a time. That is how we put a town back together.'); return 'success';
  }
  if (item === 'net' && id === 'well') {
    replace(s, 'net', 'moon'); earn(s, 'moonCaught', 'The moon is safe in my net. Tamsin knows the way home.');
    say(s, 'NELL', 'Got you. Cold as a plum, bright as a secret. Let’s get you back where you belong.'); return 'success';
  }
  if (item === 'key' && id === 'clock') {
    replace(s, 'key'); earn(s, 'clockWound', 'Midnight is moving again. The roof hatch leads to the sky.');
    say(s, 'TAMSIN', 'Listen! The first tick of tomorrow. Bring your little moon to the hatch.'); return 'success';
  }
  if (item === 'moon' && id === 'hatch') {
    if (!s.flags.clockWound) { say(s, 'NELL', 'The sky is closed until midnight. I need to wind the clock first.'); return; }
    replace(s, 'moon'); earn(s, 'moonReturned', 'The moon is home. The tide, the bread and tomorrow can begin.'); s.ending = true;
    say(s, 'NELL', 'There. Not every light belongs to us. Some we only look after for a while.'); return 'ending';
  }
  if (item) { say(s, 'NELL', `${ITEMS[item].name} won’t help here. ${ITEMS[item].clue}`); return; }
  if (['oda', 'barnaby', 'wren', 'tamsin'].includes(id)) { talk(s, id); return 'talk'; }
  if (id === 'crank') {
    if (!s.flags.barnabyFed) say(s, 'BARNABY', 'Hands off until I’ve eaten. A man cannot guard the moon on an empty stomach.');
    else if (!s.flags.crankOiled) say(s, 'NELL', 'Rust has its teeth in the axle. My lamp oil should loosen it.');
    else if (!s.flags.keyFound) { s.inventory.push('key'); earn(s, 'keyFound', 'A brass clock key came up in the bucket.'); say(s, 'NELL', 'A brass key! Tamsin’s initials. The moon will need something gentler than this bucket.'); return 'success'; }
    else say(s, 'NELL', 'Only water now. The key is safe, and the moon needs a silver net.');
  } else {
    const lines = { oven: 'Oda’s oven is the warmest thing left in town. My wax taper could borrow a flame.', well: s.flags.moonCaught ? 'Only an ordinary reflection now. It looks rather relieved.' : 'The moon is caught between two stones. A bucket would bruise it. I need something soft and silver.', lamp: 'A lamplighter ought to mind her own lamps. A flame would do it.', lantern: s.flags.wrenLit ? 'Wren’s light is burning steadily.' : 'An unlit lantern. Wren cannot finish her net in this dark.', boat: 'Plover. She is waiting for the tide to remember her.', nets: 'Fine silver thread. Wren could lend me a net, if she could see to finish it.', clock: s.flags.clockWound ? 'Tick. Tomorrow. Tock. Tomorrow.' : 'One minute to midnight. A keyhole waits at the centre.', hatch: 'The sky is just outside. A long pole could lift a small moon through here.' };
    say(s, 'NELL', lines[id] || 'A quiet corner of a very strange night.');
  }
}

const GOODNIGHTS = {
  oda: {
    speaker: 'ODA · THE BAKER',
    line: 'You took my bun to Barnaby and brought back the moon. I call that a fair trade, Nell.',
    question: 'And tomorrow’s bread?',
    reply: 'The flour boat will come with the tide. I’ll bake two extra buns. You can sit with him this time.',
  },
  barnaby: {
    speaker: 'BARNABY · WELL-KEEPER',
    line: 'You brought supper before you asked for the sky. I’ll remember that longer than the moon.',
    question: 'Will you go home now?',
    reply: 'In a minute. Oda’s window is still lit. I ought to thank her for those extra currants.',
  },
  wren: {
    speaker: 'WREN · NET-MENDER',
    line: 'You lit my lantern; my net helped you lift the moon. Look — now the whole sea has a light.',
    question: 'Does the sea remember?',
    reply: 'Every knot remembers the hands that tied it. Tomorrow I’ll tell the Plover’s crew about yours.',
  },
  tamsin: {
    speaker: 'TAMSIN · CLOCK-KEEPER',
    line: 'You returned my key, then the moon. Listen: tomorrow has finally found its way into town.',
    question: 'What will you do tomorrow?',
    reply: 'Be late for breakfast. For once, this clock can look after itself. Come down with me, Nell.',
  },
};
