import { VERSION } from "./js/version.js";

/**
 * @callback FnResponse
 * @param {Promise<Response|undefined>} response
 *
 * @callback FnWait
 * @param {Promise<void>|Promise<(boolean|undefined)[]>} fn
 *
 * @typedef {Event&{
 * waitUntil:FnWait
 * }} ExtendableEvent
 *
 * @typedef {Event&{
 * request:Request,
 * respondWith:FnResponse
 * }} FetchEvent
 */

const CACHE_NAME = `tides-${VERSION}`;

addEventListener("message", (event) => {
  switch (event.data) {
    case "getVersion":
      if (event.source) {
        event.source.postMessage({
          respondingTo: event.data,
          response: CACHE_NAME,
        });
      }
      return;
  }
  console.error(`service worker received unknown message "${event.data}"`);
});

self.addEventListener("install", (event) => {
  const e = /** @type {ExtendableEvent} */ (event);
  e.waitUntil(
    (async () => {
      // @ts-ignore
      self.skipWaiting();

      // Delete existing cache if present.
      console.log(`install: deleting cache ${CACHE_NAME}`);
      await caches.delete(CACHE_NAME);

      // Add static resources in live version.
      const manifest = await fetch("../.vite/manifest.json");
      let json;
      try {
        json = await manifest.json();
      } catch {
        //
      }

      if (json) {
        /** @type {{file:string,css:string[]}} */
        const indexAssets = json["index.html"];
        const resources = ["index.html"]
          .concat(indexAssets.file)
          .concat(indexAssets.css);

        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(resources.map((r) => "../" + r));
      }
    })(),
  );
});

self.addEventListener("activate", (event) => {
  const e = /** @type {ExtendableEvent} */ (event);

  const promises = caches.keys().then((keys) =>
    Promise.all(
      keys.map((key) => {
        if (key !== CACHE_NAME) {
          console.log(`activate: version ${VERSION} deleting cache ${key}`);
          return caches.delete(key);
        }
      }),
    ),
  );

  e.waitUntil(promises);

  // @ts-ignore
  // eslint-disable-next-line no-undef
  e.waitUntil(clients.claim());
});

self.addEventListener("fetch", (e) => {
  handleFetch(/** @type {FetchEvent} */ (e));
});

/**
 * @param {FetchEvent} e
 */
async function handleFetch(e) {
  const url = new URL(e.request.url);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return;
  }
  if (url.host === "api.tidesandcurrents.noaa.gov") {
    return;
  }
  e.respondWith(
    (async () => {
      const r = await caches.match(e.request);
      if (r) {
        return r;
      }
      const response = await fetch(e.request);
      const cache = await caches.open(CACHE_NAME);
      cache.put(e.request, response.clone());
      return response;
    })(),
  );
}
