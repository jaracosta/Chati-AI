import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const { version } = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("every ?v= in index.html and the service worker cache use the package version", () => {
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const versions = new Set([...html.matchAll(/\?v=([^"'&]+)/g)].map(match => match[1]));
  assert.deepEqual([...versions], [version], "run: node scripts/sync-version.mjs");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(sw, new RegExp(`const CACHE_NAME = "chati-ai-v${version.replace(/\./g, "\\.")}";`));
});
