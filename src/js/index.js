import { hdom } from "@htmltools/hdom";
import { PageNearbyStationList } from "./pageNearbyStationList.js";
import { PageAbout } from "./pageAbout.js";
import { Logger } from "./logger.js";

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
  const reg = await navigator.serviceWorker.register("./sw.js", {
    type: "module",
  });
  let message = "service worker state unknown";
  if (reg.active !== null) {
    const url = new URL(reg.active.scriptURL);
    message = `${url.pathname} is ${reg.active.state}`;
  }
  Logger.log("register: " + message);
}
