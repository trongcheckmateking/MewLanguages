// Shared by the UI and the server. Store only revisioned progress and drafts,
// never the microphone stream, answer options or executable markup.
const chartSizes = { en: [26, 12, 8, 24], zh: [21, 36, 5, 8], ja: [46, 46, 25, 33, 8] };
export const wordCount = 18;
export function validBasics(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  return Object.entries(data).every(([name, value]) => {
    const mark = /^(en|zh|ja)-sound-(\d)-(0|[1-9]\d?)$/.exec(name);
    if (mark) return typeof value === 'boolean' && Number(mark[3]) < chartSizes[mark[1]][mark[2]];
    const item = /^(en|zh|ja)-(mix|word|sentence|draft)-(0|[1-9]\d?)$/.exec(name);
    if (!item || Number(item[3]) >= wordCount) return false;
    return item[2] === 'draft'
      ? typeof value === 'string' && value.length <= 350
      : typeof value === 'boolean';
  });
}
