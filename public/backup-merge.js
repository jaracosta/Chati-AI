// Chati-AI — import a backup INTO what is already saved (nothing is deleted),
// and find duplicate characters. Pure functions: script.js reads and writes
// the storage, this file only decides what the merged data looks like.
(function (root) {
  "use strict";

  const CHARACTERS_KEY = "chatiCharacters";
  const CHATS_PREFIX = "chatiChats_";

  function parseList(value) {
    try {
      const list = JSON.parse(value || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  // current / imported: { local: {key: string}, appData: {key: string} }.
  // - Characters and groups: imported ones are added; one with the same id
  //   as a saved one is the same character, so the saved version is kept.
  // - Chats: imported chats are added to the character's list; a chat with
  //   the same id as a saved one is kept as saved.
  // - Every other key (memory, settings…) is added only if it is missing,
  //   so nothing already saved is overwritten.
  function mergeBackup(current, imported) {
    const local = { ...(current?.local || {}) };
    const appData = { ...(current?.appData || {}) };
    const stats = { addedCharacters: 0, addedGroups: 0, addedChats: 0, keptCharacters: 0 };

    const saved = parseList(appData[CHARACTERS_KEY]);
    const savedIds = new Set(saved.map(item => String(item?.id)));
    const incoming = parseList(imported?.appData?.[CHARACTERS_KEY]);
    for (const item of incoming) {
      if (!item || item.id === undefined || item.id === null) continue;
      if (savedIds.has(String(item.id))) {
        stats.keptCharacters += 1;
        continue;
      }
      saved.push(item);
      savedIds.add(String(item.id));
      if (item.isGroup) stats.addedGroups += 1;
      else stats.addedCharacters += 1;
    }
    if (incoming.length) appData[CHARACTERS_KEY] = JSON.stringify(saved);

    for (const [key, value] of Object.entries(imported?.appData || {})) {
      if (key === CHARACTERS_KEY || typeof value !== "string") continue;
      if (key.startsWith(CHATS_PREFIX)) {
        const chats = parseList(appData[key]);
        const chatIds = new Set(chats.map(chat => String(chat?.id)));
        let added = 0;
        for (const chat of parseList(value)) {
          if (!chat || chatIds.has(String(chat.id))) continue;
          chats.push(chat);
          chatIds.add(String(chat.id));
          added += 1;
        }
        if (added || appData[key] === undefined) appData[key] = JSON.stringify(chats);
        stats.addedChats += added;
        continue;
      }
      if (appData[key] === undefined || appData[key] === null) appData[key] = value;
    }

    for (const [key, value] of Object.entries(imported?.local || {})) {
      if (typeof value !== "string") continue;
      if (local[key] === undefined || local[key] === null) local[key] = value;
    }

    return { local, appData, stats };
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Same name and the same information (description, personality,
  // scenario, greeting) = a duplicate. Groups are not compared.
  function characterFingerprint(character) {
    return [
      character?.name,
      character?.description || character?.bio,
      character?.personality,
      character?.scenario,
      character?.greeting
    ].map(normalizeText).join("\u0001");
  }

  // Returns [[character, character, …], …]: each list holds characters that
  // are duplicates of each other, oldest first.
  function findDuplicateCharacters(characters) {
    const groups = new Map();
    for (const character of Array.isArray(characters) ? characters : []) {
      if (!character || character.isGroup || !normalizeText(character.name)) continue;
      const key = characterFingerprint(character);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(character);
    }
    return [...groups.values()]
      .filter(list => list.length > 1)
      .map(list => list.slice().sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0)));
  }

  // One chat as a backup's appData: the character (or the group and its
  // members) plus that one chat, memory included (it lives in the chat).
  // Importing the file adds it like any backup (mergeBackup).
  function buildChatExport(characters, characterId, chat) {
    const list = Array.isArray(characters) ? characters : [];
    const owner = list.find(item => String(item?.id) === String(characterId));
    if (!owner || !chat) return null;
    const members = owner.isGroup
      ? list.filter(item => !item?.isGroup && (owner.memberIds || []).some(id => String(id) === String(item?.id)))
      : [];
    return {
      [CHARACTERS_KEY]: JSON.stringify([...members, owner]),
      [CHATS_PREFIX + owner.id]: JSON.stringify([chat])
    };
  }

  const api = { mergeBackup, findDuplicateCharacters, characterFingerprint, buildChatExport };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ChatiBackupMerge = api;
})(typeof window !== "undefined" ? window : globalThis);
