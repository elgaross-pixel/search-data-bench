import './qa-keyword-approval.mjs';
import { readFile, writeFile } from 'node:fs/promises';
const file = new URL('../src/data/editorial-release.json', import.meta.url);
const entries = JSON.parse(await readFile(file, 'utf8'));
const [mode, override] = process.argv.slice(2);
if ((mode && mode !== '--simulate') || (mode === '--simulate' && !override)) throw Error('Use no arguments to release, or --simulate <ISO datetime> in an isolated worktree.');
const now = new Date(override ?? Date.now());
if (Number.isNaN(+now)) throw Error('Invalid time');
const localDay = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
const releasedToday = entries.filter(e => e.publishedAt && localDay(e.publishedAt) === localDay(now)).length;
const due = entries.filter(e => !e.publishedAt && Date.parse(e.publishAt) <= +now)
  .sort((a,b) => Date.parse(a.publishAt) - Date.parse(b.publishAt));
const pair = due.slice(0, Math.max(0, 2 - releasedToday));
if (pair.length) {
  pair.forEach(e => { e.publishedAt = now.toISOString(); });
  await writeFile(file, JSON.stringify(entries, null, 2) + '\n');
}
console.log(JSON.stringify({ released: pair.map(e => e.slug), at: now.toISOString() }));
