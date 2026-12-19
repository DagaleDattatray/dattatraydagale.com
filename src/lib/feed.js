import { courses } from '../site.js';
import { getArticles, getAutomations } from './articles.js';
import { getVideos, topicOf } from './videos.js';
import downloads from '../data/downloads.json';

// Everything you make, in one list: your articles first, then automations, videos, courses and downloads.
export async function getFeed() {
  const articles = (await getArticles()).map(a => ({ type: a.data.draft ? 'Draft' : 'Article', title: a.data.title, url: `/articles/${a.id}/`, date: a.data.date, topic: a.data.topic }));
  const automations = (await getAutomations()).map(a => ({ type: a.data.draft ? 'Draft' : 'Automation', title: a.data.title, url: `/automation/${a.id}/`, date: a.data.date, topic: 'automation' }));
  const videos = (await getVideos()).map(v => ({ type: 'Video', ...v, topic: topicOf(v.title) }));
  return [...articles, ...automations, ...videos, ...courses.map(c => ({ type: 'Course', ...c, title: `${c.title} course` })), ...downloads.map(d => ({ type: 'Download', title: d.title, url: `/downloads/#${d.id}`, topic: d.topic }))];
}
