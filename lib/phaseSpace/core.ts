// PHASE SPACE: WHERE ADDITION BECOMES MULTIPLICATION
// ───────────────────────────────────────────────────
//
// The rule is purely additive: F(n+1) = F(n) + F(n−1). Nothing in the
// definition mentions multiplication, ratios, or geometry. And yet:
//
//   F(n+1) / F(n)  →  φ  ≈ 1.6180339887...
//
// The ratio of consecutive Fibonacci numbers converges to the golden
// ratio. A multiplicative constant emerges from a purely additive
// rule.
//
// Plot pairs of consecutive Fibonacci numbers as points in a 2D plane
// — what physicists call "phase space." They march outward — but not
// in a random direction. They snap onto a straight line through the
// origin with slope φ.

import { fibonacciSequence } from "../fibonacci";

export interface PhaseSpacePoint {
  position: number;
  x: number;
  y: number;
  ratio: number;
}

// Walk the Fibonacci sequence and emit each consecutive pair as a
// point. The `ratio` field is y/x — the running approximation of φ.
export function phaseSpacePoints(count: number): PhaseSpacePoint[] {
  const points: PhaseSpacePoint[] = [];
  const iterator = fibonacciSequence();
  let previousValue = iterator.next().value as number;

  for (let position = 0; position < count; position++) {
    const currentValue = iterator.next().value as number;
    // Skip the (0, 1) starter — its ratio is infinite and not useful.
    if (previousValue !== 0) {
      points.push({
        position,
        x: previousValue,
        y: currentValue,
        ratio: currentValue / previousValue,
      });
    }
    previousValue = currentValue;
  }

  return points;
}

// The number that the ratios converge to: (1 + √5) / 2.
export const goldenRatio = (1 + Math.sqrt(5)) / 2;
