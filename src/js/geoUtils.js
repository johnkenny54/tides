import { MathUtils } from "./mathUtils.js";

export class GeoUtils {
  /**
   * @param {import("geojson").Position} point
   * @param {number} distance distance in km
   * @returns {import("geojson").BBox}
   */
  static getBBoxAround(point, distance) {
    const phiMid = MathUtils.degToRadian(point[1]);
    const K1 = this.#getK1(phiMid);
    const deltaPhi = distance / K1;
    const K2 = this.#getK2(phiMid);
    const deltaLambda = distance / K2;
    return [
      point[0] - deltaLambda,
      point[1] - deltaPhi,
      point[0] + deltaLambda,
      point[1] + deltaPhi,
    ];
  }

  /**
   * @param {import("geojson").BBox} bbox
   * @returns {number}
   */
  static getBBoxEast(bbox) {
    return bbox[2];
  }

  /**
   * @param {import("geojson").BBox} bbox
   * @returns {number}
   */
  static getBBoxNorth(bbox) {
    return bbox[3];
  }

  /**
   * @param {import("geojson").BBox} bbox
   * @returns {number}
   */
  static getBBoxSouth(bbox) {
    return bbox[1];
  }

  /**
   * @param {import("geojson").BBox} bbox
   * @returns {number}
   */
  static getBBoxWest(bbox) {
    return bbox[0];
  }

  /**
   * @param {import('geojson').Position} p1
   * @param {import('geojson').Position} p2
   * @returns {number}
   */
  static getDistanceKM(p1, p2) {
    // Using https://en.wikipedia.org/wiki/Geographical_distance#FCC's_formula.
    const phi1 = p1[1]; // latitude degrees
    const phi2 = p2[1];
    const phiMid = MathUtils.degToRadian((phi1 + phi2) / 2); // radians

    const K1 = this.#getK1(phiMid);
    const deltaPhi = phi2 - phi1;

    const K2 = this.#getK2(phiMid);

    const K1dp = K1 * deltaPhi;
    const K2dl = K2 * (p2[0] - p1[0]);

    return Math.sqrt(K1dp * K1dp + K2dl * K2dl);
  }

  // Local Methods

  /**
   * @param {number} phiMid latitude in radians
   * @returns {number}
   */
  static #getK1(phiMid) {
    return (
      111.13209 - 0.56605 * Math.cos(2 * phiMid) + 0.0012 * Math.cos(4 * phiMid)
    );
  }

  /**
   * @param {number} phiMid latitude in radians
   * @returns {number}
   */
  static #getK2(phiMid) {
    return (
      111.41513 * Math.cos(phiMid) -
      0.09455 * Math.cos(3 * phiMid) +
      0.00012 * Math.cos(5 * phiMid)
    );
  }
}
