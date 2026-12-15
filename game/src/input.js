// Mouse + keyboard input. Click either panel to mark a difference;
// arrow keys move a reticle and Enter marks, so the hunt is fully keyboardable.
export function attachInput(canvas, handlers) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }
  canvas.addEventListener('pointermove', (e) => handlers.onMove(toView(e)));
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); handlers.onPress(toView(e)); });
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
    handlers.onKey(key, e);
  });
}
export const KEY_HELP = 'Click a difference · H hint · M magnifier · Arrows+Enter mark · 1/2/3 difficulty · R restart';
