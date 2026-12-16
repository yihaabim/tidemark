// Mouse and keyboard: turns window events into points in the 1280 x 800 view and named actions.

const KEY_ACTIONS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  ' ': 'mark', Enter: 'mark', h: 'flare', H: 'flare', p: 'pause', P: 'pause', Escape: 'pause',
  r: 'restart', R: 'restart', n: 'next', N: 'next', t: 'table', T: 'table', m: 'mute', M: 'mute',
  z: 'loupe', Z: 'loupe', d: 'daily', D: 'daily',
  1: 'coast1', 2: 'coast2', 3: 'coast3', 4: 'coast4', 5: 'coast5', 6: 'coast6', 7: 'coast7', 8: 'coast8',
};

export function bindInput(canvas, toView, handlers) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toView(ev.clientX, ev.clientY);
    handlers.move(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toView(ev.clientX, ev.clientY);
    handlers.click(p.x, p.y);
  });
  window.addEventListener('keydown', (ev) => {
    const action = KEY_ACTIONS[ev.key];
    if (!action) return;
    ev.preventDefault();
    handlers.action(action, ev.shiftKey);
  });
}
