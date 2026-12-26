const CACHE_NAME = "chati-ai-v16.9.1";

self.addEventListener("install", (event) => {
  // Do not pre-cache during install. Private development tunnels such as
  // GitHub Codespaces can redirect unauthenticated background requests,
  // which would make cache.addAll() fail the entire Service Worker install.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("chati-ai-") &&
                key !== CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // Never intercept API traffic or third-party resources.
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // Navigation: network first, then fall back to a previously cached page.
  // A server error counts as a failure too: while Render wakes the server
  // or restarts it, its edge can answer 502/503 with an empty body, which
  // used to show up as a blank white screen.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok && response.type === "basic") {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
            return response;
          }

          if (response.status >= 500) {
            return (await cachedPage(request)) || wakingPage();
          }

          return response;
        })
        .catch(async () => (await cachedPage(request)) || wakingPage())
    );

    return;
  }

  // Static same-origin files: use cache when available; otherwise fetch and
  // store only successful same-origin responses. Nothing here can block SW install.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }

      // If the server fails (waking up, restarting), an older copy of the
      // same file is better than a missing script or stylesheet.
      const older = () => caches.match(request, { ignoreSearch: true });

      return fetch(request)
        .then(async (response) => {
          if (response.ok && response.type === "basic") {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
            return response;
          }

          if (response.status >= 500) {
            return (await older()) || response;
          }

          return response;
        })
        .catch(async () => (await older()) || Response.error());
    })
  );
});


// The page the app last loaded, for this URL or the home page.
async function cachedPage(request) {
  return (
    (await caches.match(request, { ignoreSearch: true })) ||
    (await caches.match("/", { ignoreSearch: true })) ||
    null
  );
}

// Nothing cached yet and the server is not answering: a dark page that
// says so and retries by itself, instead of a blank screen.
function wakingPage() {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0b14"><title>Chati-AI</title>
<style>html,body{height:100%;margin:0;background:#0b0b14;color:#e9e7ff;font:16px system-ui,-apple-system,sans-serif}
main{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px}
img{width:72px;height:72px}p{margin:0;opacity:.8}</style></head>
<body><main><img src="/assets/icons/favicon.svg" alt=""><strong>Chati-AI is waking up…</strong>
<p>Chati-AI se está despertando… reintentando.</p></main>
<script>setTimeout(function(){location.reload()},5000)</script></body></html>`;
  return new Response(html, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}
