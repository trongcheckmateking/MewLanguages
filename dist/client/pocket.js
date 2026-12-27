import { toast, dayKey } from './ui.js';
const reminder = 'mew-reminder-local';
export function reminders() {
  const check = async () => {
    try {
      const hour = localStorage.getItem(reminder),
        d = new Date(),
        now = d.getHours() * 60 + d.getMinutes();
      if (!hour || localStorage.getItem(reminder + '-day') === dayKey()) return;
      const [h, m] = hour.split(':').map(Number);
      if (now < 60 * h + m || now > 60 * h + m + 15) return;
      localStorage.setItem(reminder + '-day', dayKey());
      const text = 'Đến giờ học cùng Mew rồi!';
      toast(text);
      if (document.hidden && window.Notification?.permission === 'granted') {
        const r = await navigator.serviceWorker?.getRegistration();
        if (r?.active) await r.showNotification('MEW', { body: text, tag: 'mew-lesson' });
        else new Notification('MEW', { body: text, tag: 'mew-lesson' });
      }
    } catch {}
  };
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', check);
  check();
}
export async function pocket(el) {
  const supported = 'serviceWorker' in navigator && 'caches' in window;
  const enabled =
    supported &&
    (await caches.has('mew-pocket-v2')) &&
    (await navigator.serviceWorker.getRegistration())?.active;
  let hour = '';
  try {
    hour = localStorage.getItem(reminder) || '';
  } catch {}
  el.innerHTML = `<header><small>Trên thiết bị này</small><h1>Học ngoại tuyến và nhắc giờ</h1></header>
 <div class="ac-split"><section class="panel ac-tint"><h2>68 thẻ câu · 50 câu TOEIC · 408 thẻ Aptis</h2><p>${enabled ? 'Gói ôn đã được lưu.' : 'Tải thẻ câu, Part 5 và các thẻ tham khảo Aptis để ôn khi mất mạng.'} Gói không chứa hồ sơ, tiến độ hay bản thu. Chỉ thẻ câu dùng giọng đọc ngoại tuyến của thiết bị. Aptis dùng văn bản.</p>
 <div class="actions"><a class="btn" href="/pocket.html">Mở gói học</a><button class="btn primary" data-cache ${supported ? '' : 'disabled'}>${!supported ? 'Chưa hỗ trợ lưu' : enabled ? 'Gỡ gói đã tải' : 'Tải để học ngoại tuyến'}</button></div><p role="status"></p><small>Trên trình duyệt hỗ trợ, chọn “Thêm vào màn hình chính” trong trình đơn để mở Mew như ứng dụng.</small></section>
 <section class="panel ac-form"><h2>Nhắc học mỗi ngày</h2><label>Giờ địa phương<input type="time" value="${/^\d\d:\d\d$/.test(hour) ? hour : '19:00'}"></label>
 <small>${hour ? 'Đã bật. ' : ''}Nhắc trong lúc trang MEW còn mở. Trình duyệt có thể tạm dừng tab nền. Cài đặt này dùng chung cho thiết bị.</small>
 <div class="actions"><button class="btn primary" data-remind>Lưu giờ nhắc</button><button class="btn" data-stop>Tắt nhắc</button></div></section></div>`;
  const btn = el.querySelector('[data-cache]');
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      if (enabled) {
        if (enabled.scriptURL === location.origin + '/reader-worker.js')
          await (await navigator.serviceWorker.getRegistration()).unregister();
        await caches.delete('mew-pocket-v2');
      } else {
        const reg = await navigator.serviceWorker.register('/reader-worker.js');
        const worker = reg.installing || reg.waiting || reg.active;
        if (!worker) throw Error();
        if (worker.state !== 'activated')
          await new Promise((resolve, reject) => {
            const limit = setTimeout(reject, 20000);
            worker.onstatechange = () => {
              if (['activated', 'redundant'].includes(worker.state)) {
                clearTimeout(limit);
                worker.state === 'activated' ? resolve() : reject();
              }
            };
          });
        if (!(await caches.match('/pocket.html', { cacheName: 'mew-pocket-v2' }))) throw Error();
      }
      if (el.isConnected) await pocket(el);
    } catch {
      el.querySelector('[role]').textContent =
        'Chưa thay đổi được gói học. Kiểm tra mạng và quyền lưu dữ liệu.';
      btn.disabled = false;
    }
  };
  el.querySelector('[data-remind]').onclick = async () => {
    const value = el.querySelector('input').value;
    if (!value) return;
    try {
      localStorage.setItem(reminder, value);
    } catch {
      return toast('Trình duyệt đang chặn lưu dữ liệu.');
    }
    if (window.Notification?.permission === 'default')
      try {
        await Notification.requestPermission();
      } catch {}
    toast('Đã bật nhắc khi trang mở.');
    pocket(el);
  };
  el.querySelector('[data-stop]').onclick = () => {
    try {
      localStorage.removeItem(reminder);
      toast('Đã tắt nhắc.');
      pocket(el);
    } catch {
      toast('Không truy cập được dữ liệu trên máy.');
    }
  };
}
