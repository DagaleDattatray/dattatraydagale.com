import { youtubeChannelId } from '../site.js';

const text = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));

export function parse(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    title: text(e.match(/<title>(.*?)<\/title>/)[1]).replace(/\s*#shorts\b/i, ''),
    url: 'https://www.youtube.com/watch?v=' + e.match(/<yt:videoId>([\w-]+)</)[1],
    date: e.match(/<published>(.*?)</)[1],
  }));
}

// YouTube keeps the same list at two addresses. `waits` is how many seconds to pause before each round of asking.
const feeds = [`channel_id=${youtubeChannelId}`, `playlist_id=${youtubeChannelId.replace(/^UC/, 'UU')}`];
export async function askYouTube({ waits = [0], get = fetch } = {}) {
  let problem;
  for (const seconds of waits) {
    await wait(seconds);
    for (const feed of feeds) {
      try {
        const res = await get(`https://www.youtube.com/feeds/videos.xml?${feed}`, { signal: AbortSignal.timeout(10000) });
        if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
        const list = parse(await res.text());
        if (!list.length) throw new Error('the feed was empty');
        return list;
      } catch (err) { problem = err; }
    }
  }
  throw problem;
}
