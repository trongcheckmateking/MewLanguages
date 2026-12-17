import { icon, esc } from './ui.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { levelName, levels, foldSearch } from './hsk-model.mjs';
import { trackWriting } from './hsk-lab-model.mjs';
import { quickCheck } from './hsk-check.js';

const lab = () => readDoc('hsklab') || {};
const patch = (changes) => saveDoc('hsklab', { ...lab(), ...changes });
const fmt = (n) => n.toLocaleString('vi-VN');
const button = (id, text, glyph = '', cls = '') =>
  `<button type="button" data-lab="${id}" class="btn ${cls}">${glyph ? icon(glyph) : ''}${esc(text)}</button>`;
const link = (url, txt, glyph = '', cls = '') =>
  `<a class="btn ${cls}" href="${esc(url)}">${glyph ? icon(glyph) : ''}${esc(txt)}</a>`;
const toWrite = (l, c, index) =>
  '#hsk/write/' + l + '/' + c.codePointAt(0) + (index == null ? '' : '-' + index);
const files = new Map();
function hanziData(name) {
  if (!files.has(name))
    files.set(
      name,
      fetch('/data/hanzi/' + name + '.json')
        .then((r) => {
          if (!r.ok) throw Error('Missing Hanzi resource');
          return r.json();
        })
        .catch((e) => {
          files.delete(name);
          throw e;
        }),
    );
  return files.get(name);
}
export function startLab(context) {
  const { el, mode } = context,
    abort = new AbortController();
  const active = () => !abort.signal.aborted && el.isConnected;
  const q = (selector) => el.querySelector(selector);
  const show = (html) => {
    if (active()) el.innerHTML = html;
  };
  const c = { ...context, lab, patch, button, link, active, show, q, signal: abort.signal };
  const launch = async () => {
    try {
      if (mode === 'roots') await roots(c);
      if (mode === 'write') await writing(c);
      if (mode === 'check') await quickCheck(c);
    } catch {
      if (!active()) return;
      show(
        `<div class="panel hz-summary"><p>Chưa tải được bài. Hãy kiểm tra kết nối rồi thử lại.</p>${button('reload', 'Tải lại', 'repeat')}</div>`,
      );
      q('[data-lab="reload"]').onclick = () => {
        show('<p role="status">Đang tải…</p>');
        launch();
      };
    }
  };
  launch();
  return () => abort.abort();
}
async function roots({ getFile, show, active, q }) {
  const [items, index] = await Promise.all([getFile('radicals'), hanziData('index')]);
  if (!active()) return;
  show(`<div class="hz-tools lab-search"><label>${icon('search')}<input type="search" placeholder="Tìm bộ, tên Hán Việt hoặc chữ ví dụ" aria-label="Tìm bộ thủ"></label></div>
 <div class="lab-root-count" role="status"></div><div class="lab-roots"></div>`);
  const input = q('input');
  function draw() {
    const key = foldSearch(input.value);
    const matches = items.filter((row) => foldSearch(row.join(' ')).includes(key));
    q('.lab-root-count').textContent = matches.length
      ? matches.length + ' bộ thủ'
      : 'Chưa tìm thấy. Thử chữ Hán hoặc tên khác.';
    q('.lab-roots').innerHTML = matches
      .map(
        ([original, short, name, vi, note, examples]) => `<article class="panel lab-root">
    <header><div lang="zh-Hans">${short}</div><div><h2>${esc(name)}${original !== short ? ' · ' + original : ''}</h2><small>${esc(vi)}</small></div></header>
    <p>${esc(note)}</p>
    <div class="hz-actions">${[...examples].map((ch) => `<a class="btn" lang="zh-Hans" aria-label="Tập viết ${ch}" href="${toWrite(levels[index[ch][2] - 1], ch)}">${ch}</a>`).join('')}</div>
   </article>`,
      )
      .join('');
  }
  input.oninput = draw;
  draw();
}

