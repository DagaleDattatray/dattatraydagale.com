import { cover } from '../../../lib/cover.js';
import { getAutomations } from '../../../lib/articles.js';

export const getStaticPaths = async () => (await getAutomations()).map(a => ({ params: { slug: a.id }, props: { text: a.data.cover ?? a.data.title } }));
export const GET = ({ props }) => cover(props.text, 'Automation');
