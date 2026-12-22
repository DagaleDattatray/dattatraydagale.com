import sharp from 'sharp';
import { appendFileSync } from 'node:fs';
import { askYouTube } from './youtube.js';
import saved from '../data/videos.json';

// Chooses a topic from the words in a video's title.
export function topicOf(title) {
  if (/\b(jobs?|career|salary|interview|engineer)\b/i.test(title)) return 'career';
  if (/\b(tax|SIP|budget|savings|invest\w*|inflation|loan|credit)\b/i.test(title)) return 'money';
  if (/\b(AI|SQL|excel|python|power bi|tableau|data)\b/i.test(title)) return 'data';
  return 'online';
}

let cache;
// Reads the newest videos when the site is built. If YouTube won't answer, it uses the saved list.
export function getVideos() {
  return (cache ??= askYouTube({ waits: process.env.CI ? [0, 5, 15, 30] : [0] }).catch(err => {
    useSaved(err);
    return saved.slice(0, 15);
  }));
}
// GitHub shows the warning on the build. After a week without a newer video, it also marks the run as failed, so you get an email.
function useSaved(err) {
  const day = saved[0].date.slice(0, 10), old = Date.now() - Date.parse(saved[0].date) > 7 * 864e5;
  console.warn(`${process.env.GITHUB_ACTIONS ? '::warning title=Old video list::' : '[videos] '}Using the saved list, newest ${day}: ${err.message}`);
  if (old && process.env.GITHUB_ENV) appendFileSync(process.env.GITHUB_ENV, `OLD_VIDEOS=${day}\n`);
}

const pictures = new Map();
// A video's picture, saved into the site so visitors' browsers never have to ask YouTube for it. Null if it can't be fetched.
export const videoId = url => new URL(url).searchParams.get('v');
export function getPicture(id) {
  if (!pictures.has(id)) pictures.set(id, (async () => {
    for (const name of ['maxresdefault', 'mqdefault']) {
      try {
        const res = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`, { signal: AbortSignal.timeout(10000) });
        if (res.ok) return await sharp(Buffer.from(await res.arrayBuffer())).resize(480, 270, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();
      } catch (err) { console.warn(`[videos] No picture for ${id}: ${err.message}`); }
    }
    return null;
  })());
  return pictures.get(id);
}
// The newest videos, for the top of the home page.
export async function getLatestVideos(n = 3) {
  return Promise.all((await getVideos()).slice(0, n).map(async v => { const id = videoId(v.url); return { ...v, id, picture: !!(await getPicture(id)) }; }));
}
