import { getFeed } from './feed.js';
import saved from '../data/videos.json';

// Where to look next when a topic has nothing left to offer.
const near = { data: ['automation'], automation: ['data'], money: ['data'], career: ['data'], online: ['automation'] };

// Up to three things to see next, each of a different kind. `picks` are links chosen by hand, and they come first.
export async function getRelated({ url, topic, picks = [], skip = [] }) {
  const feed = (await getFeed()).filter(i => i.type !== 'Draft' && i.url !== url && !skip.includes(i.type));
  const all = [...feed, ...saved.map(v => ({ type: 'Video', ...v }))], out = [];
  const add = i => { if (i && out.length < 3 && !out.some(o => o.type === i.type)) out.push(i); };
  for (const pick of picks) {
    const found = all.find(i => i.url === pick);
    if (!found) console.warn(`[related] ${url}: nothing on the site has the link ${pick}`);
    add(found);
  }
  for (const t of [topic, ...near[topic]]) for (const type of ['Article', 'Automation', 'Video', 'Course', 'Download']) add(feed.find(i => i.type === type && i.topic === t));
  return out;
}
