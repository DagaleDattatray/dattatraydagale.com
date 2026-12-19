import rss from '@astrojs/rss';
import { getArticles, getAutomations } from '../lib/articles.js';

export async function GET(context) {
  return rss({
    title: 'Dattatray Dagale',
    description: 'Original articles and automations on data, money, careers and creating online.',
    site: context.site,
    items: [...(await getArticles()).map(a => [a, 'articles']), ...(await getAutomations()).map(a => [a, 'automation'])]
      .sort(([a], [b]) => b.data.date - a.data.date)
      .map(([a, folder]) => ({ title: a.data.title, description: a.data.description, pubDate: a.data.date, link: `/${folder}/${a.id}/` })),
  });
}
