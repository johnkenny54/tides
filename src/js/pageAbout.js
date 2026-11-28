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
  }

  // INTERNAL METHODS
}
