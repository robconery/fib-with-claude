// PISANO PERIODS
// ──────────────
//
// Take the Fibonacci sequence and look at it through a small window —
// say, the remainder when each number is divided by 10:
//
//   0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, ...   (Fibonacci)
//   0, 1, 1, 2, 3, 5, 8,  3,  1,  4,  5, ...   (mod 10)
//
// Something startling happens. The remainders eventually repeat. Not
// "eventually maybe" — *always*. For any modulus m you choose, the
// sequence (F(n) mod m) is periodic. The length of that loop is called
// the Pisano period, written π(m).
//
//   π(2)  = 3       π(3)  = 8       π(10) = 60
//   π(7)  = 16      π(11) = 10      π(60) = 120
//
// Why does this happen? Each step of Fibonacci only needs the previous
// two values to compute the next one. Mod m, there are only m × m
// possible pairs of values. By the pigeonhole principle, within m² + 1
// steps you must revisit a pair you've seen before — and once you do,
// the sequence loops forever.

// Generate one full period of F(n) mod m, starting at F(0) = 0.
// We stop the moment we see the pattern (0, 1) again, which is the
// signature that the sequence is about to repeat from the top.
export function pisanoSequence(modulus: number): number[] {
  if (modulus < 1) {
    throw new Error("Modulus must be a positive integer.");
  }

  const sequence: number[] = [];
  let previousRemainder = 0;
  let currentRemainder = 1;

  // Safety cap: theory guarantees the period is at most 6 × modulus,
  // so we'll never actually need this, but it stops runaway loops.
  const safetyLimit = 6 * modulus + 10;

  for (let step = 0; step < safetyLimit; step++) {
    sequence.push(previousRemainder);
    const nextRemainder = (previousRemainder + currentRemainder) % modulus;
    previousRemainder = currentRemainder;
    currentRemainder = nextRemainder;

    // The sequence restarts the moment we're back to (0, 1).
    if (previousRemainder === 0 && currentRemainder === 1) {
      return sequence;
    }
  }

  throw new Error(`Pisano period not found within safety limit for modulus ${modulus}.`);
}

// The length of the loop — the Pisano period π(m).
export function pisanoPeriod(modulus: number): number {
  return pisanoSequence(modulus).length;
}
