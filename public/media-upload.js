// Voice notes, videos and voice-clone samples are uploaded straight to the
// signed-in user's own folder in the private "chat-media" bucket (Supabase
// Storage). Only a short-lived signed URL goes to the server, so requests
// stay small (see storage-media.js on the server).
(() => {
  "use strict";

  const BUCKET = "chat-media";
  const SIGNED_URL_SECONDS = 600;
  const EXTENSIONS = {
    "audio/webm": "webm", "audio/ogg": "ogg", "audio/mpeg": "mp3", "audio/mp4": "m4a",
    "audio/x-m4a": "m4a", "audio/wav": "wav", "audio/x-wav": "wav", "audio/aac": "aac",
    "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"
  };

  async function upload(blob) {
    const auth = window.ChatiAuth;
    const client = auth?.getClient?.();
    if (!client || !blob) throw new Error("Sign in to send media.");
    const { data: userData } = await auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) throw new Error("Sign in to send media.");

    const type = String(blob.type || "application/octet-stream").split(";")[0].toLowerCase();
    const random = (crypto.randomUUID?.() || Math.random().toString(36).slice(2)).replace(/-/g, "");
    const path = `${userId}/${Date.now()}-${random}.${EXTENSIONS[type] || "bin"}`;

    const { error } = await client.storage.from(BUCKET).upload(path, blob, {
      contentType: type,
      cacheControl: "60",
      upsert: false
    });
    if (error) throw error;

    const { data, error: signError } = await client.storage.from(BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS);
    if (signError || !data?.signedUrl) throw signError || new Error("Could not prepare the upload.");
    return { url: data.signedUrl, path };
  }

  window.ChatiUploads = Object.freeze({ upload });
})();
