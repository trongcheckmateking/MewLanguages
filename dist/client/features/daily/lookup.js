import { icon } from '../../ui.js';
import { profile } from '../account/account.js';

let bookmarks;
export const englishBookmarks = () => bookmarks;
export function localeFor(track, text = '') {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja';
  if (/\p{Script=Han}/u.test(text)) return track === 'jlpt' ? 'ja' : 'zh';
  return track === 'hsk' ? 'zh' : track === 'jlpt' ? 'ja' : 'en';
}
export function bindLookup(main, adapter) {
  bookmarks = adapter;
  const trigger = document.createElement('button');
  trigger.className = 'dy-lookup-btn btn primary';
  trigger.innerHTML = icon('search') + 'Tra từ';
  trigger.hidden = true;
  const dialog = document.createElement('dialog');
  dialog.className = 'dy-lookup';
  dialog.setAttribute('aria-label', 'Tra từ trong bài');
  document.body.append(trigger, dialog);
  let selected = '',
    lang = '';
  let returnPoint;
  function fitKeyboard() {
    const view = window.visualViewport;
    if (dialog.open && view) {
      dialog.style.setProperty('--lookup-height', Math.floor(view.height * 0.88) + 'px');
      dialog.style.setProperty('--lookup-y', Math.round(view.offsetTop + view.height / 2) + 'px');
    }
  }
  function hide() {
    trigger.hidden = true;
  }
  function clear() {
    hide();
    selected = '';
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
  }
  window.addEventListener('hashchange', clear);
  dialog.onclose = () => {
    if (dialog.open) return;
    window.visualViewport?.removeEventListener('resize', fitKeyboard);
    window.visualViewport?.removeEventListener('scroll', fitKeyboard);
    if (returnPoint?.isConnected) returnPoint.focus({ preventScroll: true });
    returnPoint = null;
    clear();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest('[data-close-lookup]')) clear();
  };
  trigger.onpointerdown = (e) => e.preventDefault();
  trigger.onclick = async () => {
    if (!selected) return;
    const seed = selected,
      locale = lang;
    hide();
    dialog.innerHTML = `<div class="dy"><button class="btn" data-close-lookup>Đóng</button><section role="region" aria-label="Từ điển"><p role="status">Đang tra từ…</p></section></div>`;
    const el = dialog.querySelector('section');
    dialog.showModal();
    fitKeyboard();
    window.visualViewport?.addEventListener('resize', fitKeyboard);
    window.visualViewport?.addEventListener('scroll', fitKeyboard);
    try {
      const { lookup } = await import('./dictionary.js');
      if (el.isConnected) lookup(el, locale, seed);
    } catch {
      el.textContent = 'Chưa mở được từ điển. Vui lòng thử lại khi có mạng.';
    }
  };
  document.addEventListener('selectionchange', () => {
    if (dialog.open) return;
    hide();
    const [page, t] = location.hash.slice(1).split('/');
    if (
      ![
        'today',
        'lesson',
        'word',
        'review',
        'sprint',
        'unit',
        'hsk',
        'keys',
        'stories',
        'skill',
        'drill',
        'sentences',
      ].includes(page)
    )
      return;
    const selection = window.getSelection();
    if (
      !selection?.rangeCount ||
      selection.isCollapsed ||
      !main.contains(selection.anchorNode) ||
      !main.contains(selection.focusNode)
    )
      return;
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const parent = container.nodeType === 1 ? container : container.parentElement;
    if (
      !parent ||
      parent.closest(
        'input,textarea,dialog,[contenteditable],.at-verbatim,[data-tutor-test="true"]',
      ) ||
      document.activeElement?.matches('input,textarea,[contenteditable]')
    )
      return;
    const value = selection.toString().trim();
    if (!value || value.length > 72 || value.includes('\n')) return;
    returnPoint =
      parent.closest('button,a,summary,[tabindex]') ||
      parent.closest('article,section')?.querySelector('[tabindex="-1"]') ||
      main;
    selected = value;
    lang = localeFor(page === 'today' ? t : profile().track, selected);
    trigger.hidden = false;
  });
}
