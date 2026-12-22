// Saves your newest videos to src/data/videos.json, the list the site uses when YouTube refuses to answer.
// Run it with `npm run videos`. Older videos stay in the list because some pages link to them.
import { readFile, writeFile } from 'node:fs/promises';
import { askYouTube } from '../src/lib/youtube.js';
const file = new URL('../src/data/videos.json', import.meta.url);
const old = JSON.parse(await readFile(file, 'utf8')), fresh = await askYouTube({ waits: [0, 3, 8] });
const added = fresh.filter(v => !old.some(o => o.url === v.url));
const list = [...fresh, ...old.filter(o => !fresh.some(v => v.url === o.url))].sort((a, b) => b.date.localeCompare(a.date));
await writeFile(file, JSON.stringify(list, null, 2) + '\n');
console.log(added.length ? `Added ${added.length}:\n${added.map(v => `  ${v.title}`).join('\n')}` : 'The list was already up to date.');
