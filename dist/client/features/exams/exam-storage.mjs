// Only the database representation changes. Exports and API responses stay portable.
export const examWireLimit = 5000000;
export function packHistory(doc) {
  const papers = [],
    lookup = new Map();
  const history = doc.history.map((a) => {
    const key = JSON.stringify(a.ids);
    if (!lookup.has(key)) lookup.set(key, papers.push(a.ids) - 1);
    const answers = a.ids.map((id) => a.answers[id] ?? null);
    return { ...a, ids: lookup.get(key), answers };
  });
  return JSON.stringify(['exam-history-1', papers, { ...doc, history }]);
}
export function readStored(kind, content) {
  const data = JSON.parse(content);
  if (kind !== 'exams' || !Array.isArray(data) || data[0] !== 'exam-history-1') return data;
  const [, papers, doc] = data;
  doc.history = doc.history.map((a) => {
    const ids = papers[a.ids].slice();
    const answers = Object.fromEntries(
      ids.flatMap((id, i) => (a.answers[i] === null ? [] : [[id, a.answers[i]]])),
    );
    return { ...a, ids, answers };
  });
  return doc;
}
