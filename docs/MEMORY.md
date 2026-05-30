# 🧠 MEMORY.md

A running log of how this project got to where it is. Prompts, decisions, the moments where I changed my mind. If you're picking this up later (LLM or human), this is the story behind the code.

## 🌱 The starting state

Before the cleanup, the project was a flat `src/` directory holding five TypeScript files plus a stale `fibonacci.ts` sitting at the root. Tests lived alongside the source. The runner was `bun:test`. It worked, but it was the kind of thing that gets messy the second you add a fifth or sixth module.

Then `CLAUDE.md` got rewritten with actual rules:

- All logic goes in `lib/`.
- Configuration goes in `config/`.
- Tests go in `tests/`, using Jest.
- Follow `design-principles`, `gof-patterns`, `solid-principles` where they help.

That was the trigger for everything below.

## 🪜 Round one: the basic restructure

**Prompt:** "restructure my project based on new instructions in CLAUDE.md"

I asked three questions up front, because they were the kind of decisions I didn't want to make alone:

1. Should I delete the stale root-level `fibonacci.ts`? (It was an older copy of the one in `src/`.)
2. Should I migrate the tests from `bun:test` to Jest, since `CLAUDE.md` now mandates Jest?
3. Should I create an empty `config/` directory so the structure is real even though there's nothing in it yet?

Answer to all three was yes. So I did the moves:

- `src/*.ts` (the math modules and the tour script) → `lib/`
- `src/index.test.ts` → `tests/index.test.ts`, switched from `bun:test` to `@jest/globals`
- Created `config/.gitkeep`
- Deleted the stale root `fibonacci.ts` and the now-empty `src/`
- Stripped `.ts` from import paths so both Jest and Node would resolve them without fighting me
- Added a minimal `package.json` (Jest, ts-jest, ts-node, typescript) and a `tsconfig.json`

End of round one. Clean enough, but the `lib/` directory was now a flat pile of files, and the tour script `lib/index.ts` was sitting next to the actual library code, which felt wrong.

## 🪜 Round two: the SOLID pass

**Prompt:** "Refactor the code now, structuring the code in a more SOLID, architectural way. I don't like the fib code taking over the lib directory, and I like the idea of having an index root in a `lib/fibonacci` directory too. What do you think? What am I missing?"

Good question, and the answer I gave back was the most interesting moment of the session.

The user's instinct (group everything under `lib/fibonacci/` with a barrel `index.ts`) was right but didn't go far enough. The deeper SOLID problem was that every module was mixing **computation** (`pisanoPeriod`, `zeckendorfDecomposition`) with **presentation** (`visualizePisanoLoop`, `visualizeZeckendorfTable`). That's a Single Responsibility violation no matter how you arrange the folders.

So I proposed a different shape:

