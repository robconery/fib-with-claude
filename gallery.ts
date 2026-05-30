// Pisano gallery generator.
//
// Writes one SVG per modulus into `out/` plus an index.html that lays
// the whole set out in a grid. Run with:
//
//   npm run gallery
//
// Then open out/index.html in a browser and scroll through the patterns.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderPisanoSvg, pisanoPeriod } from "./lib/pisano";

const moduli = Array.from({ length: 23 }, (_, index) => index + 2); // 2..24
const outDirectory = join(__dirname, "out");

mkdirSync(outDirectory, { recursive: true });

const cards: string[] = [];

for (const modulus of moduli) {
  const svg = renderPisanoSvg(modulus, { size: 320 });
  const filename = `pisano-${String(modulus).padStart(2, "0")}.svg`;
  writeFileSync(join(outDirectory, filename), svg);

  const period = pisanoPeriod(modulus);
  cards.push(
    `  <figure class="card">
    <img src="${filename}" alt="Pisano loop for modulus ${modulus}" />
    <figcaption>
      <span class="modulus">m = ${modulus}</span>
      <span class="period">π(${modulus}) = ${period}</span>
    </figcaption>
  </figure>`,
  );
  console.log(`wrote ${filename}  π(${modulus}) = ${period}`);
}

const indexHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Pisano Gallery</title>
<style>
  :root { color-scheme: light dark; }
  body {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: #f6f8fa;
    color: #0d1117;
    margin: 0;
    padding: 32px;
  }
  header {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 32px;
  }
  h1 {
    font-size: 20px;
    font-weight: 600;
    margin: 0;
  }
  p.lede {
    margin: 0;
    max-width: 56ch;
    color: #57606a;
  }
  #replay {
    align-self: flex-start;
    margin-top: 4px;
    padding: 6px 14px;
    background: #0d1117;
    color: #f6f8fa;
    border: none;
    border-radius: 6px;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  #replay:hover { background: #24292f; }
  @media (prefers-color-scheme: dark) {
    #replay { background: #c9d1d9; color: #0d1117; }
    #replay:hover { background: #f0f6fc; }
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
  }
  .card {
    background: white;
    border: 1px solid #d0d7de;
    border-radius: 8px;
    padding: 12px;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .card img {
    width: 100%;
    height: auto;
    display: block;
  }
  figcaption {
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin-top: 8px;
    font-size: 13px;
    color: #57606a;
  }
  .modulus { font-weight: 600; color: #0d1117; }
  @media (prefers-color-scheme: dark) {
    body { background: #0d1117; color: #c9d1d9; }
    p.lede { color: #8b949e; }
    .card { background: #161b22; border-color: #30363d; }
    figcaption { color: #8b949e; }
    .modulus { color: #c9d1d9; }
  }
</style>
</head>
<body>
<header>
  <h1>Pisano Gallery</h1>
  <p class="lede">
    Put m points evenly around a circle, then connect each consecutive
    pair of Fibonacci remainders (mod m). The sequence closes into a loop
    every time. Each modulus draws its own shape.
  </p>
  <button id="replay" type="button">Replay all</button>
</header>
<div class="grid">
${cards.join("\n")}
</div>
<script>
  // Force every SVG to reload so its CSS animations restart from zero.
  // Cache-busting query string is the most reliable cross-browser trick.
  document.getElementById('replay').addEventListener('click', () => {
    const stamp = Date.now();
    for (const img of document.querySelectorAll('img')) {
      const base = img.src.split('?')[0];
      img.src = base + '?t=' + stamp;
    }
  });
</script>
</body>
</html>
`;

writeFileSync(join(outDirectory, "index.html"), indexHtml);
console.log(`\nwrote index.html (${moduli.length} cards)`);
console.log(`\nopen out/index.html in a browser to view the gallery.`);
