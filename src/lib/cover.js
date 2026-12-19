import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

// The picture people see when a link is shared (1200 x 630). Words with a number in them turn yellow.
const root = process.cwd(), W = 1200, H = 630, PANEL = 490;
const font = async (name, set, weight) => ({ name, weight, style: 'normal', data: await readFile(join(root, `node_modules/@fontsource/${name}/files/${name}-${set}-${weight}-normal.woff`)) });
// Onest has no ₹ sign, so Inter supplies it.
const fonts = Promise.all([font('onest', 'latin', 800), font('onest', 'latin', 600), font('inter', 'latin-ext', 800), font('inter', 'latin-ext', 600)]);
// A soft copy behind the digits fills the gaps between them, so the face keeps its colour when the picture is small.
const portrait = (async () => {
  const digits = await sharp(join(root, 'src/assets/portrait-numbers.png')).resize({ width: PANEL - 20 }).png().toBuffer();
  return sharp(await sharp(digits).blur(2.2).png().toBuffer()).composite([{ input: digits }]).modulate({ brightness: 1.12 }).png().toBuffer();
})();
const box = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export async function cover(text, label) {
  const longest = Math.max(...text.split(' ').map(w => w.length)), n = text.length;
  const size = Math.min(n <= 36 ? 92 : n <= 52 ? 84 : n <= 80 ? 68 : 56, 1050 / longest);
  const words = text.split(/\s+/).map(w => box({ marginRight: size * .24, color: /\d/.test(w) ? '#FFD43B' : '#fff' }, w));
  const svg = await satori(
    box({ width: W, height: H, background: '#2F4BFF', color: '#fff', fontFamily: 'onest, inter' }, [
      box({ width: W - PANEL, boxSizing: 'border-box', flexShrink: 0, flexDirection: 'column', justifyContent: 'space-between', padding: '52px 36px 48px 56px' }, [
        box({ fontSize: 26, fontWeight: 600, background: '#FFD43B', color: '#121629', borderRadius: 10, padding: '6px 16px', alignSelf: 'flex-start' }, label),
        box({ flexWrap: 'wrap', fontSize: size, fontWeight: 800, lineHeight: 1.04, letterSpacing: size * -.035 }, words),
        box({ fontSize: 30, fontWeight: 600 }, 'dattatraydagale.com'),
      ]),
      box({ width: PANEL, flexShrink: 0, background: '#121629' }, ''),
    ]),
    { width: W, height: H, fonts: await fonts },
  );
  const face = await portrait, { height } = await sharp(face).metadata();
  const image = await sharp(Buffer.from(svg)).composite([{ input: face, left: W - PANEL + 10, top: H - height }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return new Response(image, { headers: { 'Content-Type': 'image/jpeg' } });
}
