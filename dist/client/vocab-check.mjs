// Shared by quick feedback and the completion button. These are surface checks.
const tokens = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('’', "'")
    .match(/[\p{L}\p{N}]+(?:'[\p{L}]+)*/gu) || [];
export function vocabChecks(word, text) {
  const phrase = tokens(word),
    sentence = tokens(text).map((token) => {
      const root = token.replace(/'s$/, '');
      return phrase.includes(root)
        ? root
        : phrase.includes(forms.get(root))
          ? forms.get(root)
          : token;
    });
  const found =
    phrase.length > 0 &&
    sentence.some((_, i) => phrase.every((token, j) => sentence[i + j] === token));
  const others = new Set(sentence.filter((x) => /^[a-z]/.test(x) && !phrase.includes(x)));
  const contexts = phrase.length > 1 ? 1 : 2;
  const checks = [
    { label: 'Có cụm từ “' + word + '” hoặc một biến thể đã hỗ trợ', pass: found },
    {
      label:
        contexts === 1
          ? 'Có thêm ngữ cảnh ngoài cụm từ mục tiêu'
          : 'Có ít nhất 2 từ khác nhau ngoài từ mục tiêu',
      pass: others.size >= contexts && sentence.length >= 3,
    },
    {
      label: 'Có chữ hoa đầu câu và dấu kết câu',
      pass: /^[A-Z]/.test(text) && /[.!?]$/.test(text),
    },
  ];
  const advice = usageAdvice(word, text);
  if (advice) checks.push({ label: advice, pass: false });
  return checks;
}
// Limited, explicit patterns. Do not block a learner on an uncertain grammar judgment.
export function usageAdvice(word, text) {
  const s = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (/^i (is|are)\b/.test(s))
    return 'Kiểm tra chủ ngữ I. Với động từ be ở hiện tại, thử dùng “I am”.';
  if (/^(we|they|you) (is|has)\b/.test(s))
    return 'Với we, they hoặc you ở hiện tại, thử dùng are hoặc have.';
  if (/^(he|she|it) (are|have)\b/.test(s))
    return 'Sau he, she hoặc it ở hiện tại, thử dùng is hoặc has.';
  if (
    word.toLowerCase() === 'deadline' &&
    (/\bdeadline(s)? (eat|eats|ate|drink|drinks|drank)\b/.test(s) ||
      /\b(eat|eats|ate|eating|drink|drinks|drank) (a |the |my |our )?deadline\b/.test(s))
  )
    return 'Deadline là hạn chót. Thử “meet a deadline” khi kịp hạn hoặc “miss a deadline” khi trễ hạn.';
  return '';
}
export function sentenceHint(word, text) {
  const [target, context] = vocabChecks(word, text);
  if (!target.pass)
    return 'Câu còn thiếu “' + word + '”. Hãy dùng đúng từ hoặc cụm này rồi thử lại.';
  if (!context.pass)
    return 'Hãy thêm ngữ cảnh cho “' + word + '”. Thử viết ai làm gì, ở đâu hoặc khi nào.';
  return '';
}
// Explicit roots avoid treating unrelated words as matches (e.g. "stationerys").
const forms = new Map();
for (const stem of 'invoice deadline photocopier drawer extension memo attachment cubicle receptionist department colleague agenda attendee chairperson venue presentation handout projector discussion proposal concern briefing allowance promotion supervisor shift period review ticket room seat hotel receipt product package customer client employee supplier contract report order meeting flight reservation office email manager discount refund payment passenger applicant document shipment'.split(
  ' ',
)) {
  forms.set(stem + 's', stem);
}
for (const line of [
  'directory directories',
  'inquiry inquiries',
  'salary salaries',
  'bonus bonuses',
  'vacancy vacancies',
  'company companies',
  'delivery deliveries',
  'send sends sent sending',
  'take takes took taken taking',
  'write writes wrote written writing',
  'buy buys bought buying',
  'pay pays paid paying',
  'meet meets met meeting',
  'sell sells sold selling',
  'make makes made making',
  'notify notifies notified notifying',
  'postpone postpones postponed postponing',
  'reschedule reschedules rescheduled rescheduling',
  'distribute distributes distributed distributing',
  'clarify clarifies clarified clarifying',
  'summarize summarizes summarized summarizing',
  'reimburse reimburses reimbursed reimbursing',
  'confirm confirms confirmed confirming',
  'raise raises raised raising',
  'follow follows followed following',
  'apply applies applied applying',
]) {
  const [root, ...variants] = line.split(' ');
  variants.forEach((form) => forms.set(form, root));
}
