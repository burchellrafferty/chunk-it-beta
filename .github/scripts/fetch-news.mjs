// Builds news.json for the Kids News page from trusted news sources written for children and students.
// Keeps only the headline, a short snippet, the date and a link back to the original. No full articles are copied.
// Usage: node tools/fetch-news.mjs [output path]   (default: ./news.json). Needs Node 18+ (global fetch).
import fs from 'node:fs';

const OUT = process.argv[2] || 'news.json';
const SOURCES = [
  { name: 'BBC Newsround', url: 'https://feeds.bbci.co.uk/newsround/rss.xml', topic: null, max: 30 },
  { name: 'Science News Explores', url: 'https://www.snexplores.org/feed', topic: 'Science', max: 15 },
  { name: 'Time for Kids', url: 'https://www.timeforkids.com/feed/', topic: null, max: 25 },
  { name: 'NASA', url: 'https://www.nasa.gov/feed/', topic: 'Space', max: 8 },
];
// Keyword rules for topics. First match wins; source topic is the fallback.
const TOPICS = [
  ['Space', /\b(space|nasa|moon|mars|planets|astronauts?|rockets?|galax(y|ies)|stars?|telescopes?|asteroids?|comets?|orbits?|skywatching|hubble)\b/i],
  ['Animals', /\b(animals?|dogs?|cats?|birds?|whales?|sharks?|dinosaurs?|species|zoos?|wildlife|bees?|insects?|fish|elephants?|lions?|koalas?|penguins?|turtles?|frogs?|spiders?|pets?)\b/i],
  ['Sport', /\b(sports?|football|soccer|cricket|tennis|olympics?|world cup|matches|goals?|league|basketball|athletes?|swimming|rugby|afl|netball)\b/i],
  ['Gaming', /\b(gaming|video games?|consoles?|minecraft|roblox|fortnite|nintendo|xbox|playstation|esports)\b/i],
  ['Tech', /\b(tech|technology|robots?|ai|artificial intelligence|computers?|phones?|internet|apps?|coding|smartphones?|gadgets?)\b/i],
  ['Environment', /\b(climate|environment(al)?|plastics?|oceans?|recycling|pollution|weather|floods?|flooding|heatwaves?|forests?|nature|energy|solar|wildfires?|storms?)\b/i],
  ['Music', /\b(music|songs?|singers?|bands?|albums?|concerts?|eurovision|rappers?|pop stars?)\b/i],
  ['Science', /\b(science|scientists?|study|research(ers)?|discover(y|ed|s)?|experiments?|fossils?|brains?|health|cells?|photos? reveal)\b/i],
  ['Australia', /\b(australia|australian|sydney|melbourne|victoria|queensland|perth|adelaide|canberra|tasmania)\b/i],
];
// Anything matching these is left out, to keep the page suitable for younger readers.
const BLOCK = /\b(murder|killed|killing|dead|death|died|shooting|stabb|war\b|bomb|terror|attack|assault|abuse|sexual|drug|suicide|crash victims?)/i;

const decode = s => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#039;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ').trim();
const tag = (item, t) => { const m = new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i').exec(item); return m ? decode(m[1]) : ''; };
const clip = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1) > n * 0.6 ? s.lastIndexOf(' ', n - 1) : n - 1).replace(/[,;:.\s]+$/, '') + '…';

async function getSource(src) {
  const res = await fetch(src.url, { headers: { 'User-Agent': 'ChunkItNews/1.0 (kids reading app; headlines with links)' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${src.name}: HTTP ${res.status}`);
  const xml = await res.text();
  const items = xml.split(/<item[\s>]/i).slice(1).map(x => x.split(/<\/item>/i)[0]);
  const out = [];
  for (const it of items) {
    const title = tag(it, 'title'), link = tag(it, 'link') || tag(it, 'guid'), date = tag(it, 'pubDate'), desc = tag(it, 'description');
    if (!title || !/^https:\/\//.test(link)) continue;
    const text = title + ' ' + desc;
    if (BLOCK.test(text) || /^watch newsround/i.test(title)) continue;
    const topic = (TOPICS.find(([, re]) => re.test(text)) || [src.topic || 'The world'])[0];
    const t = Date.parse(date);
    out.push({ title: clip(title, 140), summary: clip(desc, 160), link, source: src.name, topic, date: isNaN(t) ? null : new Date(t).toISOString() });
    if (out.length >= src.max) break;
  }
  return out;
}

const all = [], errors = [];
for (const s of SOURCES) { try { all.push(...await getSource(s)); } catch (e) { errors.push(String(e.message || e)); } }
const seen = new Set();
const items = all.filter(i => { const k = i.title.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
if (!items.length) { console.error('No news fetched:', errors.join('; ')); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString(), sources: SOURCES.map(s => s.name), items }, null, 1));
console.log(`Wrote ${items.length} items to ${OUT}` + (errors.length ? ` (skipped: ${errors.join('; ')})` : ''));
