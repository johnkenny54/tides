import { hdom } from "@htmltools/hdom";
import { NOAA } from "./noaa.js";
import { Settings } from "./settings.js";
import { Units } from "./units.js";
import { DateUtils } from "./dateUtils.js";
import { GenericPage } from "./genericPage.js";
import { HTMLUtils } from "./htmlUtils.js";
import { PageStateStationList } from "./pageStateStationList.js";

export class PageStation extends GenericPage {
  /**
   * @param {Object<string,string>|undefined} args
   */
  static async populatePage(args) {
    const stationId = args?.stationId;
    if (stationId === undefined) {
      throw new Error("stationId not found");
    }

    const station = await NOAA.getStationData(stationId);
    if (station === undefined) {
      throw new Error();
    }

    const main = hdom.removeChildren("main");
    const eStation = hdom.createElement("div", { id: "station" }, main);

    const h1 = hdom.createElement("h1", "centered", eStation);
    hdom.setTextValue(h1, station.getStationName() + " - (");
    const state = station.getState();
    HTMLUtils.createFunctionLink(
      state === "" ? "no state" : state,
      {},
      h1,
      async () =>
        PageStateStationList.requestPage(
          state === "" ? "none" : state,
          stationId,
        ),
    );
    hdom.appendTextValue(h1, ")");

    const div = hdom.createElement("div", "centered", eStation);
    const ll = `${+station.getLatitude().toFixed(4)},${+station.getLongitude().toFixed(4)}`;
    // @see https://developers.google.com/maps/documentation/urls/get-started
    div.appendChild(
      hdom.createLinkElement(
        `https://www.google.com/maps/search/?api=1&query=${ll}`,
        ll,
        {
          target: "_blank",
        },
      ),
    );

    hdom.createElement("div", { id: "date-specific" }, eStation);
    const dateString = DateUtils.getCurrentDateString();

    await this.#showDateInfo(stationId, dateString);
  }

  /**
   * @param {number} minutes
   * @returns {string}
   */
  static formatDuration(minutes) {
    /**
     * @param {number} h
     * @returns {string}
     */
    function getHourString(h) {
      return h === 0 ? "" : `${h} hour${h > 1 ? "s" : ""}`;
    }

    /**
     * @param {number} m
     * @returns {string}
     */
    function getMinuteString(m) {
      return m === 0 ? "" : `${m} minute${m > 1 ? "s" : ""}`;
    }

    /**
     * @param {number} m
     * @param {number} h
     * @returns {string}
     */
    function getTimeString(h, m) {
      return `${getHourString(h)} ${getMinuteString(m)}`.trim();
    }

    if (minutes === 0) {
      return "now";
    }
    if (minutes > 0) {
      const h = Math.floor(minutes / 60);
      const m = minutes - h * 60;
      return `in ${getTimeString(h, m)}`;
    }
    if (minutes < 0) {
      const h = Math.floor(-minutes / 60);
      const m = -minutes - h * 60;
      return `${getTimeString(h, m)} ago`;
    }
    throw new Error();
  }

  /**
   * @param {string} stationId
   */
  static requestPage(stationId) {
    this.initiatePageUpdate("station", { stationId: stationId });
  }

  // INTERNAL METHODS

  /**
   * @param {string} stationId
   * @param {string} dateString
   * @param {-1|1} increment
   */
  static async #handleDateIncrement(stationId, dateString, increment) {
    const dNew = DateUtils.incrementDateString(dateString, increment);
    await this.#showDateInfo(stationId, dNew);
  }

  /**
   * @param {string} stationId
   * @param {string} dateString
   */
  static async #showDateInfo(stationId, dateString) {
    const eDateSpecific = hdom.removeChildren("date-specific");

    const eDate = hdom.createElement(
      "div",
      { id: "date", class: "centered" },
      eDateSpecific,
    );
    const ePrevDate = hdom.createTextElement("button", {}, "<", eDate);
    hdom.addEventListener(
      ePrevDate,
      "click",
      async () => await this.#handleDateIncrement(stationId, dateString, -1),
    );

    hdom.createTextElement(
      "div",
      "centered",
      `${DateUtils.getDayName(dateString)} ${dateString}`,
      eDate,
    );

    const eNextDate = hdom.createTextElement("button", {}, ">", eDate);
    hdom.addEventListener(
      eNextDate,
      "click",
      async () => await this.#handleDateIncrement(stationId, dateString, 1),
    );

    const divTides = hdom.createElement(
      "div",
      {
        id: "hilo",
        class: "centered grid",
        "data-stationId": stationId,
        "data-dateString": dateString,
      },
      eDateSpecific,
    );

    const ms = Settings.getMeasurementSystem();
    const heightUnits = ms === "US" ? "ft" : "m";

    const data = await NOAA.getHighLowData(stationId, dateString);
    const dailyHigh = data.reduce(
      (high, data) => Math.max(high, data.v),
      Number.MIN_VALUE,
    );
    const dailyLow = data.reduce(
      (low, data) => Math.min(low, data.v),
      Number.MAX_VALUE,
    );

    const isToday = DateUtils.getCurrentDateString() === dateString;
    const currentTime = Temporal.Now.plainTimeISO();
    const relativeTime = isToday
      ? data.map((hl) => {
          const t = Temporal.PlainTime.from(hl.t);
          return Math.round(t.since(currentTime).total("minutes"));
        })
      : undefined;

    for (let index = 0; index < data.length; index++) {
      let intervalText = "";
      if (relativeTime) {
        // Figure out if this is the next or previous high/low.
        if (relativeTime[index] < 0) {
          // In the past; if this is the last one of the day, or the next is in the future, show interval.
          if (index === data.length - 1 || relativeTime[index + 1] > 0) {
            intervalText = this.formatDuration(relativeTime[index]);
          }
        } else if (relativeTime[index] > 0) {
          // In the future; if this is the first one of the day, or the previous was in the past, show interval.
          if (index === 0 || relativeTime[index - 1] < 0) {
            intervalText = this.formatDuration(relativeTime[index]);
          }
        } else {
          // Now
          intervalText = this.formatDuration(relativeTime[index]);
        }
      }

      const hl = data[index];
      const className =
        hl.v === dailyHigh ? "dailyHigh" : hl.v === dailyLow ? "dailyLow" : "";

      const t = Temporal.PlainTime.from(hl.t);
      hdom.createTextElement(
        "div",
        className,
        t.toLocaleString(undefined, { timeStyle: "short" }),
        divTides,
      );

      const eHeight = hdom.createElement("div", className, divTides);
      hdom.setElementText(
        eHeight,
        Units.getDisplayString(
          Units.convert(hl.v, "m", heightUnits),
          heightUnits,
          2,
        ),
      );

      hdom.createTextElement("div", className, hl.type, divTides);

      hdom.createTextElement("div", "left", intervalText, divTides);
    }

    if (isToday) {
      // Update next previous at one minute intervals.
      window.setTimeout(
        async () => this.#updateIntervals(),
        (60 - currentTime.second) * 1000,
      );
    }
  }

  static async #updateIntervals() {
    const hilo = document.getElementById("hilo");
    if (!hilo) {
      return;
    }
    const stationId = hilo.getAttribute("data-stationId");
    const dateString = hilo.getAttribute("data-dateString");
    if (stationId && dateString) {
      this.#showDateInfo(stationId, dateString);
    }
  }
}
