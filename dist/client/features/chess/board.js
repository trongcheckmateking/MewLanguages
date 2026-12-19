const palettes = {
  classic: ['Xanh lá', '#eeeed2', '#769656'],
  wood: ['Gỗ', '#f0d9b5', '#b58863'],
  ocean: ['Biển', '#dee3e6', '#6b8eae'],
  plum: ['Mận', '#e8dff5', '#9277b5'],
};
let palette = 'classic';
try {
  const saved = localStorage.getItem('mew-board-palette');
  if (Object.hasOwn(palettes, saved)) palette = saved;
} catch {
  /* private mode */
}
export function colors() {
  return `<label class="cb-colors">Màu bàn <select data-cb-colors>${Object.entries(palettes)
    .map(
      ([k, [label]]) => `<option value="${k}" ${k === palette ? 'selected' : ''}>${label}</option>`,
    )
    .join('')}</select></label>`;
}
export function paint(root) {
  const [, light, dark] = palettes[palette];
  root.classList.add('cb-room');
  root.style.setProperty('--cb-light', light);
  root.style.setProperty('--cb-dark', dark);
}
export function animateMove(root, move) {
  if (!move || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const src = root.querySelector('[data-cell="' + move.from + '"]'),
    dst = root.querySelector('[data-cell="' + move.to + '"]');
  if (!src || !dst) return;
  const a = src.getBoundingClientRect(),
    b = dst.getBoundingClientRect();
  dst
    .querySelector('svg')
    ?.animate?.(
      [
        { transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` },
        { transform: 'translate(0,0)' },
      ],
      { duration: 175, easing: 'cubic-bezier(.18,.7,.3,1)' },
    );
}
// Delegate to the same two clicks used for keyboard play. The rules stay in the engine.
export function bindBoard(root) {
  paint(root);
  root.addEventListener('change', (e) => {
    if (!e.target.matches('[data-cb-colors]') || !Object.hasOwn(palettes, e.target.value)) return;
    palette = e.target.value;
    paint(root);
    try {
      localStorage.setItem('mew-board-palette', palette);
    } catch {}
  });
  let drag = null,
    shield = false;
  const at = (x, y) => document.elementFromPoint(x, y)?.closest('button[data-cell]');
  const cancel = () => {
    if (!drag) return;
    drag.node.classList.remove('cb-held');
    drag.over?.classList.remove('cb-over');
    drag.svg.style.transform = '';
    drag = null;
  };
  root.addEventListener('pointerdown', (e) => {
    const node = e.target.closest('button[data-cell]');
    if (
      !node ||
      !root.contains(node) ||
      node.disabled ||
      !e.isPrimary ||
      e.button !== 0 ||
      !node.closest('[data-drag]')
    )
      return;
    const svg = node.querySelector('svg');
    if (!svg) return;
    cancel();
    drag = { node, svg, x: e.clientX, y: e.clientY, id: e.pointerId, from: node.dataset.cell };
    node.setPointerCapture?.(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.active && Math.hypot(dx, dy) < 6) return;
    drag.active = true;
    drag.node.classList.add('cb-held');
    drag.svg.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
    drag.over?.classList.remove('cb-over');
    drag.over = at(e.clientX, e.clientY);
    drag.over?.classList.add('cb-over');
  });
  root.addEventListener('pointercancel', cancel);
  root.addEventListener('lostpointercapture', (e) => {
    if (drag?.id === e.pointerId) cancel();
  });
  root.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { node, active } = drag;
    const target = at(e.clientX, e.clientY);
    cancel();
    if (!active) return;
    shield = true;
    setTimeout(() => {
      shield = false;
    }, 0);
    if (!target || !root.contains(target) || node === target || target.disabled) return;
    const dest = target.dataset.cell;
    if (node.getAttribute('aria-pressed') !== 'true') node.click();
    if (root.querySelector(`[data-cell="${node.dataset.cell}"][aria-pressed=true]`))
      root.querySelector(`[data-cell="${dest}"]`)?.click();
  });
  root.addEventListener(
    'click',
    (e) => {
      if (shield && e.detail) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
}
