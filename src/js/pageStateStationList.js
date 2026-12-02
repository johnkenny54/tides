import { hdom } from "@htmltools/hdom";
import { GenericPage } from "./genericPage.js";
import { NOAA } from "./noaa.js";

export class PageStateStationList extends GenericPage {
  static async createPage() {
    this.saveLastPage();

    await this.#showIndex();
  }

  // Internal Methods
  static async #showIndex() {
    const main = hdom.removeChildren("main");

    const states = await NOAA.getStationStateList();

    const eStates = hdom.createElement(
      "div",
      { id: "states", class: "grid" },
      main,
    );
    for (const state of states) {
      hdom.createTextElement("button", {}, state, eStates);
    }
  }
}
