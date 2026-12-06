import { DateUtils } from "./dateUtils.js";
import { DB, STORE_HILO, STORE_STATES, STORE_STATIONS } from "./db.js";

/**
 * @typedef {{
 * t: string,
 * v: number,
 * type: 'L'|'H'
 * }} HighLowDataForDate
 *
 * @typedef {{
 * t: string,
 * v: string,
 * type: 'L'|'H'
 * }} RawHighLowData
 *
 * @typedef {{
 * state:string,
 * type:string,
 * id:string,
 * name:string,
 * lat:number,
 * lng:number
 * }} RawStationData
 *
 * @typedef {{
 * state:string,
 * }} StateData
 *
 * @callback FnStateFactory
 * @param {StateData} in
 * @returns {string}
 *
 * @callback FnStationFactory
 * @param {RawStationData} in
 * @returns {NOAAStationData}
 */

export class NOAA {
  /** @type {boolean|undefined} */
  static #listInitialized;

  /**
   * @param {string} stationId
   * @param {string} date
   * @returns {Promise<HighLowDataForDate[]>}
   */
  static async getHighLowData(stationId, date) {
    const db = await DB.getInstance();
    /** @type {Object<string,HighLowDataForDate[]>|undefined} */
    let stationData = await db.get(STORE_HILO, stationId);
    if (stationData !== undefined) {
      const dateData = stationData[date];
      if (dateData !== undefined) {
        return dateData;
      }
    }

    // Fill in data for the missing date and save to DB.
    const url = new URL(
      "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&interval=hilo&units=metric&time_zone=lst_ldt&datum=MLLW&format=json",
    );
    url.searchParams.set("station", stationId);
    // Get data for 180 days either side of requested date.
    url.searchParams.set(
      "begin_date",
      DateUtils.incrementDateString(date, -180),
    );
    url.searchParams.set("end_date", DateUtils.incrementDateString(date, 180));

    /** @type {{predictions:RawHighLowData[]}} */
    const rawData = await this.#getNoaaData(url);

    /** @type {Object<string,HighLowDataForDate[]>} */
    const newStationData = {};
    for (const hilo of rawData.predictions) {
      const dt = hilo.t.split(" ");
      const d = dt[0];
      let dateData = newStationData[d];
      if (dateData === undefined) {
        dateData = [];
        newStationData[d] = dateData;
      }
      dateData.push({ t: dt[1], v: parseFloat(hilo.v), type: hilo.type });
    }

    if (stationData === undefined) {
      stationData = newStationData;
    } else {
      for (const [k, v] of Object.entries(newStationData)) {
        stationData[k] = v;
      }
    }
    await db.put(STORE_HILO, stationData, stationId);

    return stationData[date];
  }

  /**
   * @param {string} id
   * @returns {Promise<NOAAStationData|undefined>}
   */
  static async getStationData(id) {
    const db = await DB.getInstance();
    const data = await db.get(STORE_STATIONS, id);
    return new NOAAStationData(data);
  }

  /**
   * @param {{latRange?:{min:number,max:number},state?:string}} [options]
   * @returns {Promise<NOAAStationData[]>}
   */
  static async getStationList(options = {}) {
    await this.#initializeStationList();

    const db = await DB.getInstance();

    /** @type {FnStationFactory} */
    const fn = (e) => new NOAAStationData(e);

    if (options.latRange) {
      return await db.getIndexedEntries(
        STORE_STATIONS,
        fn,
        "latitude",
        DB.getKeyRange(options.latRange.min, options.latRange.max),
      );
    }
    if (options.state !== undefined) {
      return await db.getIndexedEntries(
        STORE_STATIONS,
        fn,
        "state",
        DB.getKeyRange([options.state, -180], [options.state, 180]),
      );
    }

    return await db.getEntries(STORE_STATIONS, fn);
  }

  /**
   * @returns {Promise<string[]>}
   */
  static async getStationStateList() {
    await this.#initializeStationList();
    const db = await DB.getInstance();
    /** @type {StateData[]} */
    return await db.getEntries(STORE_STATES, (e) => e.state);
  }

  // Local Methods

  /**
   * @template T
   * @param {URL} url
   * @returns {Promise<T>}
   */
  static async #getNoaaData(url) {
    url.searchParams.set("application", "tidy");
    const resp = await fetch(url);
    return await resp.json();
  }

  static async #initializeStationList() {
    if (this.#listInitialized === true) {
      return;
    }

    const db = await DB.getInstance();
    const count = await db.getCount(STORE_STATIONS);

    if (count > 0) {
      this.#listInitialized = true;
      return;
    }

    // No stations found, initialize list.
    /** @type {{stations:RawStationData[]}} */
    const data = await this.#getNoaaData(
      new URL(
        "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions",
      ),
    );
    const rawStationData = data.stations;

    const states = new Set();

    /** @type {RawStationData[]} */
    const stations = [];
    for (const stn of rawStationData) {
      if (stn.state) {
        states.add(stn.state);
      }
      stations.push({
        id: stn.id,
        name: stn.name,
        state: stn.state,
        type: stn.type,
        lat: stn.lat,
        lng: stn.lng,
      });
    }

    await db.putList(STORE_STATIONS, stations);
    await db.putList(
      STORE_STATES,
      Array.from(states).map((s) => {
        return { state: s };
      }),
    );

    this.#listInitialized = true;
  }
}

export class NOAAStationData {
  #stationData;

  /**
   * @param {RawStationData} rawStationData
   */
  constructor(rawStationData) {
    this.#stationData = rawStationData;
  }

  getId() {
    return this.#stationData.id;
  }

  getLatitude() {
    return this.#stationData.lat;
  }

  getLongitude() {
    return this.#stationData.lng;
  }

  getState() {
    return this.#stationData.state;
  }

  getStationName() {
    return this.#stationData.name;
  }
}
