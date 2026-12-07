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
      const dialogue = document.getElementById('dialogue').getBoundingClientRect();
      for (const exit of document.querySelectorAll('.spot.exit')) {
        if (exit.getBoundingClientRect().bottom > dialogue.top) issues.push(`dialogue covers ${exit.id}`);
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
    await page.mouse.move(1268, 790); await page.waitForTimeout(650);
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
  await page.mouse.click(990, 530);
  await shot('01-lamplight-square.jpg');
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
  const wellLight = () => page.evaluate(() => {
    const sample = document.createElement('canvas');
    sample.width = sample.height = 1;
    const ctx = sample.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(document.getElementById('painting'), 640, 470, 1, 1, 0, 0, 1, 1);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    return pixel[0] + pixel[1] + pixel[2];
  });
  await page.waitForTimeout(100);
  const trappedLight = await wellLight();
  await use('net', 'well');
  assert.equal((await state()).flags.moonCaught, true);
  await label('well', 'Quiet well', 'Look into Quiet well');
  await page.waitForTimeout(100);
  assert((await wellLight()) < trappedLight * 0.55, 'the well must dim when the moon is lifted out');
  await click('go-tower'); await use('moon', 'hatch'); assert.equal((await state()).ending, false);
  await page.keyboard.press('Escape'); await click('tamsin'); await page.locator('[data-choice="midnight"]').click();
  await shot('03-the-way-home.jpg');
  await use('key', 'clock'); assert.equal((await state()).flags.clockWound, true);
  await label('clock', 'Ticking clock', 'Examine Ticking clock');
  await use('moon', 'hatch'); assert.equal((await state()).ending, true);
  await shot('04-tomorrow-at-last.jpg');
  await page.locator('#afterglow').click(); await click('go-square');
  assert.equal((await state()).ending, true);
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
  assert(choiceSize >= 11, 'dialogue choices must remain legible in the judge-size viewport');
  for (const name of ['01-lamplight-square.jpg', '02-a-kindness-returned.jpg', '03-the-way-home.jpg', '04-tomorrow-at-last.jpg']) assert((await stat(resolve(out, name))).size <= 262144);
  assert.deepEqual(errors, []);
  console.log('PASS: full mouse puzzle chain, NPC memory, blocked actions, no duplicate rewards, save/reload, ending, reset confirmation, keyboard, music, 960x600; zero console errors/warnings or external requests.');
} finally { if (browser) await browser.close(); server.close(); }
