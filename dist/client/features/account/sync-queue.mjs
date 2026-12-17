// One revision per document. A failed document must not starve unrelated work.
export function syncQueue({ snapshot, put, revisions }) {
  const dirty = new Set(),
    issues = new Map();
  let flight,
    stopped = false;
  function mark(kind) {
    dirty.add(kind);
  }
  async function drain() {
    if (stopped) return false;
    const attempted = new Map();
    while (!stopped) {
      const kind = [...dirty].find(
        (k) => issues.get(k) !== 409 && (!attempted.has(k) || attempted.get(k) !== snapshot(k)),
      );
      if (kind === undefined) break;
      const data = snapshot(kind);
      attempted.set(kind, data);
      try {
        const result = await put(kind, revisions.get(kind) || 0, data);
        if ([401, 403].includes(result.status)) {
          stopped = true;
          issues.set(kind, result.status);
          break;
        }
        if (result.status !== 200) {
          issues.set(kind, result.status);
          continue;
        }
        if (!Number.isSafeInteger(result.revision) || result.revision < 1) throw Error('revision');
        revisions.set(kind, result.revision);
        issues.delete(kind);
        if (data === snapshot(kind)) dirty.delete(kind);
      } catch {
        issues.set(kind, 0);
      }
    }
    return !dirty.size;
  }
  return {
    dirty,
    issues,
    mark,
    get stopped() {
      return stopped;
    },
    flush() {
      return (flight ??= Promise.resolve()
        .then(drain)
        .finally(() => {
          flight = null;
        }));
    },
  };
}
