// The server's /api/* routes only answer signed-in accounts (api-auth.js).
// This adds the Supabase session token to every request the app makes to
// /api/, and when the server says "sign in", tells the user once and opens
// the sign-in form.
(() => {
  "use strict";

  const nativeFetch = window.fetch.bind(window);
  let toldToSignIn = false;

  function isApiRequest(input) {
    try {
      const url = new URL(typeof input === "string" ? input : input?.url || String(input), location.href);
      return url.origin === location.origin && url.pathname.startsWith("/api/");
    } catch (_) {
      return false;
    }
  }

  async function sessionToken() {
    try {
      const result = await window.ChatiAuth?.getSession?.();
      return result?.data?.session?.access_token || "";
    } catch (_) {
      return "";
    }
  }

  function askToSignIn() {
    if (toldToSignIn) return;
    toldToSignIn = true;
    const t = window.ChatiI18n?.t || (text => text);
    window.alert(t("Sign in to your Chati-AI account to chat with characters."));
    document.getElementById("settingsBtn")?.click();
    setTimeout(() => document.getElementById("accountSignInBtn")?.click(), 80);
  }

  window.fetch = async function (input, init) {
    if (!isApiRequest(input)) return nativeFetch(input, init);
    const token = await sessionToken();
    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await nativeFetch(input, { ...init, headers });
    const method = String(init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    // Background reads (like the voice list) fail quietly; only an action
    // the user took (sending a message, making an image) asks them to sign in.
    if (response.status === 401 && method !== "GET") {
      response.clone().json().then(data => {
        if (data?.code === "auth_required") askToSignIn();
      }).catch(() => {});
    } else if (response.ok) {
      toldToSignIn = false;
    }
    return response;
  };
})();
