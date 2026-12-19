// Some browsers send recognition audio to their own service. Recognition runs
// only after explicit interaction, and the draft is never submitted here.
let active;
export const listeningForSpeech = () => !!active;

export const recognitionType = (host = globalThis) =>
  host.SpeechRecognition || host.webkitSpeechRecognition;

export function cancelSpeechInput() {
  const previous = active;
  active = null;
  if (!previous) return;
  try {
    previous.abort();
  } catch {
    // A speech session may already have ended in the browser.
  }
}

export function speechError(code) {
  if (code === 'not-allowed' || code === 'service-not-allowed') {
    return 'Chưa có quyền hoặc dịch vụ nhận dạng bị tắt. Bạn vẫn có thể nhập câu.';
  }
  if (code === 'language-not-supported') {
    return 'Trình duyệt không nhận dạng được ngôn ngữ này. Bạn vẫn có thể nhập câu.';
  }
  if (code === 'audio-capture') {
    return 'Không tìm thấy micro. Kiểm tra micro hoặc nhập câu.';
  }
  if (code === 'no-speech') return 'Chưa nhận được lời nói. Thử nói lại hoặc nhập câu.';
  if (code === 'network') return 'Nhận dạng lời nói đang mất kết nối. Bạn vẫn có thể nhập câu.';
  return 'Chưa chuyển được giọng nói thành chữ. Thử lại hoặc nhập câu.';
}

export function beginSpeechInput({ locale, onText, onError, onEnd }, host = globalThis) {
  const Constructor = recognitionType(host);
  if (!Constructor) {
    onError('unsupported');
    onEnd();
    return null;
  }

  cancelSpeechInput();
  let speech;
  try {
    speech = new Constructor();
    speech.lang = locale;
    speech.continuous = false;
    speech.interimResults = false;
    speech.maxAlternatives = 1;
    speech.onresult = (event) => {
      if (active !== speech) return;
      const text = event.results[event.resultIndex]?.[0]?.transcript?.trim();
      if (text) onText(text);
    };
    speech.onerror = (event) => {
      if (active !== speech) return;
      onError(event.error);
    };
    speech.onend = () => {
      if (active !== speech) return;
      active = null;
      onEnd();
    };
    active = speech;
    speech.start();
    return speech;
  } catch {
    if (active === speech) active = null;
    onError('start-failed');
    onEnd();
    return null;
  }
}
