// A guided tour through the three explorations. Run this file with
//
//   npm start
//
// and read each section. Each one shows you a different angle of
// Fibonacci — three different ways the same simple rule reveals itself.

import { visualizePisanoLoop, pisanoPeriod } from "./lib/pisano";
import { visualizeZeckendorfTable } from "./lib/zeckendorf";
import {
  visualizeRatioConvergence,
  visualizePhaseSpaceScatter,
} from "./lib/phaseSpace";

function printSection(title: string, body: string): void {
  console.log("\n");
  console.log("═".repeat(70));
  console.log(`  ${title}`);
  console.log("═".repeat(70));
  console.log("");
  console.log(body);
}

printSection(
  "1. PISANO PERIODS — when an infinite sequence is forced into a loop",
  visualizePisanoLoop(10),
);

console.log("\nA few more periods, to feel the pattern:");
for (const modulus of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  console.log(`  π(${String(modulus).padStart(2)}) = ${pisanoPeriod(modulus)}`);
}

printSection(
  "2. ZECKENDORF DECOMPOSITION — Fibonacci as a number system",
  visualizeZeckendorfTable(20),
);

printSection(
  "3. PHASE SPACE — how addition gives birth to the golden ratio",
  visualizeRatioConvergence(20),
);

console.log("");
console.log(visualizePhaseSpaceScatter(40));
