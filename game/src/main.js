import { newStory, ITEMS, interact, choose, hint, objective, say, rememberedKindness } from './story.js';
import { SCENES, hotspotLabel } from './scenes.js';
import { createRenderer } from './scene-renderer.js';
import { itemIcon } from './item-icons.js';
import { createSound } from './sound.js';

const $ = id => document.getElementById(id);
const saveKey = 'nell-moon-well-v1';
const sound = createSound();
let story = newStory(), saveAvailable = true, renderedScene = '', resetArmed = false;
let activeModal = null, returnFocus = null;
try {
  const saved = JSON.parse(localStorage.getItem(saveKey));
  if (saved && SCENES[saved.scene] && Array.isArray(saved.inventory) && saved.inventory.every(i => ITEMS[i]) && Array.isArray(saved.notes) && saved.flags && typeof saved.line === 'string') {
    story = { ...newStory(), ...saved, selected: null, choices: [] };
  }
} catch { saveAvailable = false; }
const renderer = createRenderer($('painting'));
function resize() { $('stage').style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 800)})`; }
addEventListener('resize', resize); resize();
function persist() { try { localStorage.setItem(saveKey, JSON.stringify(story)); } catch { saveAvailable = false; } }
function describe(spot) {
  const label = hotspotLabel(spot, story);
  return story.selected && !spot.exit ? `Use ${ITEMS[story.selected].name} on ${label}` : `${spot.verb} ${label}`;
}
function updateActionLine(spot) {
  const active = $('hotspots').querySelector('.spot:focus-visible') || $('hotspots').querySelector('.spot:hover');
  spot ||= SCENES[story.scene].spots.find(candidate => active?.id === `spot-${candidate.id}`);
  $('action-line').textContent = spot ? describe(spot)
    : story.selected ? `Use ${ITEMS[story.selected].name} on…` : 'Click a label to explore';
}
function perform(id, x = 420) {
  const kind = interact(story, id);
  renderer.walk(x); sound.respond(kind); refresh();
  if (kind === 'ending') showModal('ending');
}
function renderHotspots() {
  const data = SCENES[story.scene]; $('hotspots').replaceChildren();
  for (const spot of data.spots) {
    const button = document.createElement('button');
    button.className = `spot${spot.exit ? ' exit' : ''}`;
    button.id = `spot-${spot.id}`;
    Object.assign(button.style, { left: `${spot.x}px`, top: `${spot.y}px`, width: `${spot.w}px`, height: `${spot.h}px` });
    if (spot.exit) button.textContent = spot.label;
    button.addEventListener('click', () => perform(spot.id, spot.x - 60));
    button.addEventListener('pointerenter', () => updateActionLine(spot));
    button.addEventListener('pointerleave', () => updateActionLine());
    button.addEventListener('focus', () => updateActionLine(spot));
    button.addEventListener('blur', () => updateActionLine());
    $('hotspots').append(button);
    if (!spot.exit) {
      const label = document.createElement('span'); label.className = 'spot-label'; label.id = `label-${spot.id}`;
      label.style.left = `${spot.lx}px`; label.style.top = `${spot.ly}px`; label.setAttribute('aria-hidden', 'true');
      $('hotspots').append(label);
    }
  }
  renderedScene = story.scene;
}
function select(id) {
  story.selected = story.selected === id ? null : id;
  story.choices = [];
  if (story.selected) say(story, 'NELL', ITEMS[id].clue);
  refresh();
}
function refresh() {
  if (renderedScene !== story.scene) renderHotspots();
  const data = SCENES[story.scene];
  for (const spot of data.spots) {
    $(`spot-${spot.id}`).setAttribute('aria-label', describe(spot));
    if (!spot.exit) $(`label-${spot.id}`).textContent = hotspotLabel(spot, story);
  }
  $('location').querySelector('h2').textContent = story.ending ? data.afterTitle : data.title;
  $('location').querySelector('p').textContent = story.ending ? data.afterSubtitle : data.subtitle;
  $('speaker').textContent = story.speaker; $('words').textContent = story.line;
  $('quest-text').textContent = objective(story);
  $('memory').textContent = rememberedKindness(story);
  $('memory').hidden = !$('memory').textContent;
  $('stage').classList.toggle('using', Boolean(story.selected));
  $('stage').classList.toggle('finished', story.ending);
  $('selection').textContent = story.selected ? `${ITEMS[story.selected].name} → choose a destination` : 'Select an object to use it';
  updateActionLine();
  $('choices').replaceChildren();
  for (const option of story.choices) {
    const button = document.createElement('button'); button.textContent = option.text;
    button.dataset.choice = option.id;
    button.addEventListener('click', () => { choose(story, option.id); sound.respond('talk'); refresh(); });
    $('choices').append(button);
  }
  $('inventory').replaceChildren();
  story.inventory.forEach((id, index) => {
    const button = document.createElement('button'); button.className = `item${id === story.selected ? ' selected' : ''}`;
    button.dataset.item = id; button.setAttribute('aria-label', `Select ${ITEMS[id].name}`); button.setAttribute('aria-pressed', String(id === story.selected));
    button.innerHTML = `${itemIcon(ITEMS[id].icon)}<span>${ITEMS[id].name}</span><kbd>${index + 1}</kbd>`;
    button.addEventListener('click', () => select(id)); $('inventory').append(button);
  });
  $('goal').textContent = objective(story); $('notes').replaceChildren();
  for (const note of story.notes) { const li = document.createElement('li'); li.textContent = note; $('notes').append(li); }
  persist(); $('save-status').textContent = saveAvailable ? 'Your place in the story is saved on this device.' : 'Saving is unavailable here. This night still plays to the end.';
}
function showModal(id) {
  if (id && !activeModal) returnFocus = document.activeElement;
  const wasOpen = Boolean(activeModal);
  activeModal = id ? $(id) : null;
  for (const modal of [$('notebook'), $('ending')]) modal.hidden = modal !== activeModal;
  for (const child of $('stage').children) child.inert = Boolean(activeModal && child !== activeModal);
  if (activeModal) activeModal.querySelector('button').focus();
  else if (wasOpen) {
    const target = returnFocus?.isConnected && returnFocus.matches('button') ? returnFocus : $('journal');
    target.focus(); returnFocus = null;
    updateActionLine();
  }
}
function book(open) {
  if (open) { resetArmed = false; $('reset').textContent = 'Start a new night'; }
  showModal(open ? 'notebook' : null);
}
function restart() {
  story = newStory(); renderedScene = ''; resetArmed = false;
  refresh(); showModal(null);
}
$('hint').addEventListener('click', () => { hint(story); refresh(); });
$('journal').addEventListener('click', () => book($('notebook').hidden));
$('close-book').addEventListener('click', () => book(false));
$('reset').addEventListener('click', () => { if (resetArmed) restart(); else { resetArmed = true; $('reset').textContent = 'Confirm: start again'; } });
$('afterglow').addEventListener('click', () => { refresh(); showModal(null); });
$('again').addEventListener('click', restart);
$('sound').addEventListener('click', async () => {
  try { $('sound').textContent = await sound.toggle() ? 'Music on' : 'Music off'; }
  catch { $('sound').textContent = 'Audio unavailable'; }
});
$('painting').addEventListener('click', event => {
  const bounds = $('painting').getBoundingClientRect(); renderer.walk((event.clientX - bounds.left) * 1280 / bounds.width);
});
addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') { story.selected = null; refresh(); showModal(null); return; }
  if (activeModal) {
    if (event.key === 'Tab') {
      const buttons = [...activeModal.querySelectorAll('button')];
      const first = buttons[0], last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if (!event.repeat && event.key.toLowerCase() === 'j' && activeModal === $('notebook')) book(false);
    return;
  }
  if (!event.repeat && event.key.toLowerCase() === 'j') { book(true); return; }
  if (event.key.toLowerCase() === 'h') { hint(story); refresh(); }
  if (event.key.toLowerCase() === 'm' && !event.repeat) $('sound').click();
  if (/^[1-7]$/.test(event.key)) { const id = story.inventory[Number(event.key) - 1]; if (id) select(id); }
});
refresh();
function frame(ms) { renderer.draw(story, ms); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
// Read-only snapshots let the playtest verify real UI actions without creating a second game mode.
Object.defineProperty(window, 'nellStory', { get: () => JSON.parse(JSON.stringify(story)) });
