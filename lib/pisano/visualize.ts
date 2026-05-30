// Imagine a clock face with `modulus` ticks around it. Each Fibonacci
// remainder is a tick we land on. Connect the dots in order and you get
// a closed path — the sequence literally draws a loop on the clock.
//
// This renders the sequence as ticks around a circle, with the visited
// remainders marked. It's a flat ASCII snapshot of something that
// really wants to be animated, but you can already see the structure.

import { pisanoSequence } from "./core";

export function visualizePisanoLoop(modulus: number): string {
  const sequence = pisanoSequence(modulus);
  const visited = new Set(sequence);

  const header = `Pisano π(${modulus}) = ${sequence.length}`;
  const subtitle = `Sequence: ${sequence.join(", ")}`;

  // Tick row: each remainder gets a slot. Visited ones are filled.
  const ticks: string[] = [];
  for (let value = 0; value < modulus; value++) {
    ticks.push(visited.has(value) ? "●" : "·");
  }
  const tickRow = ticks.join(" ");
  const labelRow = Array.from({ length: modulus }, (_, index) =>
    String(index % 10),
  ).join(" ");

  return [header, subtitle, "", tickRow, labelRow].join("\n");
}
