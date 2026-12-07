import test from 'node:test';
import assert from 'node:assert/strict';
import { newStory, interact, choose, hint, objective, ITEMS, rememberedKindness } from '../game/src/story.js';
import { SCENES } from '../game/src/scenes.js';

function use(s, item, target) { assert(s.inventory.includes(item), `missing ${item}`); s.selected = item; interact(s, target); }
function click(s, id) { s.selected = null; interact(s, id); }
function getFlame(s) { use(s, 'taper', 'oven'); }
function getKey(s) { click(s, 'oda'); choose(s, 'bun'); use(s, 'bun', 'barnaby'); use(s, 'oil', 'crank'); click(s, 'crank'); }
function getMoon(s) { click(s, 'go-harbour'); use(s, 'flame', 'lantern'); click(s, 'wren'); click(s, 'go-square'); use(s, 'net', 'well'); }

test('the moon can be rescued before the clock key without a softlock', () => {
  const s = newStory(); getFlame(s); getMoon(s);
  click(s, 'go-tower'); use(s, 'moon', 'hatch'); assert.equal(s.ending, false);
  click(s, 'go-square'); getKey(s); click(s, 'go-tower'); use(s, 'key', 'clock'); use(s, 'moon', 'hatch');
  assert.equal(s.ending, true);
});
test('the clock can be wound before rescuing the moon', () => {
  const s = newStory(); getKey(s); click(s, 'go-tower'); use(s, 'key', 'clock');
  click(s, 'go-square'); getFlame(s); getMoon(s); click(s, 'go-tower'); use(s, 'moon', 'hatch');
  assert.equal(s.ending, true);
});
test('the persistent goal follows missing prerequisites when the moon is rescued first', () => {
  const s = newStory(); getFlame(s); getMoon(s);
  assert(!s.inventory.includes('key'));
  assert.match(objective(s), /supper/);
  click(s, 'oda'); choose(s, 'bun'); use(s, 'bun', 'barnaby');
  assert.match(objective(s), /crank/);
  const restored = JSON.parse(JSON.stringify(s));
  assert.equal(objective(restored), objective(s));
  use(restored, 'oil', 'crank'); click(restored, 'crank');
  assert.match(objective(restored), /Wind the tower clock/);
  click(restored, 'go-tower'); use(restored, 'key', 'clock');
  assert.match(objective(restored), /Return the moon/);
  use(restored, 'moon', 'hatch');
  assert.equal(restored.ending, true);
});
test('wrong item combinations never consume an inventory object', () => {
  const targets = ['oda', 'well', 'crank', 'barnaby', 'lantern', 'nets', 'clock', 'hatch'];
  for (const target of targets) {
    const s = newStory(); const before = [...s.inventory]; use(s, 'taper', target);
    assert.deepEqual(s.inventory, before); assert.equal(s.ending, false);
  }
});
test('repeating conversations never duplicates or restores used rewards', () => {
  const s = newStory(); click(s, 'oda'); choose(s, 'bun'); choose(s, 'bun');
  assert.equal(s.inventory.filter(i => i === 'bun').length, 1);
  use(s, 'bun', 'barnaby'); click(s, 'oda'); choose(s, 'bun'); assert(!s.inventory.includes('bun'));
  getFlame(s); click(s, 'go-harbour'); use(s, 'flame', 'lantern'); click(s, 'wren'); click(s, 'wren');
  assert.equal(s.inventory.filter(i => i === 'net').length, 1);
});
test('hints handle a nonlinear solve and do not alter puzzle state', () => {
  const s = newStory(); getFlame(s); getMoon(s);
  const inventory = [...s.inventory], flags = { ...s.flags };
  hint(s); assert.match(s.line, /Oda/); assert.deepEqual(s.inventory, inventory); assert.deepEqual(s.flags, flags);
});
test('Barnaby remembers the delivered supper across visits and saved state', () => {
  const s = newStory(); click(s, 'barnaby'); assert.match(s.line, /empty stomach/);
  click(s, 'oda'); choose(s, 'bun'); use(s, 'bun', 'barnaby');
  click(s, 'go-harbour'); click(s, 'go-square'); click(s, 'barnaby');
  assert.match(s.line, /You brought my supper.*I remember/);
  assert.match(s.line, /oil will free it/);
  const restored = JSON.parse(JSON.stringify(s));
  use(restored, 'oil', 'crank'); click(restored, 'barnaby');
  assert.match(restored.line, /You brought my supper.*I remember/);
  assert.doesNotMatch(restored.line, /oil will free it/);
  assert.equal(restored.inventory.includes('bun'), false);
});
test('all earned items have usable descriptions and an icon', () => {
  const s = newStory(); getFlame(s); getKey(s); getMoon(s);
  for (const id of s.inventory) { assert(ITEMS[id].clue.length > 20); assert(ITEMS[id].icon); }
  assert.equal(new Set(s.inventory).size, s.inventory.length);
});
test('memory cues follow the actual speaker and earned kindness, including reload', () => {
  const s = newStory();
  for (const person of ['barnaby', 'wren', 'tamsin']) {
    click(s, person); assert.equal(rememberedKindness(s), '');
  }
  getKey(s); click(s, 'barnaby');
  assert.equal(rememberedKindness(s), 'Remembers: you brought supper');
  choose(s, 'bucket');
  assert.equal(rememberedKindness(s), 'Remembers: you brought supper');
  getFlame(s); click(s, 'go-harbour'); use(s, 'flame', 'lantern'); click(s, 'wren');
  assert.equal(rememberedKindness(s), 'Remembers: you lit her lantern');
  const restored = JSON.parse(JSON.stringify(s));
  assert.equal(rememberedKindness(restored), rememberedKindness(s));
  click(restored, 'go-tower'); use(restored, 'key', 'clock');
  assert.equal(rememberedKindness(restored), 'Remembers: you returned her key');
  hint(restored); assert.equal(rememberedKindness(restored), '');
  assert.equal(rememberedKindness(newStory()), '');
});

