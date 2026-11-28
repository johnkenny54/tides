import { hdom } from "@htmltools/hdom";
import { PageNearbyStationList } from "./pageNearbyStationList.js";
import { PageAbout } from "./pageAbout.js";

/**
 * @typedef {{
 * name:string,
 * lat:number,
 * lng:number
 * }} StationData
 */

await navigator.serviceWorker.register("./sw.js", { type: "module" });

hdom.addEventListener("menu-link-home", "click", async (e) => {
  e.preventDefault();
  await PageNearbyStationList.createPage();
});
hdom.addEventListener("menu-link-about", "click", async (e) => {
  e.preventDefault();
  await PageAbout.createPage();
});

await PageAbout.createPage();
// await PageNearbyStationList.createPage();
