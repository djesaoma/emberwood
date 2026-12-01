// Held movement plus queued presses: a click between simulation steps is never lost.
export function createInput(canvas) {
 const keys = new Set();
 const queue = [];
 const pointer = { x: 640, y: 380, held: false, inside: false };
 const handled = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyE','KeyF','KeyG','KeyC','KeyP','Escape','Digit1','Digit2','Digit3','Digit4','Enter','Space','ShiftLeft','ShiftRight','KeyM']);
 function locate(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 720);
  pointer.x = (e.clientX - rect.left - (rect.width - 1280 * scale) / 2) / scale;
  pointer.y = (e.clientY - rect.top - (rect.height - 720 * scale) / 2) / scale;
  pointer.inside = pointer.x >= 0 && pointer.x <= 1280 && pointer.y >= 0 && pointer.y <= 720;
 }
 window.addEventListener('keydown', e => {
  if (!handled.has(e.code)) return;
  e.preventDefault(); keys.add(e.code);
  if (!e.repeat) queue.push(e.code);
 });
 window.addEventListener('keyup', e => keys.delete(e.code));
 canvas.addEventListener('pointermove', locate);
 canvas.addEventListener('pointerdown', e => {
  locate(e);
  if (e.button !== 0 || !pointer.inside) return;
  pointer.held = true; queue.push('Click');
  canvas.focus();
 });
 window.addEventListener('pointerup', () => { pointer.held = false; });
 canvas.addEventListener('contextmenu', e => e.preventDefault());
 window.addEventListener('blur', () => { keys.clear(); pointer.held = false; queue.length = 0; queue.push('Blur'); });
 return {
  pointer,
  take() { return queue.splice(0); },
  movement() {
   const x = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
   const y = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
   const length = Math.hypot(x,y) || 1;
   return { x: x / length, y: y / length, run: keys.has('ShiftLeft') || keys.has('ShiftRight'), gather: keys.has('KeyG') };
  }
 };
}
