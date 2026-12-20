import { readDoc } from './features/account/account.js';

let tools;
export async function loadAptis() {
  const [keys, lab] = await Promise.all([import('./aptis.js'), import('./aptis-lab.js')]);
  tools = { ...keys, mount: lab.mountLab, nav: lab.keyNavigation };
}
export const keyNavigation = (route) => tools?.nav(route) || '';
export const keyLesson = (...args) => tools?.aptisLesson(...args);
export const aptisReady = () => !!tools;
export const references = (...args) => tools.references(...args);
export const studio = (...args) => tools.studio(...args);
export const mountLab = () => tools?.mount();
export function keyStart() {
  const flags = Object.entries(readDoc('aptis') || {}).filter(([k]) => k.startsWith('recall-'));
  const right = flags.filter(([, v]) => v === true).length,
    wrong = flags.length - right;
  return `<section class="panel key-start"><div><small>APTIS · NGHE VÀ ĐỌC</small><h2>8 dạng, 8 key</h2><p>Nhớ từ khóa, chọn đáp án rồi đối chiếu mẹo ghi nhớ.</p><progress value="${right}" max="408" aria-label="Số key đã nhớ"></progress><small>${right}/408 đã nhớ · ${wrong} cần ôn</small></div><div class="actions"><a class="btn primary" href="#keys/round">Ôn 8 key</a><a class="btn" href="#keys/memo">Học theo nhóm</a><a class="btn" href="#keys/order/1">Xếp câu</a></div></section>`;
}
