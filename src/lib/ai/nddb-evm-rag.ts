import rawBrochure from '@/data/nddb-evm-2021-brochure.json';
import type { SupportedLanguage } from '../types';
import type { CitationItem } from './context';

export interface NddbBrochureVariant {
  label: string;
  ingredientsFor: string;
  ingredients: string[];
  preparation?: string;
  application?: string;
}

export interface NddbBrochureEntry {
  id: string;
  title: string;
  pages: string;
  keywords: string[];
  urgentWarning: string;
  caution: string;
  variants: NddbBrochureVariant[];
}

const DATA = rawBrochure as {
  source: string;
  advisoryNote: string;
  entries: NddbBrochureEntry[];
};

export function findNddbBrochureEntry(query: string): NddbBrochureEntry | null {
  const q = (query || '').toLowerCase().trim();
  if (!q || q.length < 3) return null;

  // Prefer exact mastitis / specific keyword match
  let best: { entry: NddbBrochureEntry; score: number } | null = null;
  for (const entry of DATA.entries) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw.toLowerCase())) {
        score += kw.split(/\s+/).length * 10 + 5;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }
  return best ? best.entry : null;
}

export function getNddbBrochureById(id: string): NddbBrochureEntry | null {
  return DATA.entries.find(e => e.id === id) || null;
}

export function formatNddbBrochureReply(
  entry: NddbBrochureEntry,
  lang: SupportedLanguage
): string {
  const blocks: string[] = [
    `⚠️ **${entry.title}** (${entry.pages})`,
    `**Veterinary safety first:** ${entry.urgentWarning}`,
  ];

  for (const v of entry.variants) {
    const lines = [
      `**${v.label}** — *${v.ingredientsFor}*`,
      ...v.ingredients.map(i => `• ${i}`),
    ];
    if (v.preparation) {
      lines.push(`**Preparation:** ${v.preparation}`);
    }
    if (v.application) {
      lines.push(`**Application:** ${v.application}`);
    }
    blocks.push(lines.join('\n'));
  }

  blocks.push(`**Caution:** ${entry.caution}`);
  blocks.push(`*${DATA.advisoryNote}*`);

  if (lang === 'te') {
    blocks.push('*గమనిక: NDDB జూలై 2021 సూచనలు ఆంగ్ల మూలంలో ఉన్నాయి — ఉపయోగించే ముందు పశువైద్యుడిని సంప్రదించండి.*');
  } else if (lang === 'hi') {
    blocks.push('*नोट: NDDB जुलाई 2021 के संदर्भ अंग्रेज़ी मूल में हैं — उपयोग से पहले पशु चिकित्सक से परामर्श लें।*');
  }

  return blocks.join('\n\n');
}

export function buildNddbBrochureCitation(entry: NddbBrochureEntry): CitationItem {
  return {
    bookId: 'nddb-evm-2021-en',
    bookName: 'NDDB Ethnoveterinary Care (July 2021)',
    publisher: 'National Dairy Development Board, Anand',
    chapter: entry.title,
    locator: entry.pages,
    sectionTitle: entry.title,
    sectionCode: entry.pages,
    page: 0,
    reviewOnly: false,
  };
}
