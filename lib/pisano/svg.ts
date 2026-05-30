// SVG renderer for the Pisano loop.
//
// We put `modulus` points evenly around a circle, then connect each
// consecutive pair of remainders in the Pisano sequence with a straight
// line. The result is a closed figure: a piece of string art generated
// by modular Fibonacci. Different moduli draw wildly different shapes.
//
// When `animate` is on, each chord traces itself in sequence using a
// CSS stroke-dashoffset animation. All moduli finish at the same
// wall-clock time because per-chord duration scales with 1/period.
//
// Internally this module is split into four small concerns:
//   1. geometry      — placing points around a circle
//   2. chord mode    — a discriminated-union "Strategy" picking how a
//                      chord is rendered (static or animated)
//   3. element       — pure functions that emit one SVG fragment each
//   4. orchestration — `renderPisanoSvg` wires the pieces together
//
// Each piece does one thing, takes data in, and returns a string out.
// Nothing reads from anything it doesn't own.

import { pisanoSequence } from "./core";

// ──────────────────────────────────────────────────────────────────────
// Public options
// ──────────────────────────────────────────────────────────────────────

export interface PisanoSvgOptions {
  size?: number;
  padding?: number;
  strokeColor?: string;
  pointColor?: string;
  backgroundColor?: string;
  showLabels?: boolean;
  animate?: boolean;
  animationDuration?: number;
}

interface ResolvedOptions {
  size: number;
  padding: number;
  strokeColor: string;
  pointColor: string;
  backgroundColor: string;
  showLabels: boolean;
  animate: boolean;
  animationDuration: number;
}

const DEFAULT_OPTIONS: ResolvedOptions = {
  size: 320,
  padding: 28,
  strokeColor: "#1f6feb",
  pointColor: "#0d1117",
  backgroundColor: "#ffffff",
  showLabels: true,
  animate: true,
  animationDuration: 4,
};

// ──────────────────────────────────────────────────────────────────────
// 1. Geometry
// ──────────────────────────────────────────────────────────────────────

interface Point {
  x: number;
  y: number;
}

// Evenly spaced points around a circle, starting at the top (12 o'clock)
// so remainder 0 sits at the top of the ring.
function pointsOnCircle(count: number, center: Point, radius: number): Point[] {
  const points: Point[] = [];
  for (let index = 0; index < count; index++) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
    points.push({
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    });
  }
  return points;
}

// ──────────────────────────────────────────────────────────────────────
// 2. Chord mode (Strategy as a discriminated union)
// ──────────────────────────────────────────────────────────────────────

type ChordMode =
  | { kind: "static" }
  | { kind: "animated"; chordDuration: number };

// The earliest step at which each remainder appears. Used to time the
// dots so each one pops in exactly when a chord first reaches it.
function firstTouchStep(sequence: readonly number[]): Map<number, number> {
  const firstTouch = new Map<number, number>();
  for (let step = 0; step < sequence.length; step++) {
    const remainder = sequence[step];
    if (!firstTouch.has(remainder)) firstTouch.set(remainder, step);
  }
  return firstTouch;
}

// ──────────────────────────────────────────────────────────────────────
// 3. Element renderers — each owns exactly one SVG fragment
// ──────────────────────────────────────────────────────────────────────

function renderChord(from: Point, to: Point, step: number, mode: ChordMode): string {
  const x1 = from.x.toFixed(2);
  const y1 = from.y.toFixed(2);
  const x2 = to.x.toFixed(2);
  const y2 = to.y.toFixed(2);

  if (mode.kind === "static") {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`;
  }

  const length = Math.hypot(to.x - from.x, to.y - from.y).toFixed(2);
  const delay = (step * mode.chordDuration).toFixed(4);
  const duration = mode.chordDuration.toFixed(4);
  return (
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ` +
    `class="chord" stroke-dasharray="${length}" ` +
    `style="--len:${length};--dur:${duration}s;--delay:${delay}s" />`
  );
}

