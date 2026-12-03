// Incremental message download for cloud sync.
//
// Every sync used to download every message of every chat, one query per
// chat (~140 reads per message sent). The database stamps updated_at on
// every insert and update (soft deletes included), so after a chat has been
// downloaded once, only rows changed since then are needed — and one query
// for the whole account finds them.
//
// How it stays correct:
// - The change cursor starts at the newest updated_at in the account BEFORE
//   any chat is downloaded, and only moves forward with change results, so a
//   change made after a chat was downloaded is always picked up.
// - Each change query overlaps the previous one by a few seconds (rows are
//   merged by id, newest version wins), so rows committed slightly out of
//   order are not missed.
// - Empty chats are not cached, and every chat is fully re-downloaded every
//   15 minutes, which also clears messages purged on another device.
//
// Plain script for the browser (window.ChatiMessageCache); tests import it.
(function (root) {
  "use strict";

  function toMs(value) {
    if (value == null || value === "") return 0;
    if (typeof value === "number") return value;
    // Postgres sends microseconds; keep milliseconds for every browser.
    const text = String(value).replace(/(\.\d{3})\d+/, "$1");
    const ms = Date.parse(text);
    return Number.isFinite(ms) ? ms : 0;
  }

  function copy(row) {
    try {
      return typeof structuredClone === "function" ? structuredClone(row) : JSON.parse(JSON.stringify(row));
    } catch (_) {
      return Object.assign({}, row);
    }
  }

  function byOrder(a, b) {
    return (Number(a.sort_index) || 0) - (Number(b.sort_index) || 0) ||
      toMs(a.created_at) - toMs(b.created_at);
  }

  function isNewer(incoming, existing) {
    if (!existing) return true;
    const a = Number(incoming.version);
    const b = Number(existing.version);
    if (Number.isFinite(a) && Number.isFinite(b) && a !== b) return a > b;
    return toMs(incoming.updated_at) >= toMs(existing.updated_at);
  }

  function createMessageCache({
    fetchConversation,
    fetchChangedSince,
    fetchNewestUpdatedAt,
    // Optional: every message of the account in a few paged queries. With
    // it, a fresh page load downloads everything at once instead of one
    // query per chat (96 chats = 96 requests, 30-50 seconds).
    fetchAll = null,
    // Optional: { load(), save(snapshot) } — keeps the downloaded messages
    // between visits (IndexedDB), so opening the app asks only for changes.
    persist = null,
    saveDelayMs = 1500,
    now = () => Date.now(),
    deltaIntervalMs = 1500,
    fullRefreshMs = 15 * 60 * 1000,
    overlapMs = 5000
  } = {}) {
    let userId = null;
    let cursor = null; // ms; null until the starting point is known
    let lastDeltaAt = 0;
    let deltaPromise = null;
    // Set by realtime events: the next read must ask for changes, however
    // recently the last change query ran.
    let stale = false;
    const chats = new Map(); // conversationId -> { rows: Map(id -> row), loadedAt }
    // Bulk mode (fetchAll): when everything was last downloaded, and chats
    // dropped since then (they are downloaded again on their own).
    let allLoadedAt = null;
    let allPromise = null;
    const forgotten = new Set();
    let restoreTried = false;
    let saveTimer = null;

    function scheduleSave() {
      if (!persist || allLoadedAt == null) return;
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = null;
        if (allLoadedAt == null) return;
        const rows = [];
        for (const entry of chats.values()) for (const row of entry.rows.values()) rows.push(row);
        Promise.resolve(persist.save({
          userId,
          cursor,
          allLoadedAt,
          forgotten: [...forgotten],
          rows
        })).catch(() => {});
      }, saveDelayMs);
    }

    // The copy saved on this device by an earlier visit, if it is recent.
    async function restore() {
      if (!persist || restoreTried) return false;
      restoreTried = true;
      let snapshot = null;
      try {
        snapshot = await persist.load();
      } catch (_) {
        return false;
      }
      if (
        !snapshot ||
        snapshot.userId !== userId ||
        !Array.isArray(snapshot.rows) ||
        !Number.isFinite(Number(snapshot.allLoadedAt)) ||
        now() - Number(snapshot.allLoadedAt) > fullRefreshMs
      ) return false;
      chats.clear();
      forgotten.clear();
      for (const id of snapshot.forgotten || []) forgotten.add(id);
      for (const row of snapshot.rows) {
        let entry = chats.get(row.conversation_id);
        if (!entry) {
          entry = { rows: new Map(), loadedAt: Number(snapshot.allLoadedAt) };
          chats.set(row.conversation_id, entry);
        }
        entry.rows.set(row.id, row);
      }
      cursor = Number(snapshot.cursor) || 0;
      allLoadedAt = Number(snapshot.allLoadedAt);
      // Ask for what changed while the app was closed.
      stale = true;
      return true;
    }
    const stats = { fullLoads: 0, deltaQueries: 0, deltaRows: 0, cacheHits: 0 };

    function reset(nextUserId = null) {
      userId = nextUserId;
      allLoadedAt = null;
      allPromise = null;
      restoreTried = false;
      forgotten.clear();
      cursor = null;
      lastDeltaAt = 0;
      deltaPromise = null;
      stale = false;
      chats.clear();
    }

    async function ensureCursor() {
      if (cursor != null) return;
      cursor = toMs(await fetchNewestUpdatedAt());
    }

    function merge(row) {
      let entry = chats.get(row.conversation_id);
      // Bulk mode knows every chat, so a row for an unknown one belongs to a
      // chat that had no messages yet: start it here.
      if (!entry && allLoadedAt != null && !forgotten.has(row.conversation_id)) {
        entry = { rows: new Map(), loadedAt: allLoadedAt };
        chats.set(row.conversation_id, entry);
      }
      if (!entry) return;
      if (isNewer(row, entry.rows.get(row.id))) entry.rows.set(row.id, row);
    }

    async function runDelta() {
      const since = new Date(Math.max(0, cursor - overlapMs)).toISOString();
      const rows = await fetchChangedSince(since);
      stats.deltaQueries += 1;
      stats.deltaRows += rows.length;
      for (const row of rows) {
        merge(row);
        cursor = Math.max(cursor, toMs(row.updated_at));
      }
      lastDeltaAt = now();
      if (rows.length) scheduleSave();
    }

    async function refreshChanges() {
      // A query already running may have started before the newest change:
      // wait for it, then run again if something changed meanwhile.
      if (deltaPromise) await deltaPromise.catch(() => {});
      if (!stale && now() - lastDeltaAt < deltaIntervalMs) return;
      if (!deltaPromise) {
        stale = false;
        deltaPromise = runDelta()
          .catch(error => {
            stale = true;
            throw error;
          })
          .finally(() => {
            deltaPromise = null;
          });
      }
      await deltaPromise;
    }

    function markStale() {
      stale = true;
    }

    // Downloads every message of the account (bulk mode), on the first read
    // and again every fullRefreshMs (which also clears purged messages).
    async function loadAll() {
      if (allPromise) return allPromise;
      allPromise = (async () => {
        const startedUser = userId;
        // A change announced while this runs sets stale again, so the next
        // read asks for it.
        stale = false;
        const rows = await fetchAll();
        if (startedUser !== userId) return;
        chats.clear();
        forgotten.clear();
        const loadedAt = now();
        let newest = 0;
        for (const row of rows) {
          let entry = chats.get(row.conversation_id);
          if (!entry) {
            entry = { rows: new Map(), loadedAt };
            chats.set(row.conversation_id, entry);
          }
          if (isNewer(row, entry.rows.get(row.id))) entry.rows.set(row.id, row);
          newest = Math.max(newest, toMs(row.updated_at));
        }
        stats.fullLoads += 1;
        if (newest) cursor = newest;
        else await ensureCursor();
        allLoadedAt = loadedAt;
        lastDeltaAt = loadedAt;
        scheduleSave();
      })().finally(() => {
        allPromise = null;
      });
      return allPromise;
    }

    async function getMessages(conversationId, { includeDeleted = false, since = null, currentUserId = null } = {}) {
      if (currentUserId && currentUserId !== userId) reset(currentUserId);

      let entry;
      if (fetchAll) {
        if (allLoadedAt == null && await restore()) {
          // Restored from this device: only the changes are downloaded.
        }
        const fresh = allLoadedAt == null || now() - allLoadedAt > fullRefreshMs;
        if (fresh) await loadAll();
        else await refreshChanges();
        entry = chats.get(conversationId) || null;
        if (!entry && !forgotten.has(conversationId)) {
          // Known to have no messages yet.
          entry = { rows: new Map(), loadedAt: allLoadedAt };
          chats.set(conversationId, entry);
        }
        if (entry && !fresh) stats.cacheHits += 1;
        if (!entry) {
          forgotten.delete(conversationId);
          const rows = await fetchConversation(conversationId);
          stats.fullLoads += 1;
          entry = { rows: new Map(rows.map(row => [row.id, row])), loadedAt: now() };
          chats.set(conversationId, entry);
        }
        return listRows(entry, includeDeleted, since);
      }

      await ensureCursor();

      entry = chats.get(conversationId);
      if (entry && now() - entry.loadedAt > fullRefreshMs) {
        chats.delete(conversationId);
        entry = null;
      }

      if (entry) {
        await refreshChanges();
        entry = chats.get(conversationId) || null;
        if (entry) stats.cacheHits += 1;
      }

      if (!entry) {
        const rows = await fetchConversation(conversationId);
        stats.fullLoads += 1;
        if (rows.length) {
          entry = { rows: new Map(rows.map(row => [row.id, row])), loadedAt: now() };
          chats.set(conversationId, entry);
        } else {
          entry = { rows: new Map(), loadedAt: now() };
        }
      }

      return listRows(entry, includeDeleted, since);
    }

    function listRows(entry, includeDeleted, since) {
      const sinceMs = since == null ? null : toMs(since);
      return [...entry.rows.values()]
        .filter(row => includeDeleted || row.deleted_at == null)
        .filter(row => sinceMs == null || toMs(row.updated_at) > sinceMs)
        .sort(byOrder)
        .map(copy);
    }

    // A row this device just wrote: keep the cache current right away.
    function remember(row) {
      if (row && row.id && row.conversation_id) {
        merge(row);
        scheduleSave();
      }
    }

    // Hard deletes leave no row behind to sync, so drop them here.
    function forgetMessage(conversationId, localId) {
      const entry = chats.get(conversationId);
      if (!entry) return;
      for (const [id, row] of entry.rows) if (row.local_id === localId) entry.rows.delete(id);
      scheduleSave();
    }

    function forgetConversation(conversationId) {
      if (conversationId) {
        chats.delete(conversationId);
        if (allLoadedAt != null) forgotten.add(conversationId);
        scheduleSave();
      } else {
        chats.clear();
        allLoadedAt = null;
        forgotten.clear();
        if (persist) Promise.resolve(persist.save(null)).catch(() => {});
      }
    }

    return {
      getMessages,
      remember,
      forgetMessage,
      forgetConversation,
      markStale,
      reset,
      stats: () => Object.assign({ cachedChats: chats.size, cursor }, stats)
    };
  }

  root.ChatiMessageCache = { createMessageCache, toMs };
})(typeof window !== "undefined" ? window : globalThis);
