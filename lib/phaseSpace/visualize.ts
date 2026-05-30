// Two ways to see the convergence:
//   1. As a list — watch the gap to φ collapse step by step.
//   2. As a log-log scatter — the points sit on a straight diagonal,
//      which is the golden line.

import { goldenRatio, phaseSpacePoints } from "./core";

// Each row shows a Fibonacci pair, its ratio, and the gap to φ. Watch
// the gap collapse — it shrinks by a factor of about φ² each step.
export function visualizeRatioConvergence(steps: number): string {
  const rows: string[] = [];
  rows.push(`Target: φ = ${goldenRatio.toFixed(12)}`);
  rows.push("");
  rows.push("step   F(n)        F(n+1)       ratio              gap to φ");
  rows.push("────   ─────────   ──────────   ────────────────   ────────────");

  for (const point of phaseSpacePoints(steps)) {
    const gap = Math.abs(point.ratio - goldenRatio);
    rows.push(
      `${String(point.position).padStart(3, " ")}    ` +
        `${String(point.x).padStart(9, " ")}   ` +
        `${String(point.y).padStart(10, " ")}   ` +
        `${point.ratio.toFixed(14).padStart(16, " ")}   ` +
        `${gap.toExponential(3).padStart(11, " ")}`,
    );
  }

  return rows.join("\n");
}

// We can't plot the raw points — they blow up exponentially. So we plot
// (log x, log y) instead. On a log-log plot, the golden line becomes a
// straight diagonal, and the points sit on it.
export function visualizePhaseSpaceScatter(steps: number): string {
  const points = phaseSpacePoints(steps);
  const logPoints = points.map((point) => ({
    logX: Math.log(point.x),
    logY: Math.log(point.y),
  }));

  const width = 50;
  const height = 18;
  const maxLogX = Math.max(...logPoints.map((point) => point.logX));
  const maxLogY = Math.max(...logPoints.map((point) => point.logY));

  const grid: string[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => " "),
  );

  for (const point of logPoints) {
    const column = Math.round((point.logX / maxLogX) * (width - 1));
    // Invert y so larger values sit higher on the screen.
    const row = height - 1 - Math.round((point.logY / maxLogY) * (height - 1));
    if (row >= 0 && row < height && column >= 0 && column < width) {
      grid[row][column] = "*";
    }
  }

  const framed: string[] = [];
  framed.push("log F(n+1)");
  framed.push("    ┌" + "─".repeat(width) + "┐");
  for (const row of grid) {
    framed.push("    │" + row.join("") + "│");
  }
  framed.push("    └" + "─".repeat(width) + "┘");
  framed.push("     " + "log F(n)".padStart(width / 2 + 4, " "));
  framed.push("");
  framed.push("The stars trace a straight diagonal — that's the golden line.");
  framed.push("On this log-log plot, slope 1 means ratio = constant = φ.");

  return framed.join("\n");
}
