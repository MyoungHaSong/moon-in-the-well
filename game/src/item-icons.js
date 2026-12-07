// Tiny original vector props, used in the actual playable inventory.
const shapes = {
  taper: '<path d="M26 15h12v37H26z" fill="#ead8aa"/><path d="M32 15V9"/>',
  flame: '<path d="M26 29h12v24H26z" fill="#ead8aa"/><path d="M32 4c-17 20-7 27 0 25 12-2 7-15 0-25" fill="#ffbf4d"/><path d="M32 15c-7 10-4 13 0 13s5-5 0-13" fill="#fff7d7"/>',
  oil: '<path d="M17 23h25v28H17zM25 15h10v8H25z" fill="#b67a3e"/><path d="M42 29l13-9 3 5-16 15M18 29H9v15h9" fill="none"/><path d="M24 31h11v12H24z" fill="#f6df9c"/>',
  bun: '<ellipse cx="32" cy="35" rx="24" ry="17" fill="#c88a43"/><path d="M16 27q16-14 32 0" fill="none" stroke="#f6cd80"/><path d="M21 34h2m9-7h2m6 13h2m-10 2h2" stroke="#623a2b" stroke-width="5"/>',
  key: '<circle cx="22" cy="21" r="12" fill="none" stroke="#f0c571" stroke-width="6"/><path d="M30 30l23 23m-10-9 7-7m-1 13 7-7" stroke="#f0c571" stroke-width="6"/>',
  net: '<path d="M24 35L10 58" stroke="#b69061" stroke-width="6"/><ellipse cx="36" cy="24" rx="19" ry="22" transform="rotate(30 36 24)" fill="#a8d7e32b" stroke="#d4f1ed"/><path d="M23 15l22 25M28 6l24 27M18 27l20 17M20 26L43 9M23 35l29-18" stroke="#c2dddd" stroke-width="1"/>',
  moon: '<circle cx="32" cy="30" r="24" fill="#f2f6d8"/><path d="M19 15a5 5 0 0 0 8 7M34 41a6 6 0 0 0 9-8M38 15h2" stroke="#bacdcc" stroke-width="4"/>',
};
export function itemIcon(id) {
  return `<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true" stroke="#684a35" stroke-width="2" stroke-linejoin="round">${shapes[id]}</svg>`;
}
