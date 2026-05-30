import { describe, it, expect, beforeAll } from "@jest/globals";
import { fibonacciAt, fibonacciSequence } from "../lib/fibonacci";

describe("Feature: Fibonacci sequence — indexed and streamed", () => {
  // ---------------------------------------------------------------------
  // HAPPY PATH
  // ---------------------------------------------------------------------

  describe("Scenario: the first ten indexed values are canonical", () => {
    const canonical = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34];
    let computed: number[];

    beforeAll(() => {
      computed = canonical.map((_, position) => fibonacciAt(position));
    });

    it("yields fibonacciAt(0) = 0", () => {
      expect(computed[0]).toBe(0);
    });

    it("yields fibonacciAt(1) = 1", () => {
      expect(computed[1]).toBe(1);
    });

    it("matches the full canonical first ten", () => {
      expect(computed).toEqual(canonical);
    });
  });

  describe("Scenario: the generator agrees with the indexed function", () => {
    const stepCount = 20;
    let fromGenerator: number[];
    let fromIndex: number[];

    beforeAll(() => {
      fromGenerator = [];
      const iterator = fibonacciSequence();
      for (let step = 0; step < stepCount; step++) {
        fromGenerator.push(iterator.next().value as number);
      }
      fromIndex = fromGenerator.map((_, position) => fibonacciAt(position));
    });

    it("produces twenty values from the generator", () => {
      expect(fromGenerator).toHaveLength(stepCount);
    });

    it("agrees position-for-position with the indexed function", () => {
      expect(fromGenerator).toEqual(fromIndex);
    });
  });
});
