// ============================================================
// CHATI-AI V4.0.5 — CLOUD DATABASE
//
// Generic cloud database layer for Chati-AI.
//
// Includes:
// - Authenticated cloud access
// - RLS-compatible user ownership
// - Upsert / read / soft delete / restore / purge
// - V4.0.5 optimistic conflict protection
//
// IMPORTANT:
// Private Chat and Private Group are NEVER allowed here.
// ============================================================

(() => {
  "use strict";


  // =========================
  // SUPABASE CONFIG
  // =========================

  const SUPABASE_URL =
    "https://pqnebvtbxwpizhzvrisu.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_Ywt13f_gR40wYhFANM76-A_RFc4BkHS";

  const CLOUD_ITEMS_URL =
    `${SUPABASE_URL}/rest/v1/cloud_items`;


  // =========================
  // PRIVATE / TEMPORARY TYPES
  // =========================

  const BLOCKED_ENTITY_TYPES =
    new Set([
      "private_chat",
      "private_group",
      "private_group_chat",
      "temporary_chat",
      "temporary_group"
    ]);


  function normalizeEntityType(
    entityType
  ) {
    return String(
      entityType || ""
    )
      .trim()
      .toLowerCase();
  }


  function assertAllowedEntityType(
    entityType
  ) {
    const normalized =
      normalizeEntityType(
        entityType
      );


    if (!normalized) {
      throw new Error(
        "Cloud entity type is required."
      );
    }


    if (
      BLOCKED_ENTITY_TYPES.has(
        normalized
      ) ||
      normalized.startsWith(
        "private_"
      ) ||
      normalized.startsWith(
        "temporary_"
      )
    ) {
      throw new Error(
        `Cloud sync blocked for private or temporary entity type: ${normalized}`
      );
    }


    return normalized;
  }


  function assertLocalId(
    localId
  ) {
    const normalized =
      String(
        localId || ""
      ).trim();


    if (!normalized) {
      throw new Error(
        "Cloud local_id is required."
      );
    }


    return normalized;
  }


  // =========================
  // AUTH
  // =========================

  async function getActiveSession() {
    if (
      !window.ChatiAuth
    ) {
      throw new Error(
        "ChatiAuth is unavailable."
      );
    }


    const {
      data,
      error
    } =
      await window.ChatiAuth
        .getSession();


    if (error) {
      throw error;
    }


    if (
      !data?.session
    ) {
      throw new Error(
        "You must sign in before using cloud data."
      );
    }


    return data.session;
  }


  // =========================
  // HTTP HELPERS
  // =========================

  async function parseResponse(
    response
  ) {
    const text =
      await response.text();


    let data =
      null;


    if (text) {
      try {
        data =
          JSON.parse(
            text
          );
      }

      catch {
        data =
          text;
      }
    }


    if (
      !response.ok
    ) {
      const message =
        data?.message ||
        data?.error ||
        (
          typeof data ===
          "string"

            ? data

            : `Cloud request failed with status ${response.status}.`
        );


      const error =
        new Error(
          message
        );


      error.status =
        response.status;


      error.data =
        data;


      throw error;
    }


    return data;
  }


  async function cloudRequest(
    url,
    options = {}
  ) {
    const session =
      await getActiveSession();


    const headers = {
      apikey:
        SUPABASE_PUBLISHABLE_KEY,

      Authorization:
        `Bearer ${session.access_token}`,

      ...options.headers
    };


    const response =
      await fetch(
        url,
        {
          ...options,
          headers
        }
      );


    const data =
      await parseResponse(
        response
      );


    return {
      data,

      user:
        session.user
    };
  }


  // =========================
  // PUT / UPSERT
  //
  // Used for:
  // - Creating new cloud rows
  // - Explicit/manual upserts
  //
  // V4.0.5 automatic edits should use
  // updateIfVersion() instead.
  // =========================

  async function put(
    entityType,
    localId,
    payload = {}
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const session =
      await getActiveSession();


    const url =
      `${CLOUD_ITEMS_URL}` +
      `?on_conflict=user_id,entity_type,local_id`;


    const response =
      await fetch(
        url,
        {
          method:
            "POST",

          headers: {
            apikey:
              SUPABASE_PUBLISHABLE_KEY,

            Authorization:
              `Bearer ${session.access_token}`,

            "Content-Type":
              "application/json",

            Prefer:
              "resolution=merge-duplicates,return=representation"
          },

          body:
            JSON.stringify({
              user_id:
                session.user.id,

              entity_type:
                type,

              local_id:
                id,

              payload:
                payload ?? {},

              deleted_at:
                null
            })
        }
      );


    const data =
      await parseResponse(
        response
      );


    return (
      data?.[0] ??
      null
    );
  }


  // =========================
  // GET ONE
  // =========================

  async function get(
    entityType,
    localId,
    {
      includeDeleted = false
    } = {}
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "entity_type",
      `eq.${type}`
    );


    params.set(
      "local_id",
      `eq.${id}`
    );


    if (
      !includeDeleted
    ) {
      params.set(
        "deleted_at",
        "is.null"
      );
    }


    params.set(
      "limit",
      "1"
    );


    const {
      data
    } =
      await cloudRequest(
        `${CLOUD_ITEMS_URL}?${params.toString()}`
      );


    return (
      data?.[0] ??
      null
    );
  }


  // =========================
  // GET MANY
  // =========================

  // =========================
  // CHARACTER CACHE
  //
  // Sync used to download every character (with its whole profile) on
  // every run: hundreds of times a day, most of Supabase's bandwidth. Now
  // the rows are kept here (and in IndexedDB between visits) and only rows
  // changed since the last run are asked for. Everything is downloaded
  // again once a day, which also drops rows purged on another device.
  // =========================

  const ITEMS_FULL_REFRESH_MS =
    24 * 60 * 60 * 1000;

  const ITEMS_OVERLAP_MS =
    5000;

  const itemsCache =
    new Map();

  const itemsLoading =
    new Map();

  function rowTime(row) {
    const ms =
      Date.parse(
        String(row?.updated_at || "")
          .replace(/(\.\d{3})\d+/, "$1")
      );
    return Number.isFinite(ms) ? ms : 0;
  }

  function isNewerRow(incoming, existing) {
    if (!existing) return true;
    const a = Number(incoming.version);
    const b = Number(existing.version);
    if (Number.isFinite(a) && Number.isFinite(b) && a !== b) return a > b;
    return rowTime(incoming) >= rowTime(existing);
  }

  async function fetchItems(session, type, sinceIso) {
    const params =
      new URLSearchParams();
    params.set("user_id", `eq.${session.user.id}`);
    params.set("entity_type", `eq.${type}`);
    if (sinceIso) params.set("updated_at", `gte.${sinceIso}`);
    params.set("order", "updated_at.asc");
    const { data } =
      await cloudRequest(
        `${CLOUD_ITEMS_URL}?${params.toString()}`
      );
    return Array.isArray(data) ? data : [];
  }

  function saveItemsSnapshot(key, entry) {
    window.ChatiSnapshots?.save(
      "items:" + key,
      {
        rows: [...entry.rows.values()],
        cursor: entry.cursor,
        loadedAt: entry.loadedAt
      }
    );
  }

  async function refreshItems(session, type) {
    const key =
      session.user.id + ":" + type;

    let entry =
      itemsCache.get(key) || null;

    if (!entry) {
      const snapshot =
        await window.ChatiSnapshots?.load("items:" + key);
      if (
        snapshot &&
        Array.isArray(snapshot.rows) &&
        Date.now() - Number(snapshot.loadedAt || 0) < ITEMS_FULL_REFRESH_MS
      ) {
        entry = {
          rows: new Map(snapshot.rows.map(row => [row.id, row])),
          cursor: Number(snapshot.cursor) || 0,
          loadedAt: Number(snapshot.loadedAt)
        };
      }
    }

    if (
      !entry ||
      Date.now() - entry.loadedAt > ITEMS_FULL_REFRESH_MS
    ) {
      const rows =
        await fetchItems(session, type, null);
      entry = {
        rows: new Map(rows.map(row => [row.id, row])),
        cursor: rows.reduce((max, row) => Math.max(max, rowTime(row)), 0),
        loadedAt: Date.now()
      };
      itemsCache.set(key, entry);
      saveItemsSnapshot(key, entry);
      return entry;
    }

    const changed =
      await fetchItems(
        session,
        type,
        new Date(Math.max(0, entry.cursor - ITEMS_OVERLAP_MS)).toISOString()
      );

    let updated = false;
    for (const row of changed) {
      if (isNewerRow(row, entry.rows.get(row.id))) {
        entry.rows.set(row.id, row);
        updated = true;
      }
      entry.cursor = Math.max(entry.cursor, rowTime(row));
    }

    itemsCache.set(key, entry);
    if (updated) saveItemsSnapshot(key, entry);
    return entry;
  }

  async function getAllCached(session, type, includeDeleted) {
    const key =
      session.user.id + ":" + type;
    // Calls that overlap share one request.
    let pending =
      itemsLoading.get(key);
    if (!pending) {
      pending =
        refreshItems(session, type)
          .finally(() => itemsLoading.delete(key));
      itemsLoading.set(key, pending);
    }
    const entry =
      await pending;
    return [...entry.rows.values()]
      .filter(row => includeDeleted || row.deleted_at == null)
      .sort((a, b) => rowTime(a) - rowTime(b))
      .map(row => JSON.parse(JSON.stringify(row)));
  }

  function forgetCachedItem(userId, type, localId) {
    const key =
      userId + ":" + type;
    const entry =
      itemsCache.get(key);
    if (!entry) return;
    for (const [id, row] of entry.rows) {
      if (String(row.local_id) === String(localId)) entry.rows.delete(id);
    }
    saveItemsSnapshot(key, entry);
  }

  async function getAll(
    entityType = null,
    {
      includeDeleted = false,
      since = null
    } = {}
  ) {
    const session =
      await getActiveSession();

    if (
      entityType &&
      !since
    ) {
      return getAllCached(
        session,
        assertAllowedEntityType(
          entityType
        ),
        includeDeleted
      );
    }


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    if (
      entityType
    ) {
      const type =
        assertAllowedEntityType(
          entityType
        );


      params.set(
        "entity_type",
        `eq.${type}`
      );
    }


    if (
      !includeDeleted
    ) {
      params.set(
        "deleted_at",
        "is.null"
      );
    }


    if (
      since
    ) {
      const date =
        new Date(
          since
        );


      if (
        Number.isNaN(
          date.getTime()
        )
      ) {
        throw new Error(
          "Invalid sync timestamp."
        );
      }


      params.set(
        "updated_at",
        `gt.${date.toISOString()}`
      );
    }


    params.set(
      "order",
      "updated_at.asc"
    );


    const {
      data
    } =
      await cloudRequest(
        `${CLOUD_ITEMS_URL}?${params.toString()}`
      );


    return Array.isArray(
      data
    )
      ? data
      : [];
  }


  // =========================
  // SOFT DELETE
  //
  // Keeps a tombstone in cloud.
  // =========================

  async function remove(
    entityType,
    localId
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "entity_type",
      `eq.${type}`
    );


    params.set(
      "local_id",
      `eq.${id}`
    );


    const response =
      await fetch(
        `${CLOUD_ITEMS_URL}?${params.toString()}`,
        {
          method:
            "PATCH",

          headers: {
            apikey:
              SUPABASE_PUBLISHABLE_KEY,

            Authorization:
              `Bearer ${session.access_token}`,

            "Content-Type":
              "application/json",

            Prefer:
              "return=representation"
          },

          body:
            JSON.stringify({
              deleted_at:
                new Date()
                  .toISOString()
            })
        }
      );


    const data =
      await parseResponse(
        response
      );


    return (
      data?.[0] ??
      null
    );
  }


  // =========================
  // RESTORE SOFT-DELETED ITEM
  // =========================

  async function restore(
    entityType,
    localId
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "entity_type",
      `eq.${type}`
    );


    params.set(
      "local_id",
      `eq.${id}`
    );


    const response =
      await fetch(
        `${CLOUD_ITEMS_URL}?${params.toString()}`,
        {
          method:
            "PATCH",

          headers: {
            apikey:
              SUPABASE_PUBLISHABLE_KEY,

            Authorization:
              `Bearer ${session.access_token}`,

            "Content-Type":
              "application/json",

            Prefer:
              "return=representation"
          },

          body:
            JSON.stringify({
              deleted_at:
                null
            })
        }
      );


    const data =
      await parseResponse(
        response
      );


    return (
      data?.[0] ??
      null
    );
  }


  // =========================
  // PERMANENT DELETE
  //
  // Mainly for tests / maintenance.
  // Normal sync should prefer remove().
  // =========================

  async function purge(
    entityType,
    localId
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "entity_type",
      `eq.${type}`
    );


    params.set(
      "local_id",
      `eq.${id}`
    );


    const response =
      await fetch(
        `${CLOUD_ITEMS_URL}?${params.toString()}`,
        {
          method:
            "DELETE",

          headers: {
            apikey:
              SUPABASE_PUBLISHABLE_KEY,

            Authorization:
              `Bearer ${session.access_token}`,

            Prefer:
              "return=representation"
          }
        }
      );


    const data =
      await parseResponse(
        response
      );


    // A purged row leaves nothing behind to sync: drop it from the cache.
    forgetCachedItem(
      session.user.id,
      type,
      id
    );


    return (
      data?.[0] ??
      null
    );
  }


  // ============================================================
  // V4.0.5 — OPTIMISTIC CONCURRENCY
  //
  // Every update can require an expected version.
  //
  // Example:
  //
  // Device A reads version 5
  // Device B updates -> cloud becomes version 6
  // Device A tries update with expected version 5
  // -> zero rows match
  // -> update rejected
  //
  // This prevents stale devices from silently overwriting
  // newer data.
  // ============================================================


  // =========================
  // VALIDATE EXPECTED VERSION
  // =========================

  function assertExpectedVersion(
    expectedVersion
  ) {
    const version =
      Number(
        expectedVersion
      );


    if (
      !Number.isInteger(
        version
      ) ||
      version < 1
    ) {
      throw new Error(
        "A valid expected cloud version is required."
      );
    }


    return version;
  }


  // =========================
  // CONDITIONAL PATCH
  // =========================

  async function patchIfVersion(
    entityType,
    localId,
    expectedVersion,
    changes = {}
  ) {
    const type =
      assertAllowedEntityType(
        entityType
      );


    const id =
      assertLocalId(
        localId
      );


    const version =
      assertExpectedVersion(
        expectedVersion
      );


    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "entity_type",
      `eq.${type}`
    );


    params.set(
      "local_id",
      `eq.${id}`
    );


    // This is the concurrency lock.
    params.set(
      "version",
      `eq.${version}`
    );


    // Never allow arbitrary columns
    // through this function.
    const safeChanges =
      {};


    if (
      Object.prototype
        .hasOwnProperty
        .call(
          changes,
          "payload"
        )
    ) {
      safeChanges.payload =
        changes.payload ??
        {};
    }


    if (
      Object.prototype
        .hasOwnProperty
        .call(
          changes,
          "deleted_at"
        )
    ) {
      safeChanges.deleted_at =
        changes.deleted_at;
    }


    if (
      !Object.keys(
        safeChanges
      ).length
    ) {
      throw new Error(
        "No allowed cloud changes were provided."
      );
    }


    const response =
      await fetch(
        `${CLOUD_ITEMS_URL}?${params.toString()}`,
        {
          method:
            "PATCH",

          headers: {
            apikey:
              SUPABASE_PUBLISHABLE_KEY,

            Authorization:
              `Bearer ${session.access_token}`,

            "Content-Type":
              "application/json",

            Prefer:
              "return=representation"
          },

          body:
            JSON.stringify(
              safeChanges
            )
        }
      );


    const data =
      await parseResponse(
        response
      );


    // HTTP 200 + [] means the request itself
    // was valid, but no row matched the version.
    //
    // That means the caller has stale data.
    if (
      !Array.isArray(
        data
      ) ||
      !data.length
    ) {
      return null;
    }


    return data[0];
  }


  // =========================
  // UPDATE IF VERSION MATCHES
  // =========================

  async function updateIfVersion(
    entityType,
    localId,
    expectedVersion,
    payload = {}
  ) {
    return patchIfVersion(
      entityType,
      localId,
      expectedVersion,
      {
        payload:
          payload ?? {},

        deleted_at:
          null
      }
    );
  }


  // =========================
  // DELETE IF VERSION MATCHES
  // =========================

  async function removeIfVersion(
    entityType,
    localId,
    expectedVersion
  ) {
    return patchIfVersion(
      entityType,
      localId,
      expectedVersion,
      {
        deleted_at:
          new Date()
            .toISOString()
      }
    );
  }


  // =========================
  // RESTORE IF VERSION MATCHES
  // =========================

  async function restoreIfVersion(
    entityType,
    localId,
    expectedVersion
  ) {
    return patchIfVersion(
      entityType,
      localId,
      expectedVersion,
      {
        deleted_at:
          null
      }
    );
  }


  // =========================
  // CONNECTION TEST
  // =========================

  async function testConnection() {
    const session =
      await getActiveSession();


    const params =
      new URLSearchParams();


    params.set(
      "user_id",
      `eq.${session.user.id}`
    );


    params.set(
      "select",
      "id"
    );


    params.set(
      "limit",
      "1"
    );


    await cloudRequest(
      `${CLOUD_ITEMS_URL}?${params.toString()}`
    );


    return {
      ok:
        true,

      userId:
        session.user.id
    };
  }


  // =========================
  // PUBLIC CLOUD API
  // =========================

  window.ChatiCloud =
    Object.freeze({
      // Existing API
      put,
      get,
      getAll,
      remove,
      restore,
      purge,

      // V4.0.5 — conflict protection
      updateIfVersion,
      removeIfVersion,
      restoreIfVersion,

      testConnection
    });


  console.log(
    "[Chati-AI Cloud] V4.0.5 conflict protection ready."
  );

})();