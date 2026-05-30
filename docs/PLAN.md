# Build Plan — Fibonacci Explorations

Derived from `docs/PROJECT.md`. This is the build plan the BDD specs target.

## Goal

A small TypeScript library that demonstrates three mathematical properties of
the Fibonacci sequence, with each property cleanly separated into pure math
(`core.ts`) and presentation (`visualize.ts`).

## Features

### 1. Fibonacci sequence (`lib/fibonacci/`)

The seed. Every other module depends on this and only this.

- `fibonacciAt(position)` returns the Fibonacci number at a given index.
- `fibonacciSequence()` is an infinite generator yielding the sequence.
- The two must agree position-for-position.

### 2. Pisano periods (`lib/pisano/`)

The Fibonacci sequence mod *m* is always periodic. The length of that
period is π(*m*).

- `pisanoSequence(m)` returns one full period of F(n) mod m, beginning
  with (0, 1).
- `pisanoPeriod(m)` returns the length of that period.
- `renderPisanoSvg(m, options?)` renders the period as an SVG chord
  diagram on an *m*-point ring, with an optional `showLabels` and
  optional CSS `animate` mode (on by default).
- Invalid moduli (< 1) are rejected.

### 3. Zeckendorf decomposition (`lib/zeckendorf/`)

Every positive integer has a unique representation as a sum of
non-consecutive Fibonacci numbers.

- `zeckendorfDecomposition(n)` returns the parts as an array.
- `zeckendorfBits(n)` returns the corresponding bit string.
- The parts always sum to *n*. The bit string never contains `"11"`.
  Chosen Fibonacci numbers are never adjacent in the sequence.
- Non-positive or non-integer input is rejected.

### 4. Phase space + golden ratio (`lib/phaseSpace/`)

Plot consecutive Fibonacci pairs as points. The ratio y/x converges to
φ from one side, monotonically.

- `phaseSpacePoints(count)` returns `{ position, x, y, ratio }` for each
  consecutive pair.
- `goldenRatio` is the constant φ.
- Ratios converge to φ. The gap shrinks at every step. φ satisfies
  φ² = φ + 1.

## Architectural rules the specs implicitly defend

- Each module is tested only through its public barrel (`index.ts`).
- Specs test *properties*, not example outputs.
- Math modules never import from presentation modules.

## Test runner

Jest with `ts-jest`. See `package.json`. Import from `@jest/globals`.