// Hanzi Writer installs document-level input handlers. Reuse one SVG target
// and unsubscribe view-specific listeners each time the student navigates.
let writer, holder, currentData;
function steps(data) {
  return data.strokes
    .map(
      (d, i) => `<button type="button" data-step="${i}" aria-label="Xem nét ${i + 1}">
 <svg viewBox="-32 -32 1088 1088" aria-hidden="true"><g transform="translate(0 900) scale(1 -1)"><path fill="currentColor" d="${data.strokes.slice(0, i).join(' ')}"/><path fill="var(--accent)" d="${d}"/></g></svg><small>${i + 1}</small></button>`,
    )
    .join('');
}
async function writing(c) {
  const { el, l, part, wordFile, getFile, active, q, show, signal, talk, recordDay } = c;
  const [words, index, roots, lib] = await Promise.all([
    wordFile(l),
    hanziData('index'),
    getFile('radicals'),
    import('./data/hanzi/writer.js'),
  ]);
  if (!active()) return;
  const [code, origin] = part.split('-').map(Number);
  const entries = new Map();
  words.forEach((row, i) => {
    const [, zh, py, tr] = row;
    for (const ch of new Set(zh)) {
      if (!entries.has(ch)) entries.set(ch, { ch, i, search: '', count: index[ch][1] });
      const entry = entries.get(ch);
      if (i === origin && code === ch.codePointAt(0)) entry.i = i;
      entry.search += ' ' + foldSearch(zh + py + tr);
    }
  });
  const chars = Array.from(entries.values());
  let selected =
    entries.get(String.fromCodePoint(code || 0)) ||
    chars.find((r) => !lab().written?.[r.ch]) ||
    chars[0];
  let group = 0,
    filtered = chars,
    version = 0,
    watcher;
  const stop = () => {
    watcher?.disconnect();
    writer?.cancelQuiz();
    writer?.pauseAnimation();
  };
  signal.addEventListener('abort', stop, { once: true });
  show(`<div class="lab-desk panel">
 <div class="lab-left"><div class="lab-frame">
 <div class="lab-page"><div class="lab-grid"></div><div class="lab-board" role="group" aria-label="Ô tập viết bằng tay"></div></div>
 </div><div class="lab-controls"></div></div>
 <div class="lab-info"></div></div>
 <div class="hz-heading"><h2>Kho chữ · ${levelName(l)}</h2><span class="lab-ledger"></span></div>
 <div class="hz-tools"><label>${icon('search')}<input type="search" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa của từ" aria-label="Tìm chữ để viết"></label>
 <select aria-label="Lọc chữ Hán"><option value="all">Tất cả chữ</option><option value="new">Chưa viết</option><option value="done">Đã viết</option><option value="miss">Cần ôn nét</option></select></div>
 <div class="lab-shelf" lang="zh-Hans"></div><div class="lab-pages"></div>
 <p class="lab-license">Ô tập viết dùng Hanzi Writer và dữ liệu Make Me a Hanzi. <a href="/data/hanzi/LICENSE.txt" target="_blank" rel="noopener">Xem giấy phép</a></p>`);
  const mount = q('.lab-board'),
    info = q('.lab-info'),
    controls = q('.lab-controls'),
    shelf = q('.lab-shelf');
  const input = q('input'),
    filter = q('select'),
    batch = 24;
  function list(reset = false) {
    const written = lab().written || {},
      term = foldSearch(input.value);
    q('.lab-ledger').textContent =
      fmt(chars.filter((r) => written[r.ch]).length) + ' / ' + fmt(chars.length) + ' chữ đã viết';
    filtered = chars.filter(
      (r) =>
        (entries.has(term) ? r.ch === term : r.search.includes(term)) &&
        (filter.value === 'all' ||
          (filter.value === 'new'
            ? !written[r.ch]
            : filter.value === 'done'
              ? !!written[r.ch]
              : written[r.ch]?.[1] > 0)),
    );
    const pages = Math.ceil(filtered.length / batch);
    group = reset ? 0 : Math.min(group, Math.max(0, pages - 1));
    shelf.innerHTML = filtered
      .slice(group * batch, group * batch + batch)
      .map(
        (r) =>
          `<button type="button" data-pick="${r.ch}" aria-pressed="${r === selected}" aria-label="Tập viết ${r.ch}${written[r.ch] ? ', đã viết' : ''}">${r.ch}${written[r.ch] ? icon('check') : ''}</button>`,
      )
      .join('');
    q('.lab-pages').innerHTML = !filtered.length
      ? '<p>Không tìm thấy chữ. Thử đổi từ khóa hoặc bộ lọc.</p>'
      : pages > 1
        ? `<button class="btn" data-page="-1" ${group === 0 ? 'disabled' : ''}>Trước</button><span>Trang ${group + 1} / ${pages}</span><button class="btn" data-page="1" ${group + 1 === pages ? 'disabled' : ''}>Sau</button>`
        : '';
  }
  function select(row) {
    if (!row) return;
    selected = row;
    group = Math.floor(Math.max(0, filtered.indexOf(row)) / batch);
    list();
    draw();
    q('.lab-desk').scrollIntoView({ block: 'start' });
  }
  input.oninput = filter.onchange = () => list(true);
  el.addEventListener(
    'click',
    (event) => {
      const b = event.target.closest('button');
      if (!b) return;
      if (b.dataset.pick) select(entries.get(b.dataset.pick));
      if (b.dataset.page) {
        group += Number(b.dataset.page);
        list();
      }
      if (b.dataset.switch) {
        const pool = filtered.includes(selected) && filtered.length > 1 ? filtered : chars;
        select(
          pool[(pool.indexOf(selected) + pool.length + Number(b.dataset.switch)) % pool.length],
        );
      }
    },
    { signal },
  );
  async function draw() {
    const id = ++version,
      ok = () => active() && id === version;
    stop();
    el.classList.remove('lab-blind');
    const { ch, i, count } = selected,
      [, word, py, vi] = words[i];
    const radical = roots.find((row) => row[5].includes(ch));
    info.innerHTML = `<div class="lab-wordbar"><span>${levelName(l)} · ${count} nét</span>${talk(word, 'Nghe từ')}</div>
   <div class="lab-sample"><strong lang="zh-Hans">${[...word].map((t) => (t === ch ? `<em>${ch}</em>` : t)).join('')}</strong><strong class="lab-mask" lang="zh-Hans">${esc(word.replaceAll(ch, '□'))}</strong><span>${esc(py)}</span></div>
   <p class="lab-gloss">${esc(vi)}</p>
   <div class="lab-note"></div>
   <div class="lab-hint" role="status">Đang tải nét chữ…</div>
   <div class="lab-steps" aria-label="Thứ tự nét"></div>
   <div class="lab-wordbar"><small class="lab-best"></small><a class="textlink" href="#hsk/study/${l}/w${i}">Xem thẻ từ</a></div>
   <div class="lab-switch"><button type="button" class="btn" data-switch="-1">Chữ trước</button><button type="button" class="btn" data-switch="1">Chữ tiếp theo</button></div>`;
    function showBest() {
      const done = lab().written?.[ch];
      q('.lab-best').textContent = done
        ? 'Đã viết ' + done[0] + ' lần · Tốt nhất ' + done[1] + ' lỗi'
        : 'Chưa hoàn thành chữ này';
    }
    showBest();
    mount.replaceChildren();
    controls.replaceChildren();
    const hint = q('.lab-hint'),
      strip = q('.lab-steps');
    let data;
    try {
      data = (await hanziData('pack-' + index[ch][0]))[ch];
      if (!data) throw Error('No glyph');
    } catch {
      if (ok()) {
        hint.innerHTML = 'Chưa tải được nét chữ. ' + button('retry', 'Thử lại');
        hint.querySelector('button').onclick = draw;
      }
      return;
    }
    if (!ok()) return;
    currentData = data;
    const size = () => Math.max(1, Math.floor(mount.getBoundingClientRect().width));
    if (!writer) {
      holder = document.createElement('div');
      writer = new lib.default(holder, {
        width: size(),
        height: size(),
        padding: 16,
        charDataLoader: () => currentData,
        strokeColor: '#142e36',
        radicalColor: '#067d70',
        outlineColor: '#d2dfdf',
        drawingColor: '#206bbb',
        highlightColor: '#e55d24',
        highlightCompleteColor: '#05855d',
        strokeAnimationSpeed: 1.15,
        delayBetweenStrokes: 215,
        strokeFadeDuration: 120,
        strokeHighlightSpeed: 1.25,
        drawingWidth: 5,
      });
    }
    mount.appendChild(holder);
    const resize = () => {
      if (ok()) writer.updateDimensions({ width: size(), height: size() });
    };
    resize();
    await writer.setCharacter(ch);
    if (!ok()) return;
    watcher = new ResizeObserver(resize);
    watcher.observe(mount);
    strip.innerHTML = steps(data);
    q('.lab-note').innerHTML = radical
      ? `<a href="#hsk/roots/${l}">Bộ ${esc(radical[2])} · ${esc(radical[3])}</a>`
      : data.radStrokes?.length
        ? 'Phần màu xanh là bộ thủ.'
        : 'Hãy quan sát điểm bắt đầu của từng nét.';
    const message = (s) => {
      if (ok()) hint.textContent = s;
    };
    let step = 0,
      action = 0,
      practicing = false;
    function mark(n) {
      const node = strip.children[n];
      for (const item of strip.children) item.classList.toggle('active', node === item);
      if (node)
        strip.scrollLeft = Math.max(
          0,
          node.offsetLeft - strip.clientWidth / 2 + node.clientWidth / 2,
        );
    }
    function ready() {
      practicing = false;
      mount.classList.remove('lab-touch');
      el.classList.remove('lab-blind');
      controls.innerHTML =
        button('play', 'Xem mẫu', 'play') +
        button('trace', 'Viết theo', 'edit', 'primary') +
        button('blind', 'Tự viết');
    }
    function preview(n) {
      const token = ++action;
      writer.cancelQuiz();
      ready();
      writer.resumeAnimation();
      writer.showOutline({ duration: 0 });
      if (n != null) {
        mark(n);
        message('Nét ' + (n + 1) + ' / ' + count + ' · Chọn một nét khác để xem lại.');
        writer.animateStroke(n);
        return;
      }
      message('Đang viết mẫu · ' + count + ' nét');
      mark(-1);
      writer.animateCharacter().then(() => {
        if (ok() && action === token) message('Đến lượt bạn. Chọn “Viết theo” hoặc “Tự viết”.');
      });
    }
    async function practice(blind) {
      const token = ++action;
      step = 0;
      mark(0);
      practicing = true;
      writer.cancelQuiz();
      writer.resumeAnimation();
      el.classList.toggle('lab-blind', blind);
      mount.classList.add('lab-touch');
      controls.innerHTML =
        button('hint', 'Gợi ý nét', 'play') +
        button(blind ? 'blind' : 'trace', 'Viết lại', 'repeat') +
        button('stop', 'Xem mẫu');
      message(
        (blind ? 'Viết chữ còn thiếu. ' : '') +
          'Viết nét 1 / ' +
          count +
          ' trong ô kẻ bằng ngón tay hoặc chuột.',
      );
      await (blind ? writer.hideOutline({ duration: 0 }) : writer.showOutline({ duration: 0 }));
      if (!ok() || token !== action) return;
      writer.quiz({
        showHintAfterMisses: 2,
        showOutline: !blind,
        leniency: 1.05,
        onMistake({ strokeNum, isBackwards }) {
          if (ok() && token === action)
            message(
              'Nét ' +
                (strokeNum + 1) +
                ' · ' +
                (isBackwards
                  ? 'Thử viết theo chiều ngược lại.'
                  : 'Thử lại theo mẫu hoặc bấm “Gợi ý nét”.'),
            );
        },
        onCorrectStroke({ strokeNum }) {
          if (!ok() || token !== action) return;
          step = strokeNum + 1;
          mark(step);
          if (step < count) message('Đúng rồi! Tiếp tục nét ' + (step + 1) + ' / ' + count + '.');
        },
        onComplete({ totalMistakes }) {
          if (!ok() || token !== action) return;
          patch({ written: trackWriting(lab().written, ch, totalMistakes) });
          recordDay('hsk:write:' + l);
          ready();
          showBest();
          list();
          message(
            'Hoàn thành ' +
              ch +
              ' · ' +
              count +
              '/' +
              count +
              ' nét · ' +
              totalMistakes +
              ' lần sai. ' +
              (totalMistakes ? 'Thử viết lại để giảm số lỗi.' : 'Bạn có thể chuyển sang chữ mới.'),
          );
        },
      });
    }
    controls.onclick = (e) => {
      const cmd = e.target.closest('button')?.dataset.lab;
      if (cmd === 'play' || cmd === 'stop') preview();
      if (cmd === 'trace' || cmd === 'blind') practice(cmd === 'blind');
      if (cmd === 'hint' && step < count) {
        writer.highlightStroke(step);
        message('Hãy viết lại nét ' + (step + 1) + ' theo đường vừa hiện.');
      }
    };
    strip.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const n = +b.dataset.step;
      if (practicing) {
        writer.highlightStroke(n);
        message('Đang gợi ý nét ' + (n + 1) + '. Bạn đang viết nét ' + (step + 1) + '.');
      } else preview(n);
    };
    ready();
    message('Chọn “Xem mẫu” để xem cả chữ hoặc chọn từng nét bên dưới.');
  }
  group = Math.floor(chars.indexOf(selected) / batch);
  list();
  await draw();
}
