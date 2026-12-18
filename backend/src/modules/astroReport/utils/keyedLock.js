/**
 * Runs async tasks one at a time per key (in this process). Used so two
 * simultaneous identical booking requests can't both pass the "recent pending
 * booking" check and create duplicates. Single-instance protection: if you run
 * several instances, add a database advisory lock as well.
 */
export const createKeyedLock = () => {
  const tails = new Map();

  return async (key, task) => {
    const previous = tails.get(key) ?? Promise.resolve();
    let release;
    const current = new Promise((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => current);
    tails.set(key, tail);

    await previous;
    try {
      return await task();
    } finally {
      release();
      if (tails.get(key) === tail) tails.delete(key);
    }
  };
};