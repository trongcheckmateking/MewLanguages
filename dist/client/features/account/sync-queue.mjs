// One revision per document. A failed document must not starve unrelated work.
export function syncQueue({ snapshot, put, revisions, rebase }) {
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
    const retried = new Set();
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
        // At most one automatic retry per document and flush. Another race
        // must leave an explicit conflict, without blocking unrelated saves.
        if (result.status === 409 && rebase && !retried.has(kind)) {
          const update = rebase(kind);
          if (
            update &&
            Number.isSafeInteger(update.revision) &&
            update.revision > (revisions.get(kind) || 0)
          ) {
            retried.add(kind);
            revisions.set(kind, update.revision);
            issues.delete(kind);
            attempted.delete(kind);
            if (update.synced) dirty.delete(kind);
            continue;
          }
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
