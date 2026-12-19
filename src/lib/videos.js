import { youtubeChannelId } from '../site.js';
import saved from '../data/videos.json';

const text = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

// Chooses a topic from the words in a video's title.
export function topicOf(title) {
  if (/\b(jobs?|career|salary|interview|engineer)\b/i.test(title)) return 'career';
  if (/\b(tax|SIP|budget|savings|invest\w*|inflation|loan|credit)\b/i.test(title)) return 'money';
  if (/\b(AI|SQL|excel|python|power bi|tableau|data)\b/i.test(title)) return 'data';
  return 'online';
}

function parse(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    title: text(e.match(/<title>(.*?)<\/title>/)[1]).replace(/\s*#shorts\b/i, ''),
    url: 'https://www.youtube.com/watch?v=' + e.match(/<yt:videoId>([\w-]+)</)[1],
    date: e.match(/<published>(.*?)</)[1],
  }));
}

let cache;
// Reads the newest videos when the site is built. If YouTube can't be reached, it uses the saved list.
export function getVideos() {
  return (cache ??= (async () => {
    try {
      const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${youtubeChannelId}`, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
      const list = parse(await res.text());
      if (!list.length) throw new Error('the feed was empty');
      return list;
    } catch (err) {
      console.warn(`[videos] Using the saved list: ${err.message}`);
      return saved;
    }
  })());
}
