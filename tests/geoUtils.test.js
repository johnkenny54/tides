import { describe, expect, test } from "vitest";
import { GeoUtils } from "../src/js/geoUtils.js";
import { MathUtils } from "../src/js/mathUtils.js";

describe("getDistanceKM()", () => {
  const tests = [
    {
      p1: [-120, 37],
      p2: [-121, 38],
      expected: 141.905,
    },
    {
      p1: [-122.27431725502387, 37.883252877314185],
      p2: [-122.37662053764397, 37.883252877314185],
      expected: 9,
    },
    {
      p1: [-122.27431725502387, 37.883252877314185],
      p2: [-122.42, 37.8633],
      expected: 13.008,
    },
  ];
  for (const testCase of tests) {
    test(`getDistanceKM([${testCase.p1}],[${testCase.p2}])`, () => {
      expect(
        MathUtils.roundDecimals(
          GeoUtils.getDistanceKM(testCase.p1, testCase.p2),
          3,
        ),
      ).toBe(testCase.expected);
    });
  }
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
