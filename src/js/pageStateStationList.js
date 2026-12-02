import { hdom } from "@htmltools/hdom";
import { GenericPage } from "./genericPage.js";
import { NOAA } from "./noaa.js";
import { PageStation } from "./pageStation.js";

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

  /**
   * @param {import('./noaa.js').NOAAStationData} station
   * @param {HTMLElement} container
   */
  static #addStation(station, container) {
    const link = hdom.createLinkElement(
      "",
      station.getStationName(),
      {},
      container,
    );
    hdom.addEventListener(link, "click", async (event) => {
      event.preventDefault();
      await PageStation.createPage(station.getId());
    });
  }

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

    const stations = await NOAA.getStationList({
      state: state,
    });

    const container = hdom.createElement(
      "div",
      { id: "state-stations", class: "centered grid" },
      main,
    );
    for (const station of stations) {
      this.#addStation(station, container);
    }
  }
}
