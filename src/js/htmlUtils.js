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

    if (currentMode !== "nearby") {
      function createNearbyStationsButton() {
        const parent = hdom.getElement("mode");
        hdom.removeChildren(parent);
        HTMLUtils.createButton(
          "Nearby Stations",
          {},
          parent,
          async () => await PageNearbyStationList.createPage(),
        );
      }

      const geoPermissions = await navigator.permissions.query({
        name: "geolocation",
      });
      if (geoPermissions.state === "denied") {
        const div = hdom.createElement("div", {}, eMode);
        if ("HTMLGeolocationElement" in window) {
          hdom.createTextElement(
            "span",
            {},
            "Allow location access to show nearby stations",
            div,
          );
        }
        const gl = hdom.createElement("geolocation", {}, div);
        hdom.addEventListener(gl, "location", () => {
          createNearbyStationsButton();
        });

        // Create fallback text.
        hdom.createTextElement(
          "div",
          {},
          "Location permissions are disabled for this site; nearby stations are unavailable.",
          gl,
        );
      } else {
        createNearbyStationsButton();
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
