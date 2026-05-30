import { describe, it, expect, beforeAll } from "@jest/globals";
import { phaseSpacePoints, goldenRatio, PhaseSpacePoint } from "../lib/phaseSpace";

describe("Feature: phase-space ratios converge to the golden ratio", () => {
  // ---------------------------------------------------------------------
  // HAPPY PATH
  // ---------------------------------------------------------------------

  describe("Scenario: consecutive ratios converge to φ after forty steps", () => {
    let lastPoint: PhaseSpacePoint;

    beforeAll(() => {
      const points = phaseSpacePoints(40);
      lastPoint = points[points.length - 1];
    });

    it("the final ratio is within 1e-10 of φ", () => {
      expect(Math.abs(lastPoint.ratio - goldenRatio)).toBeLessThan(1e-10);
    });
  });

  describe("Scenario: the gap to φ shrinks monotonically", () => {
    let gapsAreMonotonic: boolean;

    beforeAll(() => {
      const points = phaseSpacePoints(30);
      const gaps = points.map((point) => Math.abs(point.ratio - goldenRatio));
      gapsAreMonotonic = gaps.every(
        (gap, index) => index === 0 || gap <= gaps[index - 1],
      );
    });

    it("every successive gap is no larger than the one before it", () => {
      expect(gapsAreMonotonic).toBe(true);
    });
  });

  describe("Scenario: φ satisfies its own defining equation", () => {
    let leftHandSide: number;
    let rightHandSide: number;

    beforeAll(() => {
      leftHandSide = goldenRatio * goldenRatio;
      rightHandSide = goldenRatio + 1;
    });

    it("φ² equals φ + 1 to twelve decimal places", () => {
      expect(leftHandSide).toBeCloseTo(rightHandSide, 12);
    });
  });
});
