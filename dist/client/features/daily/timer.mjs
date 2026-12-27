// A focus clock is a prompt to rest. It never submits a question.
export function remaining(timer, now = Date.now()) {
  return Math.max(0, timer.until ? timer.until - now : timer.left);
}
export function countdown(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map((x) => String(x).padStart(2, '0')).join(':');
}
export function focusClock(el, run, storage) {
  const key = 'focus-' + run.ids[0].split(':')[0];
  const saved = storage.get(key);
  const full = run.minutes * 60000;
  let timer =
    saved?.seed === run.seed && Number.isFinite(saved.until) && Number.isFinite(saved.left)
      ? saved
      : { seed: run.seed, until: 0, left: full };
  let id;
  function paint() {
    clearTimeout(id);
    if (!el.isConnected) return;
    const left = remaining(timer);
    el.querySelector('time').textContent = countdown(left);
    const action = el.querySelector('[data-clock]');
    action.textContent = !left
      ? 'Đặt lại'
      : timer.until
        ? 'Tạm dừng'
        : timer.left === full
          ? 'Bấm giờ'
          : 'Tiếp tục';
    action.setAttribute('aria-label', action.textContent + ' đồng hồ tập trung');
    el.querySelector('[role=status]').textContent = left
      ? ''
      : 'Hết giờ tập trung. Bạn có thể nghỉ hoặc học tiếp.';
    if (left && timer.until) id = setTimeout(paint, 500);
  }
  el.querySelector('button').onclick = () => {
    const left = remaining(timer);
    timer = !left
      ? { seed: run.seed, left: full, until: 0 }
      : timer.until
        ? { ...timer, left, until: 0 }
        : { ...timer, until: Date.now() + left };
    storage.put(key, timer);
    paint();
  };
  paint();
}
