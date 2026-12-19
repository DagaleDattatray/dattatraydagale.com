import { getLatestVideos, getPicture } from '../../lib/videos.js';

export async function getStaticPaths() {
  return (await getLatestVideos()).filter(v => v.picture).map(v => ({ params: { id: v.id } }));
}
export async function GET({ params }) {
  return new Response(await getPicture(params.id), { headers: { 'Content-Type': 'image/jpeg' } });
}
