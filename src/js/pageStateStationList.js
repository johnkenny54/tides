import { hdom } from "@htmltools/hdom";
import { GenericPage } from "./genericPage.js";
import { NOAA } from "./noaa.js";
import { PageStation } from "./pageStation.js";
import { HTMLUtils } from "./htmlUtils.js";

export class PageStateStationList extends GenericPage {
  /**
   * @param {Object<string,string>|undefined} args
   */
  static async populatePage(args) {
    args = args || {};
    const state = args["state"];
    const stationId = args["stationId"];
    if (state) {
      await this.#showState(state, stationId);
    } else {
      await this.#showIndex();
    }
  }

  /**
   * @param {string} [state]
   * @param {string} [stationId]
   */
  static requestPage(state, stationId) {
    if (state) {
      this.initiatePageUpdate({ state: state, stationId: stationId });
    } else {
      this.initiatePageUpdate();
    }
  }

  // Internal Methods

  static async #showIndex() {
    const main = hdom.removeChildren("main");

    await HTMLUtils.showStationListModeSelect(main, "state");

    const states = await NOAA.getStationStateList();
    states.push("none");

    const eStates = hdom.createElement(
      "div",
      { id: "states", class: "grid" },
      main,
    );
    for (const state of states) {
      HTMLUtils.createButton(
        state,
        {},
        eStates,
        async () => await this.#showState(state),
      );
    }
  }

  /**
   * @param {string} state
   * @param {string} [stationId]
   */
  static async #showState(state, stationId) {
    const main = hdom.removeChildren("main");

    hdom.createTextElement(
      "h1",
      "centered",
      state === "none" ? "Stations with no state" : `${state} Stations`,
      main,
    );

    const stations = await NOAA.getStationList({
      state: state === "none" ? "" : state,
    });

    const container = hdom.createElement(
      "div",
      { id: "state-stations", class: "centered grid" },
      main,
    );
    for (const station of stations) {
      HTMLUtils.createFunctionLink(
        station.getStationName(),
        { id: `stn-${station.getId()}` },
        container,
        async () => {
          PageStation.requestPage(station.getId());
        },
      );
    }

    if (stationId) {
      const e = document.getElementById(`stn-${stationId}`);
      if (e) {
        const nav = hdom.getElement("nav");
        e.style.scrollMarginTop = `${nav.clientHeight}px`;
        e.focus({ preventScroll: true, focusVisible: true });
        e.scrollIntoView();
      }
    }
  }
}
