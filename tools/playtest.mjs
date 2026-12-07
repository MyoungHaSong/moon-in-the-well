import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire('/home/choo2/.cache/plannet-stats-visible-verify/node_modules/package.json');
const { chromium } = require('playwright');
const root = resolve(import.meta.dirname, '../game');
const out = resolve(import.meta.dirname, '../screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) errors.push(`external request ${r.url()}`); });
  await page.goto(origin); await page.waitForFunction(() => Boolean(window.nellStory));
  await mkdir(out, { recursive: true });
  const state = () => page.evaluate(() => window.nellStory);
  const lightAt = (x, y) => page.evaluate(([x, y]) => {
    const sample = document.createElement('canvas');
    sample.width = sample.height = 1;
    const ctx = sample.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(document.getElementById('painting'), x, y, 1, 1, 0, 0, 1, 1);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    return pixel[0] + pixel[1] + pixel[2];
  }, [x, y]);
  async function layout() {
    const problems = await page.evaluate(() => {
      const issues = [];
      for (const [parent, children] of [['dialogue', '#speaker-line, #words, #choices button'], ['bag', '.item, #bag-title, #controls']]) {
        const box = document.getElementById(parent).getBoundingClientRect();
        for (const child of document.querySelectorAll(children)) {
          const r = child.getBoundingClientRect();
          if (r.top < box.top || r.left < box.left || r.bottom > box.bottom || r.right > box.right) issues.push(`${parent} clips ${child.id || child.textContent}`);
        }
      }
      const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const bagParts = [...document.querySelectorAll('#bag-title, .item, #controls')];
      for (let i = 0; i < bagParts.length; i++) {
        for (const other of bagParts.slice(i + 1)) {
          if (overlaps(bagParts[i].getBoundingClientRect(), other.getBoundingClientRect())) issues.push('inventory controls overlap');
        }
      }
      for (const item of document.querySelectorAll('.item')) {
        const svg = item.querySelector('svg'), name = item.querySelector('span');
        const bounds = svg.getBBox();
        const judgeScale = parseFloat(getComputedStyle(svg).width) / 64 * 0.6;
        if (Math.max(bounds.width, bounds.height) * judgeScale < 20) issues.push(`inventory silhouette too small: ${name.textContent}`);
        if (overlaps(svg.getBoundingClientRect(), name.getBoundingClientRect())) issues.push(`icon covers name: ${name.textContent}`);
        const box = item.getBoundingClientRect();
        for (const child of [svg, name, item.querySelector('kbd')]) {
          const r = child.getBoundingClientRect();
          if (r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom) issues.push(`item clips ${name.textContent}`);
        }
      }
      const dialogue = document.getElementById('dialogue').getBoundingClientRect();
      for (const exit of document.querySelectorAll('.spot.exit')) {
        if (exit.getBoundingClientRect().bottom > dialogue.top) issues.push(`dialogue covers ${exit.id}`);
      }
      const labels = [...document.querySelectorAll('.spot-label')];
      for (let i = 0; i < labels.length; i++) {
        const a = labels[i].getBoundingClientRect();
        for (const other of labels.slice(i + 1)) {
          const b = other.getBoundingClientRect();
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push(`labels overlap: ${labels[i].id}, ${other.id}`);
        }
      }
      for (const el of document.querySelectorAll('#words, #speaker, #memory, #quest-text, .spot-label, .spot.exit, .item span, #choices button, #tools button, #controls')) {
        if (el.hidden) continue;
        if (parseFloat(getComputedStyle(el).fontSize) * 0.6 < 14) issues.push(`judge text too small: ${el.id || el.textContent}`);
      }
      return issues;
    });
    assert.deepEqual(problems, []);
  }
  const click = async id => { await page.locator(`#spot-${id}`).click(); await layout(); };
  const use = async (item, target) => { await page.locator(`[data-item="${item}"]`).click(); await click(target); };
  async function label(id, name, action) {
    assert.equal(await page.locator(`#label-${id}`).textContent(), name);
    assert.equal(await page.locator(`#spot-${id}`).getAttribute('aria-label'), action);
    await page.locator(`#spot-${id}`).hover();
    assert.equal(await page.locator('#action-line').textContent(), action);
  }
  async function shot(name) {
    await page.mouse.move(1268, 790); await page.waitForTimeout(1100);
    await layout();
    let bytes;
    for (let quality = 88; quality >= 40; quality -= 6) {
      bytes = await page.screenshot({ type: 'jpeg', quality });
      if (bytes.length <= 256 * 1024) break;
    }
    assert(bytes.length <= 256 * 1024); await writeFile(resolve(out, name), bytes);
    console.log(`${name}: ${bytes.length} bytes`);
  }
  assert.deepEqual((await state()).inventory, ['taper', 'oil']);
  // A notebook must not let keyboard focus operate the covered scene.
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height });
    await page.locator('#spot-well').focus();
    const beforeBook = await state();
    await page.keyboard.press('j');
    assert.equal(await page.locator('#close-book').evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.locator('#reset').evaluate(el => el === document.activeElement), true, 'backward tab stays inside the notebook');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#close-book').evaluate(el => el === document.activeElement), true);
    await page.locator('#spot-crank').focus();
    assert.equal(await page.locator('#close-book').evaluate(el => el === document.activeElement), true, 'covered hotspots cannot steal modal focus');
    await page.keyboard.press('1');
    await page.keyboard.press('h');
    assert.deepEqual(await state(), beforeBook, 'modal shortcuts cannot alter the covered story');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#spot-well').evaluate(el => el === document.activeElement), true, 'closing returns focus to the invoking hotspot');
    await page.keyboard.press('Enter');
    assert.match((await state()).line, /moon/i);
    await page.keyboard.press('j');
    await page.keyboard.press('j');
    assert.equal(await page.locator('#spot-well').evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('j');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#spot-well').evaluate(el => el === document.activeElement), true);
  }
  // Walking must not leave an old hotspot advertised under an empty cursor.
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height });
    await label('well', 'Moonlit well', 'Look into Moonlit well');
    await page.mouse.click(1080 * width / 1280, 505 * height / 800);
    assert.equal(await page.locator('#action-line').textContent(), 'Click a label to explore', 'leaving a hotspot clears its action while Nell walks');
    await page.keyboard.press('2');
    await label('crank', 'Rusty crank', 'Use Lamp oil on Rusty crank');
    await page.mouse.move(1080 * width / 1280, 505 * height / 800);
    assert.equal(await page.locator('#action-line').textContent(), 'Use Lamp oil on…', 'leaving a hotspot keeps only the selected item prompt');
    await page.locator('#spot-crank').hover();
    await page.keyboard.press('Tab');
    await page.locator('#spot-well').focus();
    await page.keyboard.press('h');
    assert.equal(await page.locator('#action-line').textContent(), 'Use Lamp oil on Moonlit well', 'keyboard focus wins over an idle pointer after refresh');
    await page.keyboard.press('Enter');
    assert.equal((await state()).selected, 'oil', 'an unsuitable use responds without consuming the item');
    await click('go-harbour');
    assert.equal((await state()).scene, 'harbour', 'travel answers without waiting for walking');
    assert.equal((await state()).selected, null);
    await page.keyboard.press('2');
    await label('lantern', 'Wren’s lantern', 'Use Lamp oil on Wren’s lantern');
    await page.mouse.move(1080 * width / 1280, 530 * height / 800);
    assert.equal(await page.locator('#action-line').textContent(), 'Use Lamp oil on…');
    await page.keyboard.press('Escape');
    await click('go-square');
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  assert.equal(await page.locator('#memory').isVisible(), false);
  const firstGoal = await page.locator('#quest-text').textContent();
  await label('crank', 'Rusty crank', 'Turn Rusty crank');
  assert.equal(await page.locator('#quest-text').textContent(), firstGoal, 'hover must not erase the story goal');
  await label('well', 'Moonlit well', 'Look into Moonlit well');
  await click('crank'); assert.match((await state()).line, /empty stomach/);
  await use('oil', 'well'); assert.equal((await state()).inventory.includes('oil'), true);
  await page.keyboard.press('Escape');
  await use('taper', 'oven'); assert.equal((await state()).flags.flameLit, true);
  await click('oda'); await page.locator('[data-choice="bun"]').click();
  await use('bun', 'barnaby'); assert.equal((await state()).flags.barnabyFed, true);
  await use('flame', 'lamp');
  await label('lamp', 'Relit street lamp', 'Look at Relit street lamp');
  await click('barnaby'); assert.match((await state()).line, /You brought my supper.*I remember/);
  assert.equal(await page.locator('#memory').textContent(), 'Remembers: you brought supper');
  assert.match(await page.locator('#quest-text').textContent(), /rusty crank/);
  await page.locator('[data-choice="bucket"]').focus();
  await page.keyboard.press('Enter'); assert.match((await state()).line, /something brass/);
  await click('barnaby');
  assert.equal((await state()).inventory.length, 2);
  // Walk into the clear foreground without dismissing the conversation.
  // This leaves the crank and both characters' silhouettes unobscured.
  await page.mouse.click(1080, 505);
  await shot('01-lamplight-square.jpg');
  const emptySkyLight = await lightAt(930, 118);
  await page.locator('[data-item="oil"]').click();
  await label('crank', 'Rusty crank', 'Use Lamp oil on Rusty crank');
  await page.locator('#spot-crank').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#spot-crank').evaluate(el => el === document.activeElement), true);
  assert.equal(await page.locator('#action-line').textContent(), 'Turn Freed crank');
  await label('crank', 'Freed crank', 'Turn Freed crank');
  await click('crank'); assert.equal((await state()).flags.keyFound, true);
  await click('crank'); assert.equal((await state()).inventory.filter(i => i === 'key').length, 1);
  await click('go-harbour'); await click('wren'); assert.match((await state()).line, /eyes need a lantern/);
  await use('flame', 'lantern');
  await label('lantern', 'Lit lantern', 'Look at Lit lantern');
  await click('wren');
  assert.equal((await state()).flags.netGiven, true); assert.match((await state()).line, /remember small kindnesses/);
  await shot('02-a-kindness-returned.jpg');
  await page.reload(); await page.waitForFunction(() => window.nellStory?.flags.netGiven);
  assert.equal(await page.locator('#memory').textContent(), 'Remembers: you lit her lantern');
  await layout();
  await label('lantern', 'Lit lantern', 'Look at Lit lantern');
  await click('wren'); assert.match((await state()).line, /who to thank/);
  await click('go-square');
  await label('crank', 'Freed crank', 'Turn Freed crank');
  await page.waitForTimeout(100);
  const trappedLight = await lightAt(640, 470);
  await use('net', 'well');
  assert.equal((await state()).flags.moonCaught, true);
  await label('well', 'Quiet well', 'Look into Quiet well');
  await page.waitForTimeout(100);
  assert((await lightAt(640, 470)) < trappedLight * 0.55, 'the well must dim when the moon is lifted out');
  await click('go-tower'); await use('moon', 'hatch'); assert.equal((await state()).ending, false);
  await page.keyboard.press('Escape'); await click('tamsin'); await page.locator('[data-choice="midnight"]').click();
  await shot('03-the-way-home.jpg');
  await use('key', 'clock'); assert.equal((await state()).flags.clockWound, true);
  await label('clock', 'Ticking clock', 'Examine Ticking clock');
  await use('moon', 'hatch'); assert.equal((await state()).ending, true);
  assert.equal(await page.locator('#ending').isVisible(), true);
  const endingState = await state();
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.locator('#afterglow').evaluate(el => el === document.activeElement), true, 'the ending takes focus from the hatch');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.locator('#again').evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#afterglow').evaluate(el => el === document.activeElement), true);
    await page.locator('#spot-hatch').focus();
    assert.equal(await page.locator('#afterglow').evaluate(el => el === document.activeElement), true);
    for (const key of ['1', 'h', 'j']) await page.keyboard.press(key);
    assert.equal(await page.locator('#notebook').isVisible(), false, 'the notebook cannot cover the ending');
    assert.deepEqual(await state(), endingState);
  }
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#ending').isVisible(), false);
  assert.equal(await page.locator('#spot-hatch').evaluate(el => el === document.activeElement), true);
  const puzzle = s => ({ inventory: s.inventory, flags: s.flags, solved: s.solved, notes: s.notes, ending: s.ending });
  const completed = puzzle(await state());
  const visits = [
    ['square', ['oda', 'barnaby'], ['oven', 'well', 'crank', 'lamp'], /moon is back in the sky/],
    ['harbour', ['wren'], ['lantern', 'nets', 'boat'], /sea has remembered/],
    ['square', [], [], /moon is back in the sky/],
    ['tower', ['tamsin'], ['clock', 'hatch'], /ordinary, wonderful time/],
  ];
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height });
    for (const [scene, people, objects, arrival] of visits) {
      await click(`go-${scene}`);
      assert.match((await state()).line, arrival);
      for (const person of people) {
        await click(person);
        assert.equal((await state()).choices[0].id, `after-${person}`);
        const greeting = (await state()).line;
        await page.locator(`[data-choice="after-${person}"]`).focus();
        await page.keyboard.press('Enter'); await layout();
        assert.notEqual((await state()).line, greeting);
        assert.deepEqual(puzzle(await state()), completed);
      }
      for (const object of objects) {
        await click(object);
        assert((await state()).line.length > 30);
        assert.deepEqual(puzzle(await state()), completed);
      }
    }
    await page.keyboard.press('h');
    assert.match((await state()).line, /moon is home/);
    await use('flame', 'hatch');
    assert.match((await state()).line, /No more repairs tonight/);
    assert.deepEqual(puzzle(await state()), completed);
    await page.keyboard.press('Escape');
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await click('tamsin');
  assert.equal(await page.locator('#location h2').textContent(), 'The First Minute of Tomorrow');
  assert.equal(await page.locator('#memory').textContent(), 'Remembers: you returned her key');
  await page.mouse.click(450, 530);
  await click('go-square'); await click('barnaby');
  assert.match(await page.locator('#location p').textContent(), /moon in the sky/);
  assert.equal(await page.locator('#memory').textContent(), 'Remembers: you brought supper');
  await label('well', 'Quiet well', 'Look into Quiet well');
  await page.mouse.click(1080, 505);
  await shot('04-tomorrow-at-last.jpg');
  assert((await lightAt(930, 118)) > emptySkyLight + 300, 'the rescued moon must be visible above the square');
  assert((await lightAt(640, 470)) < trappedLight * 0.55, 'the ending must leave the well dark');
  assert.deepEqual(puzzle(await state()), completed);
  await page.reload(); await page.waitForFunction(() => window.nellStory?.ending);
  assert.deepEqual(puzzle(await state()), completed);
  assert.equal(await page.locator('#ending').isVisible(), false);
  await click('go-tower');
  await click('tamsin'); assert.equal((await state()).choices[0].id, 'after-tamsin');
  await page.keyboard.press('j'); assert.equal(await page.locator('#notebook').isVisible(), true);
  await page.locator('#reset').click(); assert.equal((await state()).ending, true);
  await page.locator('#reset').click(); assert.equal((await state()).ending, false);
  assert.equal(await page.locator('#memory').isVisible(), false);
  assert.equal(await page.locator('#quest-text').textContent(), firstGoal);
  await label('crank', 'Rusty crank', 'Turn Rusty crank');
  await label('well', 'Moonlit well', 'Look into Moonlit well');
  await label('lamp', 'Street lamp', 'Look at Street lamp');
  await page.keyboard.press('1'); assert.equal((await state()).selected, 'taper');
  await page.keyboard.press('Escape'); assert.equal((await state()).selected, null);
  await page.keyboard.press('h'); assert.match((await state()).line, /Select the wax taper/);
  await page.locator('#sound').click(); assert.equal(await page.locator('#sound').textContent(), 'Music on');
  await page.locator('#sound').click();
  await page.setViewportSize({ width: 960, height: 600 });
  await use('taper', 'oven'); assert.equal((await state()).flags.flameLit, true);
  await click('oda'); await layout();
  await page.setViewportSize({ width: 768, height: 480 });
  await layout();
  const choiceSize = await page.locator('#choices button').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize) * el.getBoundingClientRect().width / el.offsetWidth);
  assert(choiceSize >= 14, 'dialogue choices must remain legible in the judge-size viewport');
  // Visit Wren before feeding Barnaby: the legitimate fullest inventory has four objects.
  await page.locator('[data-choice="bun"]').click();
  await click('go-harbour'); await use('flame', 'lantern'); await click('wren');
  assert.deepEqual((await state()).inventory, ['oil', 'flame', 'bun', 'net']);
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height }); await layout();
    for (const [index, id] of (await state()).inventory.entries()) {
      await page.keyboard.press(String(index + 1));
      assert.equal((await state()).selected, id);
      assert.equal(await page.locator(`[data-item="${id}"]`).getAttribute('aria-pressed'), 'true');
      await layout(); await page.keyboard.press('Escape');
    }
  }
  // The moon can be rescued before the key: the goal must not request an absent item.
  await click('go-square'); await use('net', 'well');
  assert.equal((await state()).inventory.includes('key'), false);
  for (const [width, height] of [[1280, 800], [960, 600], [768, 480]]) {
    await page.setViewportSize({ width, height }); await layout();
    assert.match(await page.locator('#quest-text').textContent(), /supper/);
    await label('well', 'Quiet well', 'Look into Quiet well');
    assert.match(await page.locator('#quest-text').textContent(), /supper/);
  }
  await page.reload(); await page.waitForFunction(() => window.nellStory?.flags.moonCaught);
  assert.match(await page.locator('#quest-text').textContent(), /supper/);
  await use('bun', 'barnaby');
  assert.match(await page.locator('#quest-text').textContent(), /crank/);
  await use('oil', 'crank'); await click('crank');
  assert.match(await page.locator('#quest-text').textContent(), /Wind the tower clock/);
  await click('go-tower'); await use('key', 'clock');
  assert.match(await page.locator('#quest-text').textContent(), /Return the moon/);
  await use('moon', 'hatch'); assert.equal((await state()).ending, true);
  for (const name of ['01-lamplight-square.jpg', '02-a-kindness-returned.jpg', '03-the-way-home.jpg', '04-tomorrow-at-last.jpg']) assert((await stat(resolve(out, name))).size <= 262144);
  assert.deepEqual(errors, []);
  console.log('PASS: full puzzle chain, all afterglow NPCs/props, immutable completed puzzle, NPC memory, blocked actions, no duplicate rewards, save/reload/reset, keyboard, music, 1280x800/960x600/768x480, essential judge text >=14px; zero console errors/warnings or external requests.');
} finally { if (browser) await browser.close(); server.close(); }
