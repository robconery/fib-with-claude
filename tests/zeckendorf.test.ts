import { describe, it, expect, beforeAll } from "@jest/globals";
import { fibonacciSequence } from "../lib/fibonacci";
import { zeckendorfDecomposition, zeckendorfBits } from "../lib/zeckendorf";

const UPPER_BOUND = 200;
const inputs = Array.from({ length: UPPER_BOUND }, (_, i) => i + 1);

describe("Feature: Zeckendorf decomposition of every positive integer", () => {
  // ---------------------------------------------------------------------
  // HAPPY PATH — property checks across 1..200
  // ---------------------------------------------------------------------

  describe("Scenario: decompositions sum back to the original number", () => {
    let firstViolation: { value: number; sum: number } | null;

    beforeAll(() => {
      firstViolation = null;
      for (const value of inputs) {
        const parts = zeckendorfDecomposition(value);
        const sum = parts.reduce((total, part) => total + part, 0);
        if (sum !== value) {
          firstViolation = { value, sum };
          break;
        }
      }
    });

    it("every decomposition in 1..200 sums to its input", () => {
      expect(firstViolation).toBeNull();
    });
  });

  describe("Scenario: chosen Fibonacci numbers are never adjacent in the sequence", () => {
    let firstAdjacent: { value: number; gap: number } | null;

    beforeAll(() => {
      const fibList: number[] = [];
      const iterator = fibonacciSequence();
      iterator.next();
      let seenFirstOne = false;
      while (fibList.length < 30) {
        const next = iterator.next().value as number;
        if (next === 1 && !seenFirstOne) {
          seenFirstOne = true;
          fibList.push(1);
          continue;
        }
        if (next === 1) continue;
        fibList.push(next);
      }
      const indexOf = new Map(fibList.map((value, index) => [value, index]));

      firstAdjacent = null;
      for (const value of inputs) {
        const parts = zeckendorfDecomposition(value);
        const indices = parts
          .map((part) => indexOf.get(part)!)
          .sort((a, b) => a - b);
        for (let i = 1; i < indices.length; i++) {
          const gap = indices[i] - indices[i - 1];
          if (gap < 2) {
            firstAdjacent = { value, gap };
            break;
          }
        }
        if (firstAdjacent) break;
      }
    });

    it("no two chosen Fibonacci numbers are adjacent across 1..200", () => {
      expect(firstAdjacent).toBeNull();
    });
  });

  describe("Scenario: the Zeckendorf bit string never contains '11'", () => {
    let firstWithConsecutive: number | null;

    beforeAll(() => {
      firstWithConsecutive = null;
      for (const value of inputs) {
        if (zeckendorfBits(value).includes("11")) {
          firstWithConsecutive = value;
          break;
        }
      }
    });

    it("no bit string in 1..200 contains '11'", () => {
      expect(firstWithConsecutive).toBeNull();
    });
  });

  // ---------------------------------------------------------------------
  // SAD PATH — segregated; each invalid input is its own Scenario
  // ---------------------------------------------------------------------

  describe("Scenario: rejecting zero", () => {
    let act: () => unknown;
    beforeAll(() => {
      act = () => zeckendorfDecomposition(0);
    });

    it("throws", () => {
      expect(act).toThrow();
    });
  });

  describe("Scenario: rejecting a negative integer", () => {
    let act: () => unknown;
    beforeAll(() => {
      act = () => zeckendorfDecomposition(-5);
    });

    it("throws", () => {
      expect(act).toThrow();
    });
  });

  describe("Scenario: rejecting a non-integer", () => {
    let act: () => unknown;
    beforeAll(() => {
      act = () => zeckendorfDecomposition(2.5);
    });

    it("throws", () => {
      expect(act).toThrow();
    });
  });
});
