// Keep a detached baseline. Exam screens edit the open document in place.
// If history was reordered, edited or removed, let the existing full PUT handle it.
export function examChange(previous, current) {
  if (!Array.isArray(previous) || !Array.isArray(current?.history)) return null;
  const n = current.history.length - previous.length;
  if (
    n < 0 ||
    n > 32 ||
    previous.some((a, i) => JSON.stringify(a) !== JSON.stringify(current.history[i + n]))
  )
    return null;
  return { ...current, history: current.history.slice(0, n) };
}
