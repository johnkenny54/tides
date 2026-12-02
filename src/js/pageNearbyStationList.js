import { hdom } from "@htmltools/hdom";
import { NOAA } from "./noaa.js";
import { PageStation } from "./pageStation.js";
import { Settings } from "./settings.js";
import { Units } from "./units.js";
import { DateUtils } from "./dateUtils.js";
import { GeoUtils } from "./geoUtils.js";
import { Logger } from "./logger.js";
import { GenericPage } from "./genericPage.js";
import { PageStateStationList } from "./pageStateStationList.js";

export class PageNearbyStationList extends GenericPage {
  static async createPage() {
    this.saveLastPage();

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await this.#showNearbyStations(position.coords);
      },
      async () => {
        await PageStateStationList.createPage();
      },
    );
  }

  // INTERNAL METHODS

  /**
   * @param {import('./noaa.js').NOAAStationData} station
   * @param {number} dist
   * @param {import("./units.js").UnitType} units
   * @param {HTMLElement} container
   */
  static #addStation(station, dist, units, container) {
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

    hdom.createTextElement(
      "div",
      {},
      Units.getDisplayString(Units.convert(dist, "km", units), units, 2),
      container,
    );
  }

  /**
   * @param {GeolocationCoordinates} currentCoords
   */
  static async #showNearbyStations(currentCoords) {
    const ms = Settings.getMeasurementSystem();
    const distUnits = ms === "US" ? "mi" : "km";
    const distance = Math.round(Units.convert(15, "km", distUnits));

    const current = [currentCoords.longitude, currentCoords.latitude];
    const bbox = GeoUtils.getBBoxAround(
      current,
      Units.convert(distance, distUnits, "km"),
    );

    const d1 = Temporal.Now.instant().epochMilliseconds;
    const allStations = await NOAA.getStationList({
      latRange: {
        min: GeoUtils.getBBoxSouth(bbox),
        max: GeoUtils.getBBoxNorth(bbox),
      },
    });
    Logger.log(
      `station list retrieval time is ${Temporal.Now.instant().epochMilliseconds - d1}ms`,
    );

    /** @type {{dist:number,station:import('./noaa.js').NOAAStationData}[]} */
    const nearbyStations = [];
    const d2 = Temporal.Now.instant().epochMilliseconds;

    const minLng = GeoUtils.getBBoxWest(bbox);
    const maxLng = GeoUtils.getBBoxEast(bbox);
    for (const station of allStations) {
      const lng = station.getLongitude();
      if (lng >= minLng && lng <= maxLng) {
        const dist = GeoUtils.getDistanceKM(current, [
          lng,
          station.getLatitude(),
        ]);
        if (dist <= Units.convert(distance, distUnits, "km")) {
          nearbyStations.push({ dist: dist, station: station });
        }
      }
    }
    Logger.log(
      `station list filter time is ${Temporal.Now.instant().epochMilliseconds - d2}ms`,
    );
    nearbyStations.sort((a, b) => a.dist - b.dist);

    // Cache high/low data for nearby stations.
    const dateString = DateUtils.getCurrentDateString();
    nearbyStations.forEach((stn) =>
      NOAA.getHighLowData(stn.station.getId(), dateString),
    );

    const main = hdom.removeChildren("main");

    hdom.createTextElement(
      "h1",
      "centered",
      `Stations within ${Units.getDisplayString(distance, distUnits, 0)}`,
      main,
    );

    const container = hdom.createElement(
      "div",
      { id: "stations", class: "centered grid" },
      main,
    );
    for (const station of nearbyStations) {
      this.#addStation(station.station, station.dist, distUnits, container);
    }
  }
}
