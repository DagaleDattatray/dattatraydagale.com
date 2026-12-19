import { cover } from '../../../lib/cover.js';
import { getArticles } from '../../../lib/articles.js';
import { topics } from '../../../site.js';

export const getStaticPaths = async () => (await getArticles()).map(a => ({ params: { slug: a.id }, props: { text: a.data.cover ?? a.data.title, label: topics[a.data.topic] } }));
export const GET = ({ props }) => cover(props.text, props.label);
