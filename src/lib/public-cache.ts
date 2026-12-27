// For public reads only. Each process has its own short-lived LRU. Failed
// requests are removed immediately. Never share accounts, drafts or credentials.
export function publicCache<T>(
  load: (key: string) => Promise<T>,
  capacity: number,
  lifetime: number,
  now = Date.now,
) {
  const entries = new Map<string, { value: T; until: number }>();
  const pending = new Map<string, Promise<T>>();
  return (key: string): Promise<T> => {
    const hit = entries.get(key);
    if (hit) {
      entries.delete(key);
      if (hit.until > now()) {
        entries.set(key, hit);
        return Promise.resolve(hit.value);
      }
    }
    const inFlight = pending.get(key);
    if (inFlight) return inFlight;
    const task = Promise.resolve().then(() => load(key)).then(value => {
      if (entries.size >= capacity) entries.delete(entries.keys().next().value!);
      entries.set(key, { value, until: now() + lifetime });
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, task);
    return task;
  };
}
