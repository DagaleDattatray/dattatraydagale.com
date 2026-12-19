import { courses } from '../site.js';
import { getArticles } from './articles.js';
import { getVideos, topicOf } from './videos.js';

// Everything you make, in one list: your articles first, then videos, then courses.
export async function getFeed() {
  const articles = (await getArticles()).map(a => ({ type: a.data.draft ? 'Draft' : 'Article', title: a.data.title, url: `/articles/${a.id}/`, date: a.data.date, topic: a.data.topic }));
  const videos = (await getVideos()).map(v => ({ type: 'Video', ...v, topic: topicOf(v.title) }));
  return [...articles, ...videos, ...courses.map(c => ({ type: 'Course', ...c, title: `${c.title} course` }))];
}
