import { hdom } from "@htmltools/hdom";
import { PageNearbyStationList } from "./pageNearbyStationList.js";
import { PageStateStationList } from "./pageStateStationList.js";

/**
 * @callback FnEventHandler
 * @param {Event} event
 * @returns void
 */

export class HTMLUtils {
  /**
   * @param {string} text
   * @param {Object<string,string>} attributes
   * @param {HTMLElement|undefined} parent
   * @param {FnEventHandler} fn
   * @returns {HTMLElement}
   */
  static createButton(text, attributes, parent, fn) {
    const e = hdom.createTextElement("button", attributes, text, parent);
    hdom.addEventListener(e, "click", (event) => {
      event.preventDefault();
      fn(event);
    });
    return e;
  }

  /**
   * @param {string} text
   * @param {Object<string,string>} attributes
   * @param {HTMLElement|undefined} parent
   * @param {FnEventHandler} fn
   * @returns {HTMLElement}
   */
  static createFunctionLink(text, attributes, parent, fn) {
    const link = hdom.createLinkElement("", text, attributes, parent);
    hdom.addEventListener(link, "click", (event) => {
      event.preventDefault();
      fn(event);
    });
    return link;
  }

  /**
   * @param {Element} parent
   * @param {"nearby"|"state"} currentMode
   */
  static async showStationListModeSelect(parent, currentMode) {
    const eMode = hdom.createElement("div", { id: "mode" }, parent);

    const geoPermissions = await navigator.permissions.query({
      name: "geolocation",
    });
    if (currentMode !== "nearby") {
      if (geoPermissions.state === "denied") {
        const gl = hdom.createElement("geolocation", {}, eMode);
        hdom.createTextElement(
          "div",
          {},
          "Location permissions are disabled for this site; nearby stations are unavailable.",
          gl,
        );
      } else {
        HTMLUtils.createButton(
          "Nearby Stations",
          {},
          eMode,
          async () => await PageNearbyStationList.createPage(),
        );
      }
    }

    if (currentMode !== "state") {
      HTMLUtils.createButton(
        "Stations by State",
        {},
        eMode,
        async () => await PageStateStationList.createPage(),
      );
    }
  }
}
