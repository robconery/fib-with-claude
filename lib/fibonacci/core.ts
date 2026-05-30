// The Fibonacci sequence — the seed from which the whole library grows.
//
// Each number is the sum of the two before it. Start with 0 and 1, and
// the rest unfolds on its own:
//
//   0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, ...
//
// Everything in this library — periods, decompositions, spirals — is
// a different way of staring at this one tiny rule.

export function fibonacciAt(position: number): number {
  let previousNumber = 0;
  let currentNumber = 1;

  for (let step = 0; step < position; step++) {
    const nextNumber = previousNumber + currentNumber;
    previousNumber = currentNumber;
    currentNumber = nextNumber;
  }

  return previousNumber;
}

// A handy generator that yields Fibonacci numbers forever (well, until
// JavaScript's number type loses precision around position 79). Used by
// the other modules when they want to walk the sequence without knowing
// in advance how far they need to go.
export function* fibonacciSequence(): Generator<number> {
  let previousNumber = 0;
  let currentNumber = 1;

  while (true) {
    yield previousNumber;
    const nextNumber = previousNumber + currentNumber;
    previousNumber = currentNumber;
    currentNumber = nextNumber;
  }
}
