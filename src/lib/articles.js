import { getCollection } from 'astro:content';

// Drafts show up while you work locally, and never in the published site.
export async function getArticles() {
  const all = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date - a.data.date);
}
// Newest number first.
export async function getAutomations() {
  const all = await getCollection('automations', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.number - a.data.number);
}
export const formatDate = (d, year = true) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year && { year: 'numeric' }), timeZone: 'Asia/Kolkata' });
