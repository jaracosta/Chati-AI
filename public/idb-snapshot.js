// Small IndexedDB key-value store for sync caches (cloud-db.js characters,
// message-cache.js messages). With a saved copy, opening the app downloads
// only what changed since last time instead of the whole account, which
// keeps Supabase bandwidth (egress) low. Every call fails soft: without
// IndexedDB the caches simply start empty.
(function (root) {
  "use strict";

  const DB_NAME = "chati-sync-cache";
  const STORE = "snapshots";
  let opening = null;

  function open() {
    if (opening) return opening;
    opening = new Promise((resolve, reject) => {
      if (!root.indexedDB) {
        reject(new Error("IndexedDB is unavailable."));
        return;
      }
      const request = root.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    opening.catch(() => {
      opening = null;
    });
    return opening;
  }

  async function run(mode, action) {
    const db = await open();
    return new Promise(resolve => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request ? request.result : undefined);
      tx.onerror = () => resolve(undefined);
      tx.onabort = () => resolve(undefined);
    });
  }

  async function load(key) {
    try {
      return (await run("readonly", store => store.get(key))) || null;
    } catch (_) {
      return null;
    }
  }

  async function save(key, value) {
    try {
      await run("readwrite", store => store.put(value, key));
    } catch (_) {}
  }

  async function remove(key) {
    try {
      await run("readwrite", store => store.delete(key));
    } catch (_) {}
  }

  root.ChatiSnapshots = { load, save, remove };
})(typeof window !== "undefined" ? window : globalThis);
