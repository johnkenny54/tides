import { hdom } from "@htmltools/hdom";
import { VERSION } from "./version.js";
import { Logger } from "./logger.js";
import { GenericPage } from "./genericPage.js";
import { MathUtils } from "./mathUtils.js";

export class PageAbout extends GenericPage {
  /**
   * @param {Object<string,string>|undefined} _args
   */
  static async populatePage(_args) {
    const main = hdom.removeChildren("main");

    hdom.createTextElement("h1", "centered", `Version ${VERSION}`, main);

    const controller = navigator.serviceWorker.controller;
    hdom.createTextElement(
      "div",
      "centered",
      `Controller: ${controller === null ? "none" : new URL(controller.scriptURL).pathname}`,
      main,
    );
    hdom.createTextElement(
      "div",
      "centered",
      navigator.onLine ? "online" : "offline",
      main,
    );

    hdom.createTextElement(
      "div",
      { id: "geolocation", class: "centered" },
      "",
      main,
    );
    navigator.geolocation.getCurrentPosition(
      (position) => {
        hdom.setTextValue(
          "geolocation",
          `${MathUtils.roundDecimals(position.coords.latitude, 4)},${MathUtils.roundDecimals(position.coords.longitude, 4)}`,
        );
      },
      (error) => {
        hdom.setTextValue("geolocation", error.message);
      },
    );

    await this.#showCacheInfo(main);
    await this.#showLogInfo(main);
  }

  static requestPage() {
    this.initiatePageUpdate("about");
  }

  // INTERNAL METHODS

  /**
   * @param {Element} parent
   */
  static async #showCacheInfo(parent) {
    hdom.createTextElement("h2", "centered", "Caches", parent);

    for (const cacheName of await window.caches.keys()) {
      hdom.createTextElement("div", "centered", cacheName, parent);
    }
  }

  /**
   * @param {Element} parent
   */
  static async #showLogInfo(parent) {
    hdom.createTextElement("h2", "centered", "Log", parent);

    const entries = Logger.getEntries();
    const eEntries = hdom.createElement(
      "div",
      { id: "log-entries", class: "centered grid" },
      parent,
    );
    for (let index = entries.length - 1; index >= 0; index--) {
      const element = entries[index];

      hdom.createTextElement("div", {}, element.message, eEntries);

      const date = Temporal.ZonedDateTime.from(element.time);
      hdom.createTextElement(
        "div",
        {},
        date.toPlainDateTime().toString({ fractionalSecondDigits: 0 }),
        eEntries,
      );
    }
  }
}
