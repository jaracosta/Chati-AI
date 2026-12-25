import test from "node:test";
import assert from "node:assert/strict";
import { createStorageMedia } from "../storage-media.js";

const BASE = "https://x.supabase.co";
const SIGN = `${BASE}/storage/v1/object/sign/chat-media`;
const quiet = { warn() {} };

function fakeFetch(bytes, type) {
  return async () => ({
    ok: true, status: 200,
    headers: { get: name => (name === "content-type" ? type : String(bytes.length)) },
    arrayBuffer: async () => bytes
  });
}

test("only signed URLs into the user's own folder are allowed", () => {
  const media = createStorageMedia({ supabaseUrl: BASE });
  assert.equal(media.isAllowedUrl(`${SIGN}/u1/a.webm?token=t`, "u1"), true);
  assert.equal(media.isAllowedUrl(`${SIGN}/u2/a.webm?token=t`, "u1"), false);
  assert.equal(media.isAllowedUrl(`${SIGN}/u1/a.webm`, "u1"), false);
  assert.equal(media.isAllowedUrl(`${SIGN}/u1/../u2/a.webm?token=t`, "u1"), false);
  assert.equal(media.isAllowedUrl(`${SIGN}/u1/%2e%2e/u2/a.webm?token=t`, "u1"), false);
  assert.equal(media.isAllowedUrl(`${BASE}/storage/v1/object/sign/character-media/u1/a.png?token=t`, "u1"), false);
  assert.equal(media.isAllowedUrl("http://169.254.169.254/latest?x=1", "u1"), false);
});

test("resolveMessages turns a mediaUrl into the old mediaDataUrl shape", async () => {
  const media = createStorageMedia({ supabaseUrl: BASE, fetchImpl: fakeFetch(Buffer.from("hello"), "audio/webm") });
  const messages = [{ sender: "user", attachment: { type: "audio", mediaUrl: `${SIGN}/u1/a.webm?token=t` } }];
  await media.resolveMessages(messages, "u1", quiet);
  assert.equal(messages[0].attachment.mediaDataUrl, `data:audio/webm;base64,${Buffer.from("hello").toString("base64")}`);
  assert.equal(messages[0].attachment.mediaUrl, undefined);
});

test("a recording labelled with the wrong type keeps the app's type", async () => {
  const media = createStorageMedia({ supabaseUrl: BASE, fetchImpl: fakeFetch(Buffer.from("x"), "application/octet-stream") });
  const messages = [{ attachment: { type: "audio", mimeType: "audio/mp4", mediaUrl: `${SIGN}/u1/a.m4a?token=t` } }];
  await media.resolveMessages(messages, "u1", quiet);
  assert.match(messages[0].attachment.mediaDataUrl, /^data:audio\/mp4;base64,/);
});

test("another user's file or an oversized file is left out", async () => {
  const media = createStorageMedia({ supabaseUrl: BASE, maxBytes: 3, fetchImpl: fakeFetch(Buffer.from("too big"), "audio/webm") });
  const other = [{ attachment: { type: "audio", mediaUrl: `${SIGN}/u2/a.webm?token=t` } }];
  await media.resolveMessages(other, "u1", quiet);
  assert.equal(other[0].attachment.mediaUnavailable, true);
  assert.equal(other[0].attachment.mediaDataUrl, undefined);
  const big = [{ attachment: { type: "audio", mediaUrl: `${SIGN}/u1/a.webm?token=t` } }];
  await media.resolveMessages(big, "u1", quiet);
  assert.equal(big[0].attachment.mediaUnavailable, true);
});
