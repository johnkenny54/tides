import { hdom } from "@htmltools/hdom";
import { GenericPage } from "./genericPage.js";
import { NOAA } from "./noaa.js";

export class PageStateStationList extends GenericPage {
  /**
   * @param {string} [state]
   */
  static async createPage(state) {
    if (state) {
      await this.#showState(state);
    } else {
      await this.#showIndex();
    }
  }

  // Internal Methods

  static async #showIndex() {
    this.saveLastPage();
    const main = hdom.removeChildren("main");

    const states = await NOAA.getStationStateList();

    const eStates = hdom.createElement(
      "div",
      { id: "states", class: "grid" },
      main,
    );
    for (const state of states) {
      const e = hdom.createTextElement("button", {}, state, eStates);
      hdom.addEventListener(
        e,
        "click",
        async () => await this.#showState(state),
      );
    }
  }

  /**
   * @param {string} state
   */
  static async #showState(state) {
    this.saveLastPage([state]);
    const main = hdom.removeChildren("main");

    hdom.createTextElement("h1", "centered", `${state} Stations`, main);
  }
}
