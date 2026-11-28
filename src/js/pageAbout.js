import { hdom } from "@htmltools/hdom";
import { VERSION } from "./version.js";

export class PageAbout {
  static async createPage() {
    const main = hdom.removeChildren("main");

    hdom.createTextElement("div", "centered", `Version ${VERSION}`, main);

    const controller = navigator.serviceWorker.controller;
    hdom.createTextElement(
      "div",
      "centered",
      String(controller?.scriptURL),
      main,
    );

    await this.#showCacheInfo(main);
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
}
