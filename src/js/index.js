import { hdom } from "@htmltools/hdom";
import { PageNearbyStationList } from "./pageNearbyStationList.js";
import { PageAbout } from "./pageAbout.js";
import { Logger } from "./logger.js";
import { VERSION } from "./version.js";
import { PageStateStationList } from "./pageStateStationList.js";
import { PageStation } from "./pageStation.js";

window.onerror = (e) => {
  alert(e);
  Logger.log(e.toString());
};
window.onhashchange = async () => {
  await dispatch();
};

await registerServiceWorker();

hdom.addEventListener("menu-link-home", "click", async (e) => {
  e.preventDefault();
  await PageNearbyStationList.requestPage();
});
hdom.addEventListener("menu-link-about", "click", async (e) => {
  e.preventDefault();
  PageAbout.requestPage();
});

await dispatch();

async function dispatch() {
  const lpStr = document.location.hash ?? "#{}";
  let lp;
  try {
    lp = JSON.parse(decodeURI(lpStr.substring(1)));
  } catch {
    lp = {};
  }

  switch (lp.name) {
    case "PageAbout":
      await PageAbout.populatePage();
      break;
    case "PageStateStationList":
      await PageStateStationList.populatePage(
        lp.args ? lp.args[0] : undefined,
        lp.args ? lp.args[1] : undefined,
      );
      break;
    case "PageStation":
      await PageStation.populatePage(lp.args[0]);
      break;
    default:
      await PageNearbyStationList.populatePage();
      break;
  }
}

async function registerServiceWorker() {
  Logger.log(`loading index.js version ${VERSION}`);

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    Logger.log("controllerchange received");
  });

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
