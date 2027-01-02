/* رقيم — service worker للغلاف الثابت فقط.
   Raqeem service worker: caches the static shell only.
   HTML is never cached, so a returning visitor always gets the newest page. */
const CACHE = "rq-shell-v2";
const SHELL = [
  "/assets/favicon.svg",
  "/assets/site.webmanifest",
  "/assets/fonts-aj.css",
  "/assets/brand.css",
  "/assets/img/logo-wordmark.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  var accept = req.headers.get("accept") || "";
  if (req.mode === "navigate" || accept.indexOf("text/html") > -1) return;
  // stale-while-revalidate: answer from cache, refresh in the background
  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && res.ok && res.type === "basic") c.put(req, res.clone());
          return res;
        }).catch(function () { return null; });
        if (hit) { net.then(function () {}); return hit; }
        return net.then(function (res) { return res || Response.error(); });
      });
    })
  );
});