- `lib/fibonacci/` for the core sequence (it's the seed everything depends on).
- `lib/pisano/`, `lib/zeckendorf/`, `lib/phaseSpace/` as **siblings**, not children. They're *applications* of Fibonacci, not subtypes of it.
- Each module split into `core.ts` (pure math) and `visualize.ts` (rendering), with an `index.ts` barrel.
- `lib/index.ts` (the guided tour) moves to `main.ts` at the repo root. It's an app entry point, not library code, and pretending otherwise was the original sin.

The user said: "yes it's best to start off with good structure so let's do it right. Give me your plan before you do anything."

So I wrote the plan, including the things I deliberately wasn't doing:

- **Not** introducing interfaces for the visualizers. One renderer per module today. Speculative abstraction is the enemy.
- **Not** adding a top-level `lib/index.ts` barrel-of-barrels. Cycle risk and tree-shaking pain for no real upside.

User said go.

## 🛠 What got built

Final layout after round two:

```
lib/
  fibonacci/{core, index}.ts
  pisano/{core, visualize, index}.ts
  zeckendorf/{core, visualize, index}.ts
  phaseSpace/{core, visualize, index}.ts
main.ts
tests/
  fibonacci.test.ts
  pisano.test.ts
  zeckendorf.test.ts
  phaseSpace.test.ts
```

The monolithic `tests/index.test.ts` got split into four spec files, one per module. The tour moved from `lib/index.ts` to `main.ts` at the root, and `package.json`'s `start` script was updated to match.

## ✍️ Round three: the docs

**Prompt:** "create a docs directory that has three markdown documents, written in my writing style (`/rob-writing`) with emoji for readability."

Three files:

- `README.md` at the root. What this is, what it represents, why it exists. Short and warm.
- `docs/PROJECT.md`. The spec. Architecture, rules, philosophy, how to add a fourth exploration. The document you hand the next person.
- `docs/MEMORY.md`. This file. The session history.

Voice rule: Rob's voice. No em-dashes. No "here's the thing". No condescension. Emoji used sparingly as section markers, not decoration.

## 🎨 Round four: the Pisano SVG gallery

**Prompt:** "Let's put together an SVG renderer for one of the fib methods. I want to *see* the output somehow."

The recommendation was Pisano, by a wide margin. The ASCII tick row is fine but the *real* Pisano loop is string art: put `m` points around a circle and connect each consecutive pair of remainders. Every modulus draws a different closed figure. Phase space is the more famous one but its log-log scatter is already legible in ASCII, so the visual upgrade was smaller.

What got added:

- `lib/pisano/svg.ts`. `renderPisanoSvg(modulus, options)` returns an SVG string. Options for size, padding, colors, and whether to show the label. Math still lives in `core.ts`; this file imports from `./core` and nothing else.
- `lib/pisano/index.ts` now re-exports `renderPisanoSvg` and its `PisanoSvgOptions` type.
- `gallery.ts` at the root. Walks moduli 2 through 24, writes one SVG per modulus into `out/`, then emits an `out/index.html` that shows all of them in a responsive grid (light and dark mode).
- `npm run gallery` script wired up.
- `out/` added to `.gitignore`.
- Pisano test file picked up structural checks for the SVG renderer: one `<line>` per period step, one `<circle>` per modulus position, label toggle works.

The architecture rule from `PROJECT.md` ("`core.ts` / `visualize.ts` split is load-bearing the moment a second renderer appears") just paid off. The math wasn't touched. Adding SVG was a single new file plus one barrel line.

## 🎬 Round five: animating the gallery

**Prompt:** "I want to see this animated."

The recommendation was CSS keyframes baked directly into each SVG, with per-chord durations tuned so every modulus finishes drawing at roughly the same wall-clock time. Tradeoff acknowledged up front: chord N for a high-period modulus draws in tens of milliseconds, chord N for a low-period modulus draws over a full second. That asymmetry is part of the charm. π(2) feels deliberate. π(120) sweeps.

What got added:

- `renderPisanoSvg` gained `animate` (default true) and `animationDuration` (default 4 seconds) options.
- Each chord gets a `class="chord"` and inline CSS custom properties for `--len`, `--dur`, and `--delay`. A shared `@keyframes drawChord` animates `stroke-dashoffset` from `var(--len)` to `0`, so the line traces itself.
- Visited dots get the same treatment with a 0.25s `appearDot` opacity fade, timed to fire when the sequence first lands on that point.
- Gallery `index.html` got a "Replay all" button that cache-busts every `<img>` `src` to force the browser to re-fetch the SVGs and restart their animations.
- Pisano test file picked up structural checks for the animation: keyframes present by default, removable via `animate: false`, chord delays strictly increase in sequence order.

The architecture rule held up again. Adding animation didn't touch `core.ts` or `visualize.ts`. The SVG renderer absorbed the change inside its own file.

## 🪞 What I'd flag for the next person

A few things that are easy to break if you're not paying attention:

1. **Imports drop `.ts` extensions.** Both inside `lib/` and in the tests. If you add a new file and write `from "./core.ts"`, the build will complain. Use `from "./core"` instead.
2. **The barrel `index.ts` is the public face of each module.** If you add a new export and forget to add it to the barrel, the tests will silently work (they could import from `./core` directly) but external callers will break. Don't reach past the barrel from outside the module.
3. **`main.ts` is the only place that wires modules together.** The library modules never import each other (except depending on `fibonacci/`). If you find yourself reaching across modules inside `lib/`, you've drifted.
4. **The `core.ts` / `visualize.ts` split is load-bearing.** It looks like overkill at four modules. It stops looking like overkill the moment you add a JSON renderer, a React renderer, or a Remotion frame renderer. Keep the split.

That's the story. The code is in `lib/`. The rules are in `CLAUDE.md` and `docs/PROJECT.md`. Have fun.
