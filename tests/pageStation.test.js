import { describe, expect, test } from "vitest";
import { PageStation } from "../src/js/pageStation.js";

describe("test duration strings", () => {
  const testCases = [
    { minutes: -1, expected: "1 minute ago" },
    { minutes: 0, expected: "now" },
    { minutes: 1, expected: "in 1 minute" },
    { minutes: 2, expected: "in 2 minutes" },
    { minutes: 60, expected: "in 1 hour" },
    { minutes: 61, expected: "in 1 hour 1 minute" },
    { minutes: 121, expected: "in 2 hours 1 minute" },
  ];
  for (const t of testCases) {
    test(t.minutes.toString(), () => {
      expect(PageStation.formatDuration(t.minutes)).toBe(t.expected);
    });
  }
});
