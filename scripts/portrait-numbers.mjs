// Turns the portrait into the grid of colours the home page animation draws with digits.
// Run: node scripts/portrait-numbers.mjs <mask.png>   (white = person, black = background, same size as the photo)
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
const crop = { left: 92, top: 34, width: 444, height: 450 }, cols = 143, rows = 145;
const read = async (file, f = s => s) => {
  const cut = await f(sharp(file).extract(crop)).png().toBuffer(); // finish this step first: sharp would otherwise resize before f
  return sharp(cut).resize(cols, rows, { kernel: 'lanczos3' }).toColourspace('srgb').removeAlpha().raw().toBuffer();
};
const photo = await read('src/assets/portrait.jpg', s => s.sharpen({ sigma: 2.5, m1: 1.3, m2: 3 }));
const mask = await read(process.argv[2]);
const clamp = v => Math.min(1, Math.max(0, v)), code = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// "cells" has one character per place: "." is background, "#" is the person.
// "colours" has three characters (red, green, blue) for each "#".
let cells = '', colours = '';
for (let i = 0; i < cols * rows; i++) {
  if (mask[i * 3] < 150) { cells += '.'; continue; }
  const c = [0, 1, 2].map(k => photo[i * 3 + k] / 255), y = .3 * c[0] + .59 * c[1] + .11 * c[2];
  // Digits leave gaps, so keep skin rich instead of white, and tint the darkest parts with the site's blue so hair and suit show.
  const dark = clamp((.34 - y) / .34), want = .09 + .98 * y ** 1.12, gain = want / Math.max(.06, y);
  let lit = c.map(v => Math.max(0, (y + (v - y) * 1.3) * gain));
  const top = Math.max(...lit); if (top > .97) lit = lit.map(v => v * .97 / top);
  const out = lit.map((v, k) => clamp(v + ([.2, .28, .85][k] * (.38 + y) - v) * dark * .7));
  cells += '#'; colours += out.map(v => code[Math.round(v * 63)]).join('');
}
writeFileSync('src/data/portrait-numbers.json', JSON.stringify({ cols, rows, cells, colours }));
console.log(colours.length / 3, 'digits');

// The same portrait as a see-through picture, for the thumbnails in src/lib/cover.js.
const size = 8; let n = 0, digits = '';
[...cells].forEach((cell, i) => {
  if (cell === '.') return;
  const [r, g, b] = [0, 1, 2].map(k => Math.round(code.indexOf(colours[n * 3 + k]) / 63 * 255)), y = (.3 * r + .59 * g + .11 * b) / 255; n++;
  digits += `<text x="${(i % cols + .5) * size}" y="${(Math.floor(i / cols) + .9) * size}" font-size="${size * (1.4 + .35 * y)}" fill="rgb(${r},${g},${b})">${(n * 7 + Math.floor(n / 13)) % 10}</text>`;
});
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * size}" height="${rows * size}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800">${digits}</svg>`)).png({ palette: true, quality: 90 }).toFile('src/assets/portrait-numbers.png');
