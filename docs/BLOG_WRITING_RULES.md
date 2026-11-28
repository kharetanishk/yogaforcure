# Blog writing checklist

Use this for every new post and every update. The Blog Builder shows the same
checks under **Before you publish**; they are reminders and never stop you
publishing.

Why it matters: Google holds health articles to a higher standard ("Your Money
or Your Life"), and AI tools such as ChatGPT, Perplexity and Google's AI
Overview prefer to quote pages that answer clearly and show where facts come
from.

## Before you write

- **Check the topic isn't already on the blog.** If it is, update that post
  instead of writing a new one. The admin panel stops duplicate titles.
- **Pick its topic group** from `lib/clusters.ts` (PCOD/PCOS and hormones,
  periods, pregnancy and postnatal, back pain, stress and sleep, beginners,
  online classes, weight loss). New posts are added to a group in that file;
  ask for it in the next code change.

## The parts every post needs

1. **Title that answers a real question**, e.g. "Can yoga help with PCOD weight
   gain?" For PCOD posts, write **PCOD/PCOS** in the title or the first
   paragraph, because people search for both.
2. **Quick answer** (the *Quick answer* box in the Builder): 40–60 words. The
   first sentence answers the title question directly. AI tools quote this.
3. **Main headings phrased the way people ask**, e.g. "How long does it take
   for yoga to help PCOD?" The first sentence under each heading answers it.
4. **FAQ with 5–8 questions.** Add a heading "Frequently Asked Questions",
   then each question with its answer. Start every answer with a one-sentence
   direct answer, then add one or two sentences of detail.
5. **Sources** (the *Sources* box): one per line, written as
   `Title | https://link | Publisher | Year`. Use PubMed, NIH, WHO,
   peer-reviewed journals or Indian government / AYUSH pages.
6. **Image descriptions:** give the cover and every pose photo its own
   description of what is in the picture, e.g. "Woman in bridge pose on a yoga
   mat at home", not "yoga".

## Statistics and research claims

- **Every number or "research shows" needs a source** in the Sources box,
  with a link that opens. For example "70 percent of women with PCOD…" or
  "studies show…".
- **No source? Say it without the number.** "Many women with PCOD have
  insulin resistance" instead of "70–80% of women…".
- **Never invent a study, a number or a link.** If you aren't sure a study
  exists, leave the claim out.
- Effort cues are fine without a source: "go to about 70% of your range".

## Safety and trust

- The page adds a health disclaimer and Neha's author box automatically, so
  you don't need to write them.
- For pregnancy, medical conditions and medication, tell readers to check
  with their doctor first.
- **Medically reviewed by** (optional): fill it in only if a qualified
  professional actually reviewed the post.

## After publishing

- Open the post and check the quick answer box, headings and sources look right.
- Run `MSYS_NO_PATHCONV=1 npx tsx scripts/backfill-report.ts https://yogaforcure.in`
  to see any post still missing a quick answer, FAQ or sources.
