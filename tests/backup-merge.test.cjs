const test = require('node:test');
const assert = require('node:assert/strict');
// The app loads it as a plain script: it sets globalThis.ChatiBackupMerge.
require('../public/backup-merge.js');
const { mergeBackup, findDuplicateCharacters } = globalThis.ChatiBackupMerge;

const chars = list => JSON.stringify(list);

test('import adds new characters and chats without replacing or deleting saved ones', () => {
  const current = {
    local: { chatiTheme: 'dark' },
    appData: {
      chatiCharacters: chars([{ id: 1, name: 'Mia', bio: 'saved version' }]),
      chatiChats_1: chars([{ id: 'a', messages: [{ text: 'saved' }] }])
    }
  };
  const imported = {
    local: { chatiTheme: 'light', chatiOther: 'x' },
    appData: {
      chatiCharacters: chars([
        { id: 1, name: 'Mia', bio: 'old exported version' },
        { id: 2, name: 'Toge' },
        { id: 3, name: 'Team', isGroup: true, memberIds: [1, 2] }
      ]),
      chatiChats_1: chars([{ id: 'a', messages: [{ text: 'old' }] }, { id: 'b', messages: [] }]),
      chatiChats_2: chars([{ id: 'c', messages: [] }]),
      chatiMemory_2: '{"facts":[]}'
    }
  };
  const { local, appData, stats } = mergeBackup(current, imported);
  const list = JSON.parse(appData.chatiCharacters);
  assert.deepEqual(list.map(c => c.id), [1, 2, 3]);
  assert.equal(list[0].bio, 'saved version', 'saved character kept');
  assert.deepEqual(JSON.parse(appData.chatiChats_1).map(c => c.id), ['a', 'b']);
  assert.equal(JSON.parse(appData.chatiChats_1)[0].messages[0].text, 'saved', 'saved chat kept');
  assert.deepEqual(JSON.parse(appData.chatiChats_2).map(c => c.id), ['c']);
  assert.equal(appData.chatiMemory_2, '{"facts":[]}');
  assert.equal(local.chatiTheme, 'dark', 'settings not overwritten');
  assert.equal(local.chatiOther, 'x');
  assert.deepEqual(stats, { addedCharacters: 1, addedGroups: 1, addedChats: 2, keptCharacters: 1 });
});

test('importing the same backup twice adds nothing the second time', () => {
  const imported = { local: {}, appData: { chatiCharacters: chars([{ id: 9, name: 'Ana' }]), chatiChats_9: chars([{ id: 'x' }]) } };
  const once = mergeBackup({ local: {}, appData: {} }, imported);
  const twice = mergeBackup(once, imported);
  assert.equal(JSON.parse(twice.appData.chatiCharacters).length, 1);
  assert.equal(JSON.parse(twice.appData.chatiChats_9).length, 1);
  assert.deepEqual(twice.stats, { addedCharacters: 0, addedGroups: 0, addedChats: 0, keptCharacters: 1 });
});

test('duplicates: same name and information, groups ignored', () => {
  const sets = findDuplicateCharacters([
    { id: 1, name: 'Mia', description: 'A thief.', personality: 'Sly', createdAt: 20 },
    { id: 2, name: ' mia ', description: 'A  thief.', personality: 'sly', createdAt: 10 },
    { id: 3, name: 'Mia', description: 'A different Mia.', personality: 'Sly' },
    { id: 4, name: 'Team', isGroup: true },
    { id: 5, name: 'Team', isGroup: true }
  ]);
  assert.equal(sets.length, 1);
  assert.deepEqual(sets[0].map(c => c.id), [2, 1], 'oldest first');
});

test('chat export holds the character (or group + members) and only that chat', () => {
  const { buildChatExport } = globalThis.ChatiBackupMerge;
  const list = [{ id: 1, name: 'Mia' }, { id: 2, name: 'Toge' }, { id: 3, name: 'Team', isGroup: true, memberIds: [1, 2] }, { id: 4, name: 'Other' }];
  const solo = buildChatExport(list, 1, { id: 'a', memory: { facts: ['x'] } });
  assert.deepEqual(JSON.parse(solo.chatiCharacters).map(c => c.id), [1]);
  assert.deepEqual(JSON.parse(solo.chatiChats_1), [{ id: 'a', memory: { facts: ['x'] } }]);
  const group = buildChatExport(list, 3, { id: 'g' });
  assert.deepEqual(JSON.parse(group.chatiCharacters).map(c => c.id), [1, 2, 3]);
  assert.equal(buildChatExport(list, 99, { id: 'z' }), null);
  // Imported on another account: character and chat are added.
  const merged = globalThis.ChatiBackupMerge.mergeBackup({ local: {}, appData: {} }, { local: {}, appData: solo });
  assert.deepEqual(merged.stats, { addedCharacters: 1, addedGroups: 0, addedChats: 1, keptCharacters: 0 });
});
