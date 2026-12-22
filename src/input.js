// Input shell: on-screen joystick + jump button (touch/mouse) and keyboard (WASD/arrows + Space).
export function createInput(root) {
  const state = { mx: 0, mz: 0, jumpQueued: false };
  const keys = new Set();

  const ui = document.createElement('div');
  ui.innerHTML = `
    <div id="joy" style="position:absolute;left:40px;bottom:60px;width:240px;height:240px;border-radius:50%;
      background:rgba(255,255,255,.18);border:4px solid rgba(255,255,255,.5);touch-action:none">
      <div id="knob" style="position:absolute;left:70px;top:70px;width:100px;height:100px;border-radius:50%;
        background:rgba(255,255,255,.85);box-shadow:0 4px 12px rgba(0,0,0,.3)"></div></div>
    <div id="jumpBtn" style="position:absolute;right:50px;bottom:90px;width:180px;height:180px;border-radius:50%;
      background:#4285F4;border:6px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.35);touch-action:none;
      display:flex;align-items:center;justify-content:center;color:#fff;font:bold 64px sans-serif;user-select:none">▲</div>`;
  ui.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  root.appendChild(ui);
  const joy = ui.querySelector('#joy'), knob = ui.querySelector('#knob'), jumpBtn = ui.querySelector('#jumpBtn');
  joy.style.pointerEvents = 'auto'; jumpBtn.style.pointerEvents = 'auto';

  let joyId = null, jx = 0, jy = 0;
  const R = 90;
  const setKnob = (dx, dy) => { knob.style.transform = `translate(${dx}px,${dy}px)`; };
  const joyMove = (e) => {
    const r = joy.getBoundingClientRect();
    const scale = r.width / 240;
    let dx = (e.clientX - (r.left + r.width / 2)) / scale, dy = (e.clientY - (r.top + r.height / 2)) / scale;
    const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
    jx = dx / R; jy = dy / R; setKnob(dx, dy);
  };
  joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
  const joyEnd = e => { if (e.pointerId === joyId) { joyId = null; jx = jy = 0; setKnob(0, 0); } };
  joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
  jumpBtn.addEventListener('pointerdown', e => { state.jumpQueued = true; jumpBtn.style.transform = 'scale(.92)'; e.preventDefault(); });
  const jbUp = () => { jumpBtn.style.transform = ''; };
  jumpBtn.addEventListener('pointerup', jbUp); jumpBtn.addEventListener('pointercancel', jbUp);

  const onKey = (e, down) => {
    const k = e.key.toLowerCase();
    if (down) { if (k === ' ' && !keys.has(k)) state.jumpQueued = true; keys.add(k); } else keys.delete(k);
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  };
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

  return {
    /** Screen-space move vector: x right, y down (forward = -y). */
    read() {
      let kx = 0, ky = 0;
      if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
      if (keys.has('d') || keys.has('arrowright')) kx += 1;
      if (keys.has('w') || keys.has('arrowup')) ky -= 1;
      if (keys.has('s') || keys.has('arrowdown')) ky += 1;
      const x = kx || jx, y = ky || jy;
      const jump = state.jumpQueued; state.jumpQueued = false;
      return { x, y, jump };
    },
    destroy() { ui.remove(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); },
  };
}
