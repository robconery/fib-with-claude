import { describe, it, expect, beforeAll } from "@jest/globals";
import { pisanoSequence, pisanoPeriod, renderPisanoSvg } from "../lib/pisano";

describe("Feature: Pisano periods — Fibonacci mod m loops", () => {
  // ---------------------------------------------------------------------
  // HAPPY PATH — math
  // ---------------------------------------------------------------------

  describe("Scenario: known OEIS A001175 period values", () => {
    const knownPeriods: Record<number, number> = {
      2: 3, 3: 8, 4: 6, 5: 20, 6: 24, 7: 16,
      8: 12, 9: 24, 10: 60, 11: 10, 12: 24,
    };

    it.each(Object.entries(knownPeriods))(
      "π(%s) = %s",
      (modulus, expectedPeriod) => {
        expect(pisanoPeriod(Number(modulus))).toBe(Number(expectedPeriod));
      },
    );
  });

  describe("Scenario: the sequence repeats after one full period", () => {
    const modulus = 10;
    let firstLoop: number[];
    let secondLoop: number[];

    beforeAll(() => {
      // Compute remainders directly to sidestep Number overflow past F(78).
      const period = pisanoPeriod(modulus);
      const remainders: number[] = [];
      let previousRemainder = 0;
      let currentRemainder = 1;
      for (let step = 0; step < 2 * period; step++) {
        remainders.push(previousRemainder);
        const nextRemainder = (previousRemainder + currentRemainder) % modulus;
        previousRemainder = currentRemainder;
        currentRemainder = nextRemainder;
      }
      firstLoop = remainders.slice(0, period);
      secondLoop = remainders.slice(period);
    });

    it("the second period mirrors the first exactly", () => {
      expect(secondLoop).toEqual(firstLoop);
    });
  });

  describe("Scenario: every Pisano sequence begins (0, 1, ...)", () => {
    const moduli = [2, 5, 7, 13, 100];
    let sequences: Map<number, number[]>;

    beforeAll(() => {
      sequences = new Map(moduli.map((m) => [m, pisanoSequence(m)]));
    });

    it.each(moduli)("sequence for mod %i starts with 0", (modulus) => {
      expect(sequences.get(modulus)![0]).toBe(0);
    });

    it.each(moduli)("sequence for mod %i continues with 1", (modulus) => {
      expect(sequences.get(modulus)![1]).toBe(1);
    });
  });
});

describe("Feature: Pisano SVG renderer", () => {
  // ---------------------------------------------------------------------
  // HAPPY PATH — structural document checks
  // ---------------------------------------------------------------------

  describe("Scenario: rendering the default SVG document for mod 10", () => {
    let svg: string;

    beforeAll(() => {
      svg = renderPisanoSvg(10);
    });

    it("opens with an <svg tag", () => {
      expect(svg.startsWith("<svg")).toBe(true);
    });

    it("closes with </svg>", () => {
      expect(svg.endsWith("</svg>")).toBe(true);
    });

    it("declares the expected viewBox", () => {
      expect(svg).toContain('viewBox="0 0 320 320"');
    });
  });

  describe("Scenario: one chord per step of the period", () => {
    const moduli = [5, 7, 10, 12];
    let lineCounts: Map<number, number>;

    beforeAll(() => {
      lineCounts = new Map(
        moduli.map((m) => [m, (renderPisanoSvg(m).match(/<line /g) ?? []).length]),
      );
    });

    it.each(moduli)(
      "draws π(%i) chords",
      (modulus) => {
        expect(lineCounts.get(modulus)).toBe(pisanoPeriod(modulus));
      },
    );
  });

  describe("Scenario: one ring circle per position", () => {
    const moduli = [5, 7, 10];
    let circleCounts: Map<number, number>;

    beforeAll(() => {
      circleCounts = new Map(
        moduli.map((m) => [m, (renderPisanoSvg(m).match(/<circle /g) ?? []).length]),
      );
    });

    it.each(moduli)(
      "draws %i circles around the ring",
      (modulus) => {
        expect(circleCounts.get(modulus)).toBe(modulus);
      },
    );
  });

  describe("Scenario: the showLabels option toggles the π(m) caption", () => {
    let withLabels: string;
    let withoutLabels: string;

    beforeAll(() => {
      withLabels = renderPisanoSvg(10, { showLabels: true });
      withoutLabels = renderPisanoSvg(10, { showLabels: false });
    });

    it("includes the caption when showLabels is true", () => {
      expect(withLabels).toContain("π(10) = 60");
    });

    it("omits the caption when showLabels is false", () => {
      expect(withoutLabels).not.toContain("π(");
    });
  });

  describe("Scenario: animation is on by default", () => {
    let animated: string;

    beforeAll(() => {
      animated = renderPisanoSvg(10);
    });

    it("declares the drawChord keyframes", () => {
      expect(animated).toContain("@keyframes drawChord");
    });

    it("marks chords with the chord class", () => {
      expect(animated).toContain('class="chord"');
    });

    it("emits per-chord --delay custom properties", () => {
      expect(animated).toContain("--delay:");
    });
  });

  describe("Scenario: animation is suppressed when animate is false", () => {
    let still: string;

    beforeAll(() => {
      still = renderPisanoSvg(10, { animate: false });
    });

    it("emits no @keyframes block", () => {
      expect(still).not.toContain("@keyframes");
    });

    it("omits the chord class", () => {
      expect(still).not.toContain('class="chord"');
    });
  });

  describe("Scenario: animation delays are staggered in sequence order", () => {
    const modulus = 5;
    let chordDelays: number[];

    beforeAll(() => {
      const svg = renderPisanoSvg(modulus);
      chordDelays = Array.from(
        svg.matchAll(/class="chord"[^/]*--delay:([\d.]+)s/g),
      ).map((match) => parseFloat(match[1]));
    });

    it("emits one chord delay per period step", () => {
      expect(chordDelays).toHaveLength(pisanoPeriod(modulus));
    });

    it("orders chord delays strictly increasing", () => {
      const strictlyIncreasing = chordDelays.every(
        (delay, index) => index === 0 || delay > chordDelays[index - 1],
      );
      expect(strictlyIncreasing).toBe(true);
    });
  });
});
