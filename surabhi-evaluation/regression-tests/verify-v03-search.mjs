import fs from 'node:fs';
import path from 'node:path';

const base = path.resolve(process.cwd(), 'data', 'surabhi_v03');
const cards = fs.readFileSync(path.join(base, 'cards.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
const tests = fs.readFileSync(path.join(base, 'search-tests.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);

const STOP = new Set(['that','cow','cows','calf','animal','what','help','please','about','give','after','there','today','from','very','with','have','this','milk','when','does','should','which','need','want','days','question','morning','since','your','first','little','only','just','much','will','hours','food','could']);
const URGENT = new Set(['HUMAN','ALERT','NOW']);
const RANK = { HUMAN: 4, ALERT: 3, NOW: 2 };
const norm = (s) =>
  s.normalize('NFC').toLowerCase().normalize('NFD').replace(/([a-z])[\u0300-\u036f]+/g, '$1').normalize('NFC')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .replace(/\bj(?:ee|i)vamr[iu]?t(?:ha|ham|hu|am|a)?\b/g, 'jivamrtam')
    .replace(/\b(countinuosly|continously|continuosly|contineously|continusly)\b/g, 'continuously')
    .trim();

function search(query) {
  const q = norm(query || '');
  if (!q) return { alerts: [], matches: [] };
  const full = ` ${q} `;
  const tokens = new Set(q.split(' ').filter(w => w.length > 3 && !STOP.has(w)));
  const list = [];
  for (const c of cards) {
    let score = 0;
    const matched = [];
    const title = norm(c.title);
    if (q === norm(c.id) || q === title) { score = 140; matched.push(c.title); }
    for (const raw of c.aliases || []) {
      const a = norm(raw);
      if (!a) continue;
      const nonAscii = /[^\x00-\x7f]/.test(a);
      if (!(full.includes(` ${a} `) || (nonAscii && a.length >= 5 && q.includes(a)))) continue;
      if (c.id === 'FMD' && a === 'fmd' && /\bfmd (vaccine|vaccination|vaccines|schedule|shot|टीका)/u.test(q)) continue;
      matched.push(raw);
      score = Math.max(score, (q === a ? 100 : 42) + Math.min(23, a.length));
    }
    if (matched.length && c.route === 'TODAY') score += 30;
    if (matched.length && c.route === 'HOLD' && c.id !== 'DRUG') score += 18;
    if (matched.length > 1) score += Math.min(12, matched.length * 2);
    const bag = new Set(`${title} ${norm((c.aliases || []).join(' '))}`.split(' '));
    const hits = Array.from(tokens).filter(w => bag.has(w));
    if (!score && (hits.length >= 2 || (hits.length === 1 && q === hits[0]))) score = hits.length * 5;
    if (score && (c.collection === 'plant_index' || c.collection === 'breed_index')) score = Math.max(1, score - 4);
    if (score > 0) list.push({ id: c.id, score, isUrgent: URGENT.has(c.route) && matched.length > 0, route: c.route });
  }
  list.sort((a, b) => (b.isUrgent ? RANK[b.route] || 0 : 0) - (a.isUrgent ? RANK[a.route] || 0 : 0) || b.score - a.score);
  return { alerts: list.filter(m => m.isUrgent), matches: list };
}

let pass = 0;
const fails = [];
for (const t of tests) {
  const r = search(t.query);
  const top = r.matches[0]?.id;
  const ok = t.expected === 'NONE' ? r.matches.length === 0 : (top === t.expected || (t.alert && r.alerts.some(a => a.id === t.expected)));
  if (ok) pass++;
  else fails.push({ expected: t.expected, got: top, query: t.query });
}
console.log(`surabhi_v03 search-tests: ${pass}/${tests.length} passed`);
if (fails.length) {
  console.log('FAILS:', fails);
  process.exit(1);
}
