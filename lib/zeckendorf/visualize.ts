// Stack a column of integers next to their Zeckendorf bit patterns.
// Look down the column and you'll see a fractal-feeling texture: gaps
// between 1s are always at least one cell wide. It's a number system
// drawn as a fabric.

import { zeckendorfBits, zeckendorfDecomposition } from "./core";

export function visualizeZeckendorfTable(upTo: number): string {
  const rows: string[] = [];
  rows.push("n     bits        sum");
  rows.push("───   ─────────   ─────────────────");

  const widestBitString = zeckendorfBits(upTo).length;

  for (let value = 1; value <= upTo; value++) {
    const bits = zeckendorfBits(value).padStart(widestBitString, " ");
    const sum = zeckendorfDecomposition(value).join(" + ");
    rows.push(`${String(value).padStart(3, " ")}   ${bits}   ${sum}`);
  }

  return rows.join("\n");
}
