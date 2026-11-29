import { hdom } from "@htmltools/hdom";
import { PageNearbyStationList } from "./pageNearbyStationList.js";
import { PageAbout } from "./pageAbout.js";
import { Logger } from "./logger.js";
import { VERSION } from "./version.js";

/**
 * @typedef {{
 * name:string,
 * lat:number,
 * lng:number
 * }} StationData
 */

await registerServiceWorker();

hdom.addEventListener("menu-link-home", "click", async (e) => {
  e.preventDefault();
  await PageNearbyStationList.createPage();
});
hdom.addEventListener("menu-link-about", "click", async (e) => {
  e.preventDefault();
  await PageAbout.createPage();
});

await PageNearbyStationList.createPage();

async function registerServiceWorker() {
  Logger.log(`index.js version ${VERSION}`);

  navigator.serviceWorker.addEventListener("message", (event) => {
    switch (event.data.respondingTo) {
      case "getVersion":
        Logger.log(`service worker version ${event.data.response}`);
        break;
      default:
        Logger.log(`unknown message response ${JSON.stringify(event.data)}`);
        break;
    }
  });

  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage("getVersion");
  }

  const reg = await navigator.serviceWorker.register("./sw.js", {
    type: "module",
  });

  let message = "service worker state unknown";
  if (reg.active !== null) {
    const url = new URL(reg.active.scriptURL);
    message = `${url.pathname} is ${reg.active.state}`;
  } else if (reg.installing !== null) {
    const url = new URL(reg.installing.scriptURL);
    message = `${url.pathname} is ${reg.installing.state}`;
  }
  Logger.log("register: " + message);
}