function finishNight() {
  const s = newStory(); getKey(s); getFlame(s); getMoon(s);
  click(s, 'go-tower'); use(s, 'key', 'clock'); use(s, 'moon', 'hatch');
  assert.equal(s.ending, true);
  return s;
}
function puzzleState(s) {
  return structuredClone({ inventory: s.inventory, flags: s.flags, solved: s.solved, notes: s.notes, ending: s.ending });
}
test('every afterglow hotspot answers without changing the completed puzzle', () => {
  const s = finishNight(), completed = puzzleState(s);
  for (const [scene, data] of Object.entries(SCENES)) {
    click(s, `go-${scene}`);
    assert.doesNotMatch(s.line, /well is keeping|holding its breath|one minute for hours/);
    for (const spot of data.spots.filter(spot => !spot.exit)) {
      s.line = '';
      click(s, spot.id);
      assert(s.line.length > 30, `${spot.id} must still answer`);
      assert.deepEqual(puzzleState(s), completed);
      const choices = [...s.choices];
      for (const choice of choices) {
        const before = s.line;
        choose(s, choice.id);
        assert.notEqual(s.line, before, `${spot.id} must have a real reply`);
        assert.equal(s.choices.length, 0);
        assert.deepEqual(puzzleState(s), completed);
      }
    }
  }
});
test('afterglow survives saved state, rejects stale rewards and preserves selected items', () => {
  const s = JSON.parse(JSON.stringify(finishNight())), completed = puzzleState(s);
  for (const person of ['oda', 'barnaby', 'wren', 'tamsin']) {
    click(s, person);
    assert.equal(s.choices[0].id, `after-${person}`);
    if (person !== 'oda') assert.match(rememberedKindness(s), /^Remembers:/);
    const before = s.line;
    choose(s, 'bun');
    assert.equal(s.line, before);
    assert.deepEqual(puzzleState(s), completed);
  }
  for (const data of Object.values(SCENES)) {
    for (const spot of data.spots.filter(spot => !spot.exit)) {
      use(s, 'flame', spot.id);
      assert.match(s.line, /No more repairs tonight/);
      assert.deepEqual(puzzleState(s), completed);
    }
  }
  hint(s);
  assert.match(s.line, /moon is home/);
  assert.doesNotMatch(s.line, /Use the moon/);
  assert.deepEqual(puzzleState(s), completed);
  const fresh = newStory(); click(fresh, 'oda');
  assert.equal(fresh.choices[0].id, 'bun');
  hint(fresh); assert.match(fresh.line, /wax taper/);
});
