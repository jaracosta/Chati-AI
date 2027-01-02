import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../public/conversation-sync.js', import.meta.url), 'utf8');
const start = source.indexOf('  function userIsTypingConversation() {');
const end = source.indexOf('\n  }\n', start) + 4;
const fn = source.slice(start, end);

function run(windowObj, activeElement) {
  const ctx = { window: windowObj, document: { activeElement } };
  vm.runInNewContext(`${fn}\nresult = userIsTypingConversation();`, ctx);
  return ctx.result;
}

test('phone messages show on a computer even while the message box has focus', () => {
  const box = { tagName: 'TEXTAREA' };
  // The app's in-place refresh keeps the box untouched, so it never waits.
  assert.equal(run({ ChatiRefreshFromStorage: () => true }, box), false);
  // Without it a full reload would lose the draft, so it still waits.
  assert.equal(run({}, box), true);
  assert.equal(run({}, { tagName: 'BUTTON' }), false);
  assert.match(source, /window\.addEventListener\(\s*"focus"/);
});