function renderVisitedDot(point: Point, color: string, delaySeconds: number | null): string {
  const cx = point.x.toFixed(2);
  const cy = point.y.toFixed(2);
  if (delaySeconds === null) {
    return `<circle cx="${cx}" cy="${cy}" r="3" fill="${color}" />`;
  }
  const delay = delaySeconds.toFixed(4);
  return (
    `<circle cx="${cx}" cy="${cy}" r="3" ` +
    `fill="${color}" class="dot" style="--delay:${delay}s" />`
  );
}

function renderUnvisitedRing(point: Point, color: string): string {
  const cx = point.x.toFixed(2);
  const cy = point.y.toFixed(2);
  return (
    `<circle cx="${cx}" cy="${cy}" r="2.5" ` +
    `fill="none" stroke="${color}" stroke-opacity="0.25" stroke-width="1" />`
  );
}

function renderLabel(modulus: number, period: number, options: ResolvedOptions): string {
  return (
    `<text x="${options.size / 2}" y="${options.size - 8}" text-anchor="middle" ` +
    `font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" ` +
    `fill="${options.pointColor}">π(${modulus}) = ${period}</text>`
  );
}

// The animation CSS. Each chord starts with stroke-dashoffset equal to
// its own length (invisible), then animates to 0 (fully drawn) over its
// per-chord window. Each dot pops in at the moment the sequence first
// touches it.
const ANIMATION_STYLE_BLOCK = `<style>
  .chord {
    stroke-dashoffset: var(--len);
    animation: drawChord var(--dur) linear var(--delay) 1 forwards;
  }
  .dot {
    opacity: 0;
    animation: appearDot 0.25s ease-out var(--delay) 1 forwards;
  }
  @keyframes drawChord { to { stroke-dashoffset: 0; } }
  @keyframes appearDot { to { opacity: 1; } }
</style>`;

// ──────────────────────────────────────────────────────────────────────
// 4. Orchestration
// ──────────────────────────────────────────────────────────────────────

export function renderPisanoSvg(modulus: number, options: PisanoSvgOptions = {}): string {
  const resolved: ResolvedOptions = { ...DEFAULT_OPTIONS, ...options };

  const sequence = pisanoSequence(modulus);
  const period = sequence.length;

  const center: Point = { x: resolved.size / 2, y: resolved.size / 2 };
  const radius = resolved.size / 2 - resolved.padding;
  const ringPoints = pointsOnCircle(modulus, center, radius);

  const chordDuration = resolved.animationDuration / period;
  const chordMode: ChordMode = resolved.animate
    ? { kind: "animated", chordDuration }
    : { kind: "static" };

  // Walk the sequence and emit one chord per step. The final chord
  // closes the loop back to (0, 1), the signature of the repeat.
  const chords: string[] = [];
  for (let step = 0; step < period; step++) {
    const from = ringPoints[sequence[step]];
    const to = ringPoints[sequence[(step + 1) % period]];
    chords.push(renderChord(from, to, step, chordMode));
  }

  // Visited indices get a filled dot; unvisited get a faint ring.
  const visited = new Set(sequence);
  const firstTouch = resolved.animate ? firstTouchStep(sequence) : null;
  const dots: string[] = [];
  for (let index = 0; index < modulus; index++) {
    const point = ringPoints[index];
    if (!visited.has(index)) {
      dots.push(renderUnvisitedRing(point, resolved.pointColor));
      continue;
    }
    const delay = firstTouch ? (firstTouch.get(index) ?? 0) * chordDuration : null;
    dots.push(renderVisitedDot(point, resolved.pointColor, delay));
  }

  const documentParts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${resolved.size} ${resolved.size}" width="${resolved.size}" height="${resolved.size}">`,
    resolved.animate ? ANIMATION_STYLE_BLOCK : "",
    `<rect width="${resolved.size}" height="${resolved.size}" fill="${resolved.backgroundColor}" />`,
    `<g stroke="${resolved.strokeColor}" stroke-width="1.2" stroke-opacity="0.85" fill="none">`,
    ...chords,
    `</g>`,
    `<g>`,
    ...dots,
    `</g>`,
    resolved.showLabels ? renderLabel(modulus, period, resolved) : "",
    `</svg>`,
  ];

  return documentParts.filter(Boolean).join("\n");
}
