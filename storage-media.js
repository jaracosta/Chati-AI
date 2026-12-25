// Big media (voice notes, videos, voice-clone samples) no longer travels
// inside the JSON body: the browser uploads it to the private "chat-media"
// bucket in Supabase Storage (public/media-upload.js) and sends a short-lived
// signed URL. This module checks that URL really points at the signed-in
// user's own folder in that bucket and downloads the file for the server.

const DEFAULT_SUPABASE_URL = "https://pqnebvtbxwpizhzvrisu.supabase.co";
export const CHAT_MEDIA_BUCKET = "chat-media";
const MAX_BYTES = 30 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 30000;

export function createStorageMedia({
  supabaseUrl = DEFAULT_SUPABASE_URL,
  bucket = CHAT_MEDIA_BUCKET,
  fetchImpl = globalThis.fetch,
  maxBytes = MAX_BYTES
} = {}) {
  const prefix = `${String(supabaseUrl).replace(/\/+$/, "")}/storage/v1/object/sign/${bucket}/`;

  // Only signed URLs into this bucket, inside the caller's own folder.
  function isAllowedUrl(url, userId) {
    if (typeof url !== "string" || !url.startsWith(prefix)) return false;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return false;
    }
    if (parsed.search.length < 2 || url.includes("..")) return false;
    const objectPath = decodeURIComponent(url.slice(prefix.length).split("?")[0]);
    if (objectPath.includes("..")) return false;
    return !userId || objectPath.startsWith(`${userId}/`);
  }

  // Downloads the file and returns { mimeType, buffer }.
  async function download(url, userId) {
    if (!isAllowedUrl(url, userId)) throw new Error("Media URL is not an upload of this account.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetchImpl(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`Storage answered ${response.status}`);
      const declared = Number(response.headers?.get?.("content-length") || 0);
      if (declared > maxBytes) throw new Error("Media file is too large.");
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length > maxBytes) throw new Error("Media file is too large.");
      const mimeType = String(response.headers?.get?.("content-type") || "application/octet-stream")
        .split(";")[0]
        .trim()
        .toLowerCase();
      return { mimeType, buffer };
    } finally {
      clearTimeout(timer);
    }
  }

  async function toDataUrl(url, userId) {
    const { mimeType, buffer } = await download(url, userId);
    return `data:${mimeType};base64,${buffer.toString("base64")}`;
  }

  // The latest chat message may carry attachment.mediaUrl instead of
  // attachment.mediaDataUrl: download it so the rest of the server sees the
  // same shape as before. A failed download leaves the media out.
  async function resolveMessages(messages, userId, log = console) {
    if (!Array.isArray(messages)) return;
    for (const message of messages) {
      const attachment = message?.attachment;
      if (!attachment || attachment.mediaDataUrl || typeof attachment.mediaUrl !== "string") continue;
      try {
        const dataUrl = await toDataUrl(attachment.mediaUrl, userId);
        const expected = attachment.type === "video" ? "data:video/" : "data:audio/";
        // Some phones label recordings as video/webm or octet-stream: fall
        // back to the type the app recorded for the attachment.
        const declared = String(attachment.mimeType || "").toLowerCase();
        const fallback = declared.startsWith(expected.slice(5))
          ? declared
          : `${expected.slice(5)}${attachment.type === "video" ? "mp4" : "webm"}`;
        attachment.mediaDataUrl = dataUrl.startsWith(expected)
          ? dataUrl
          : dataUrl.replace(/^data:[^;]+;/, `data:${fallback};`);
      } catch (error) {
        log.warn(`⚠️ Could not load uploaded media: ${error?.message || error}`);
        attachment.mediaUnavailable = true;
      }
      delete attachment.mediaUrl;
    }
  }

  return { isAllowedUrl, download, toDataUrl, resolveMessages };
}
