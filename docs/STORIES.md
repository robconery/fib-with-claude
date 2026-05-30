# User Stories

One story per Feature. Each acceptance criterion maps to a Scenario in
the spec file for that feature.

---

## Story 1 — Fibonacci sequence

**As** a developer building Fibonacci-derived tools,
**I want** a Fibonacci primitive that is both indexable and streamable,
**so that** I can either jump to a position or walk the sequence
without knowing where I'll stop.

### Acceptance criteria

- The first ten indexed values are the canonical Fibonacci numbers.
- The generator agrees with the indexed function position for position.

---

## Story 2 — Pisano periods

**As** a number-theory hobbyist,
**I want** to compute Pisano periods and visualize them,
**so that** I can see — both numerically and as a picture — how
Fibonacci-mod-*m* loops back on itself.

### Acceptance criteria — math

- `pisanoPeriod(m)` matches the known OEIS A001175 values for small *m*.
- The sequence really does repeat: two consecutive periods are
  identical.
- Every Pisano sequence begins with (0, 1).

### Acceptance criteria — SVG renderer

- The output is a well-formed `<svg>…</svg>` document with the
  expected `viewBox`.
- One `<line>` is drawn per step in the period.
- One `<circle>` is drawn per position around the ring.
- `showLabels` controls whether the π(m) caption appears.
- Animation is on by default and can be turned off with
  `animate: false`.
- Animation delays are strictly increasing in sequence order.

### Acceptance criteria — invalid input

- A modulus less than 1 throws.

---

## Story 3 — Zeckendorf decomposition

**As** a learner exploring representation theorems,
**I want** to decompose any positive integer into non-consecutive
Fibonacci numbers,
**so that** I can verify Zeckendorf's theorem holds across a wide
range of inputs.

### Acceptance criteria — happy path

- For every integer 1..200, the decomposition's parts sum back to the
  input.
- For every integer 1..200, no two chosen Fibonacci numbers are
  adjacent in the Fibonacci sequence.
- For every integer 1..200, the bit string never contains `"11"`.

### Acceptance criteria — invalid input

- Zero throws.
- Negative integers throw.
- Non-integers throw.

---

## Story 4 — Phase space and the golden ratio

**As** someone trying to *feel* why φ shows up everywhere,
**I want** to see consecutive Fibonacci ratios converge to φ,
**so that** the link between additive recursion and multiplicative
geometry becomes concrete.

### Acceptance criteria

- After 40 steps, the ratio is within 1e-10 of φ.
- The gap to φ is monotonically non-increasing.
- φ satisfies φ² = φ + 1 to twelve decimal places.
