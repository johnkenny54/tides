import { expect, test } from "vitest";
import { GeoUtils } from "../src/js/geoUtils.js";
import { MathUtils } from "../src/js/mathUtils.js";

test("getDistanceKM()", () => {
  const p1 = [-120, 37];
  const p2 = [-121, 38];
  expect(MathUtils.roundDecimals(GeoUtils.getDistanceKM(p1, p2), 2)).toBe(
    141.9,
  );
});

test("getBBoxAround()", () => {
  const p1 = [-120, 37];
  const dist = 10;
  const bbox = GeoUtils.getBBoxAround(p1, dist);

  expect(
    MathUtils.roundDecimals(
      GeoUtils.getDistanceKM(p1, [p1[0], GeoUtils.getBBoxSouth(bbox)]),
      3,
    ),
  ).toBe(dist);

  expect(
    MathUtils.roundDecimals(
      GeoUtils.getDistanceKM(p1, [p1[0], GeoUtils.getBBoxNorth(bbox)]),
      3,
    ),
  ).toBe(dist);

  expect(
    MathUtils.roundDecimals(
      GeoUtils.getDistanceKM(p1, [GeoUtils.getBBoxWest(bbox), p1[1]]),
      3,
    ),
  ).toBe(dist);

  expect(
    MathUtils.roundDecimals(
      GeoUtils.getDistanceKM(p1, [GeoUtils.getBBoxEast(bbox), p1[1]]),
      3,
    ),
  ).toBe(dist);
});
