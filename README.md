# dattatraydagale.com

## Write an article
1. Copy `src/content/articles/_template.md` into `src/content/drafts` and rename it. The drafts folder stays on this Mac and is never uploaded, so back it up yourself. The file name becomes the address: `my-first-sql-project.md` becomes `/articles/my-first-sql-project/`. Don't change it after publishing.
2. Fill in the title, description, date and topic (`data`, `automation`, `money`, `career` or `online`), then write below the second `---`.
3. To publish, remove the `draft: true` line, move the file to `src/content/articles`, and push.

## Post an automation

1. Copy `src/content/automations/_template.md`, rename it (the name becomes the address) and give it the next `number`. Work in `src/content/drafts/automations` if you want it to stay on this Mac.
2. Put the code in `src/examples` and write its file name after `code:`. Test it first. Leave `code` out if there isn't any.
3. Write exactly four `steps`. `pattern` is `clock`, `approve` or `split`.
4. Remove `draft: true`, make sure the file is in `src/content/automations`, and push. The highest number becomes the big one on the Automation page.

A post with more than three `##` headings is treated as a long guide: it gets a list of sections, and its code goes at the end. A new sample clip goes in `public/automation`.
Keep details of your own setup out of it. Check screenshots for passwords, keys and email addresses.
The guide is `src/pages/automation/guide.astro`. Check its tool limits about once a year. Articles with `topic: automation` are listed at the bottom of it.

## What to see next

Every article and automation ends with up to three matching things. The site picks them by topic. To choose one yourself, add its full link under `related:` at the top of the post.

## Free downloads

The list is `src/data/downloads.json`. Put the file in `public/downloads` and a picture of it, with the same id, in `src/assets/downloads`. The sources are in `scripts/downloads`: edit the `.html` and run `sh scripts/downloads/make-pdfs.sh`, or edit and run `make-budget.py`.

## The Work page

The projects are in `src/data/work.json`, and the first one is shown biggest. Put a picture in `src/assets/work` with the same name as the project's `id`, or leave it out and give the project `words` to show instead.

## The Services page

The words are in `src/data/services.json`. Each line in `prices` is the job, the price and the usual time. Use `[]` to show no prices. To add a service, copy one and change it, then update "two kinds of work" in `src/pages/services.astro`, where the steps and rules are too.
The messy sheet is `src/lib/tidy.js`. Its orders are made up, and the totals are worked out each time the site is built.

## The resume

Edit `src/data/resume.json`, then run `sh scripts/resume/make-pdf.sh` so the PDF matches the page. Check that the PDF is still one page. Never add a phone number or home address, because the file is public.

## The Now page

Edit `src/data/now.json` about once a month, and change `updated` to that day's date.

## See the site on your Mac
Run `npm install` once, then `npm run dev`. Drafts are visible here and never on the published site.

## Change links, topics or courses
Edit `src/site.js`.

## Publishing
Each push to `main` rebuilds the site. It also rebuilds every morning to pick up new YouTube videos. GitHub may pause that daily run if the repository has no activity for 60 days. You can switch it back on from the Actions tab.
If YouTube won't answer, the build tries again for about a minute, then uses the list in `src/data/videos.json`. Run `npm run videos` on your Mac before you publish to refresh that list. If the newest saved video is over a week old and YouTube still won't answer, the site is published as usual but the run is marked as failed, so GitHub can email you.

## The opening animation

The home page opens with numbers that turn into a table, a chart and your portrait as you scroll. It lives in `src/components/Numbers.astro`; the words are near the top of that file. People who have turned off animations on their device see a still version.

The About page has an animated timeline. Its words, dates and awards are in `src/data/story.json`, oldest first. To add a step, copy one and change it. `icon` can be book, speech, play, pen, cap, rupee, bars, star or site.

On the home page, right after the animation, "My latest work" shows your newest published article and three newest videos. The Excel tool below it is in `src/components/Tool.astro`. It updates itself each time the site is built. A topic with nothing in it stays hidden until you publish something for it.

The portrait is stored as numbers in `src/data/portrait-numbers.json`. Changing it needs a new photo, a cut-out mask of it, and `node scripts/portrait-numbers.mjs mask.png`.

## The jargon box

The words are in `src/data/words.json`. Copy a line, change the word and its plain meaning, and keep a comma after every line except the last. The first word in the list shows first.

## Thumbnails

Every article gets its own picture for WhatsApp, LinkedIn and X, made automatically from its `cover` line (or the title if there isn't one). Words with a number in them turn yellow. The design is in `src/lib/cover.js`. See it at the article's address followed by `cover.jpg`.
