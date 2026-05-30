# 🌀 Fibonacci, Three Ways

This is a tiny exploration library. One sequence, three angles, and a stack of code I actually want people to read.

Fibonacci is the rule everyone learns and then forgets about. Add the last two numbers, get the next one. That's it. But if you sit with it for a while, the sequence starts doing things it has no business doing. It loops when it shouldn't. It becomes a number system. It gives birth to the golden ratio out of nothing but addition. I wanted to put all three of those weird moments in one place, written down in a way that an actual human would enjoy reading.

So that's what this is. Not a math textbook. Not a library you'd npm install. A short walk through three of the most beautiful things hiding inside one tiny rule.

## The Video

You can see the whole video here: https://youtu.be/J3C0Vv4AP3Y. If you want to join my community that's pushing the edges of what's possible with agentic code, [come on over](https://ai.bigmachine.io).

## 🔭 The three angles

1. **Pisano periods** in `lib/pisano/`. An infinite sequence gets forced into a finite loop the moment you look at it through any modulus. Pigeonhole principle, applied with a smirk.
2. **Zeckendorf decomposition** in `lib/zeckendorf/`. Every positive integer has exactly one representation as a sum of non-consecutive Fibonacci numbers. It's a number system written in "base φ", and yes that's as cool as it sounds.
3. **Phase space** in `lib/phaseSpace/`. Plot consecutive Fibonacci pairs on a 2D plane and watch the golden ratio appear out of the geometry. A multiplicative constant falls out of a purely additive rule, which is the kind of thing that makes me pace around the apartment.

Each one is split into `core.ts` (the math) and `visualize.ts` (the ASCII rendering), so you can read whichever part you want without the other getting in your way.

## ▶️ Run the tour

```sh
npm start
```

You'll get a Pisano clock face, a Zeckendorf bit table, and the ratio convergence followed by a tiny log-log scatter plot of the golden line. It's all printed to the terminal, because terminals are still the best place to look at math.

## 🎨 Render the gallery

```sh
npm run gallery
```

This writes an SVG of the Pisano loop for moduli 2 through 24 into `out/`, plus an `out/index.html` that lays them all out in a grid. Each SVG is self-animating: open the page and the chords draw themselves in sequence order, with the dots popping in as the path first touches them. All moduli finish drawing at roughly the same wall-clock time, which means π(2) feels deliberate and π(120) sweeps. There's a "Replay all" button at the top to watch the whole thing assemble again. π(12) folds back on itself in a way that's almost embarrassing how pretty it is.

## 🧪 Run the tests

```sh
npm test
```

These aren't sanity-check-the-first-five-values tests. They check the *invariants* the theorems promise. Zeckendorf bit strings never contain "11". The Pisano sequence really does loop. Consecutive ratios really do converge to φ, monotonically. If any of these fail, the math itself would be broken, and that would be a hell of a bug report.

## 📚 Going deeper

If you want the architecture story or the session that produced it, look in `docs/`. `PROJECT.md` is the spec. `MEMORY.md` is the running log of how we got here.

Cheers!
