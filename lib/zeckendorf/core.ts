// ZECKENDORF'S THEOREM
// ────────────────────
//
// Pick any positive integer. I claim you can write it as a sum of
// Fibonacci numbers — and not only that, you can do it using *no two
// consecutive* Fibonacci numbers, and there's exactly *one* way to do
// so. This unique representation is called the Zeckendorf form.
//
//   17 = 13 + 3 + 1            (13, 3, 1 are non-consecutive in the Fib sequence)
//   100 = 89 + 8 + 3            ✓ non-consecutive
//   2026 = 1597 + 377 + 34 + 13 + 5
//
// The greedy algorithm below is what makes the theorem feel inevitable:
// at every step, just take the largest Fibonacci number that still
// fits. You'd think greed would fail somewhere — it never does.

import { fibonacciSequence } from "../fibonacci";

// Collect all Fibonacci numbers up to (but not exceeding) `limit`,
// skipping the initial 0 and the duplicate 1 so each value appears once.
function fibonacciNumbersUpTo(limit: number): number[] {
  const numbers: number[] = [];
  let seenFirstOne = false;

  for (const value of fibonacciSequence()) {
    if (value === 0) continue;
    if (value === 1) {
      if (seenFirstOne) continue;
      seenFirstOne = true;
    }
    if (value > limit) break;
    numbers.push(value);
  }

  return numbers;
}

// Greedy step: walk a pre-built Fibonacci list from largest to smallest
// and take each value that still fits. Pulled out so callers that also
// need the list (like `zeckendorfBits`) can compute it once and share.
function greedyDecompose(target: number, fibonacciNumbers: readonly number[]): number[] {
  const chosen: number[] = [];
  let remaining = target;

  for (let index = fibonacciNumbers.length - 1; index >= 0; index--) {
    const candidate = fibonacciNumbers[index];
    if (candidate <= remaining) {
      chosen.push(candidate);
      remaining -= candidate;
    }
  }

  return chosen;
}

// Fail-fast guard: Zeckendorf is only defined on positive integers, so
// reject anything else at the boundary instead of letting it propagate.
function requirePositiveInteger(value: number): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error("Zeckendorf decomposition is defined for positive integers.");
  }
}

// The greedy decomposition. What remains at the end is always zero.
export function zeckendorfDecomposition(targetNumber: number): number[] {
  requirePositiveInteger(targetNumber);
  return greedyDecompose(targetNumber, fibonacciNumbersUpTo(targetNumber));
}

// The "digit" form: a string of 0s and 1s indicating, for each
// Fibonacci number from largest to smallest, whether it's part of the
// sum. The signature feature: you will never see two 1s in a row.
export function zeckendorfBits(targetNumber: number): string {
  requirePositiveInteger(targetNumber);

  const fibonacciNumbers = fibonacciNumbersUpTo(targetNumber);
  const chosen = new Set(greedyDecompose(targetNumber, fibonacciNumbers));

  const bits: string[] = [];
  for (let index = fibonacciNumbers.length - 1; index >= 0; index--) {
    bits.push(chosen.has(fibonacciNumbers[index]) ? "1" : "0");
  }

  return bits.join("");
}
