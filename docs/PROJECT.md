# 📐 PROJECT.md

This is the spec. If you're an LLM or a human picking this project up cold, read this first. It will tell you where everything lives, why it lives there, and what rules the code is trying to follow.

## 🎯 What this project is

A small TypeScript library that explores three properties of the Fibonacci sequence: Pisano periods, Zeckendorf decomposition, and the phase-space convergence to the golden ratio. Each property gets its own module. Each module is split into pure math and presentation. There's a guided tour script at the root that prints all three explorations to the terminal.

It is not a production library and was never meant to be one. The point is the code being readable and the architecture being honest, so that someone learning either the math or the SOLID patterns can pick it up and follow along.

## 🏗 Layout

```
.
├── main.ts                    The guided tour. App entry point, not library code.
├── gallery.ts                 Pisano SVG gallery generator. Writes out/.
├── lib/
│   ├── fibonacci/             The seed. Everything else depends on this.
│   │   ├── core.ts            fibonacciAt, fibonacciSequence
│   │   └── index.ts           Barrel re-export
│   ├── pisano/
│   │   ├── core.ts            pisanoSequence, pisanoPeriod (pure math)
│   │   ├── visualize.ts       visualizePisanoLoop (ASCII clock face)
│   │   ├── svg.ts             renderPisanoSvg (SVG string art)
│   │   └── index.ts
│   ├── zeckendorf/
│   │   ├── core.ts            zeckendorfDecomposition, zeckendorfBits
│   │   ├── visualize.ts       visualizeZeckendorfTable
│   │   └── index.ts
│   └── phaseSpace/
│       ├── core.ts            phaseSpacePoints, goldenRatio, PhaseSpacePoint
│       ├── visualize.ts       visualizeRatioConvergence, visualizePhaseSpaceScatter
│       └── index.ts
├── tests/
│   ├── fibonacci.test.ts
│   ├── pisano.test.ts
│   ├── zeckendorf.test.ts
│   └── phaseSpace.test.ts
├── config/                    Reserved for runtime configuration. Empty for now.
├── out/                       Generated SVG gallery output. Gitignored.
├── package.json
├── tsconfig.json
└── CLAUDE.md                  Project rules. Read this too.
```

## 🧱 Architecture rules

These are the rules the code is trying to honor. If you change something and one of these breaks, you've drifted.

### 1. Math never depends on rendering

`core.ts` in any module knows nothing about terminals, strings, padding, or ASCII art. It returns numbers, arrays, and structured objects. `visualize.ts` is the only place that turns those into something human-readable. This is plain Single Responsibility, and it pays off the moment you want to render the same data as JSON, or HTML, or a Remotion video frame.

### 2. Dependencies point inward, toward `fibonacci/`

`fibonacci/` depends on nothing. `pisano/`, `zeckendorf/`, and `phaseSpace/` depend on `fibonacci/` and nothing else. They do not depend on each other. If you ever feel the urge to import from `pisano/` into `zeckendorf/`, stop and ask why. There's probably a missing concept that belongs back in `fibonacci/`.

### 3. Each module exposes itself through `index.ts`

Import sites stay clean: `import { pisanoPeriod } from "../lib/pisano"`. Nobody outside a module reaches into `core.ts` or `visualize.ts` directly. The barrel is the public face. If something doesn't belong in the barrel, it isn't part of the module's API.

### 4. No top-level `lib/index.ts` barrel-of-barrels

Tempting, but it creates cycle risk and trashes tree-shaking. Callers import from the specific module they need.

### 5. `main.ts` lives at the root, not in `lib/`

`lib/` is library code. `main.ts` is an executable that uses the library. Mixing them was the original sin of the first version of this project, and we fixed it. Keep it fixed.

### 6. Tests live in `tests/`, one file per module

Per `CLAUDE.md`. They use Jest with `ts-jest`. The test files do not poke at private internals. They test through each module's public barrel, which means if the barrel forgets to export something, the tests will tell you.

## 🧪 Testing philosophy

The tests aren't example-based. They check properties.

- The Zeckendorf bit string never contains "11", *for every integer from 1 to 200*.
- The decomposition always sums back to the original.
- The Pisano sequence really does repeat after one period (two periods compared side by side).
- The phase-space ratios converge to φ monotonically.
- φ satisfies its own defining equation, `φ² = φ + 1`.

If any of those fail, it isn't a bug in the code. It's a bug in the math, which would be a very strange day.

User stories should be authored using the `user-stories` skill before writing new specs, per `CLAUDE.md`. BDD-style specs follow the `bdd-specs` skill conventions.

## 🛠 Tooling

- **TypeScript** with strict mode. See `tsconfig.json`.
- **Jest + ts-jest** for the test runner. Run with `npm test`.
- **ts-node** for the guided tour. Run with `npm start`.
- **`npm run gallery`** renders the Pisano SVG gallery into `out/`. Open `out/index.html` to view.
- **Imports drop the `.ts` extension** everywhere. This keeps both Jest and Node happy without configuration gymnastics.

## ➕ Adding a fourth exploration

Say you want to add Lucas numbers, or Binet's formula, or the divisibility properties.

1. Create `lib/<topic>/` with `core.ts`, optionally `visualize.ts`, and `index.ts`.
2. `core.ts` imports from `../fibonacci` and nothing else inside `lib/`.
3. `visualize.ts` imports from `./core` only.
4. `index.ts` re-exports the public surface.
5. Add `tests/<topic>.test.ts`. Test the properties, not the examples.
6. If it belongs in the tour, add a section to `main.ts`. If not, leave it out. The tour is curated, not exhaustive.

## 🧭 Project rules (from `CLAUDE.md`)

These are non-negotiable. Pasted here so they don't get lost.

- All logic goes in `lib/`. Configuration goes in `config/`. Tests go in `tests/`.
- Code style follows `design-principles`, `gof-patterns`, `solid-principles` where they help, and `typescript-best-practices` where it doesn't cause nonsense.
- BDD specs use the `bdd-specs` skill. User stories use the `user-stories` skill.

## 🤝 If you're an LLM continuing this work

Read `CLAUDE.md` first, then this file, then `docs/MEMORY.md` for the decision history. Don't reshape the architecture without a reason. The split between `core.ts` and `visualize.ts` is doing real work, even though it looks like overkill for a four-module project. It's there so the fifth and sixth modules don't fight you.
