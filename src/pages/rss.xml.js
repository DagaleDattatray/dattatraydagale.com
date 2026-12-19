import rss from '@astrojs/rss';
import { getArticles } from '../lib/articles.js';

export async function GET(context) {
  return rss({
    title: 'Dattatray Dagale',
    description: 'Original articles on data, money, careers and creating online.',
    site: context.site,
    items: (await getArticles()).map(a => ({ title: a.data.title, description: a.data.description, pubDate: a.data.date, link: `/articles/${a.id}/` })),
  });
}
