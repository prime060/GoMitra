import rawEvm from '@/data/nddb-evm-2021-public.json';

export interface EvmIngredientLabel {
  label: string;
  flag?:
    | 'distinguish_leaf_vs_gel'
    | 'distinct_from_lemon'
    | 'distinct_from_lime'
    | 'distinguish_leaf_fruit_leafstalk'
    | 'distinguish_butter_vs_ghee'
    | 'distinct_from_sweet_basil'
    | 'distinct_from_tulsi'
    | 'hold_identity';
  holdNote?: string;
}

export interface EvmVariant {
  id: string;
  label: string;
  sourceHeading: string;
  pdfPage: number;
  summary: string;
  ingredientLabels: EvmIngredientLabel[];
  hasIngredientsSection: boolean;
  hasPreparationSection: boolean;
  hasApplicationSection: boolean;
  editorialSafetyNotice: string;
}

export interface EvmTopic {
  id: string;
  title: string;
  group: string;
  pdfPageLabel: string;
  pdfPage?: number;
  sourceHeading?: string;
  searchTerms: string[];
  urgentWarning: string | null;
  summary: string;
  ingredientLabels?: EvmIngredientLabel[];
  hasIngredientsSection?: boolean;
  hasPreparationSection?: boolean;
  hasApplicationSection?: boolean;
  editorialSafetyNotice?: string;
  variants?: EvmVariant[];
}

export interface EvmCollection {
  collectionId: string;
  displayTitle: string;
  documentTitle: string;
  technicalInputCredit: string;
  publisher: string;
  edition: string;
  creditPage: number;
  topicCount: number;
  referencePageCount: number;
  statusLabel: string;
  disclosure: string;
  categories: string[];
  topics: EvmTopic[];
}

export const NDDB_EVM_COLLECTION = rawEvm as EvmCollection;

export interface EvmAssetEntry {
  status: 'ai-generated' | 'original' | 'pending';
  path?: string;
  width?: number;
  height?: number;
  alt: string;
  credit: string;
}

/**
 * Honest asset manifest for NDDB Ethnoveterinary Care photography.
 * Populated only for assets actually generated and saved locally.
 */
export const EVM_COVER_ASSET: EvmAssetEntry = {
  status: 'ai-generated',
  path: '/images/care/nddb-evm-2021/cover/cover-banner.jpg',
  width: 1344,
  height: 756,
  alt: 'Calm indigenous Indian Gir cow standing beside a traditional rural brick-and-tile goshala in warm morning sunlight',
  credit: 'Illustrative photograph (AI-generated, Nano Banana)',
};

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,;:!?'"()\[\]{}/\\\-–—_|&+*#@~`^=<>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function topicMatchesFilters(
  topic: EvmTopic,
  query: string,
  group: string
): boolean {
  if (group !== 'all' && topic.group !== group) return false;
  const q = normalizeSearchText(query);
  if (!q) return true;

  const variantTexts = (topic.variants || []).flatMap(v => [
    v.label,
    v.sourceHeading,
    v.summary,
    ...v.ingredientLabels.map(i => i.label),
  ]);

  const haystack = normalizeSearchText(
    [
      topic.title,
      topic.group,
      topic.sourceHeading || '',
      topic.summary,
      topic.urgentWarning || '',
      topic.pdfPageLabel,
      ...topic.searchTerms,
      ...(topic.ingredientLabels || []).map(i => i.label),
      ...variantTexts,
    ].join(' ')
  );

  // Match every token in the query so "bull not standing" hits "Downer" cleanly
  const tokens = q.split(' ').filter(Boolean);
  return tokens.every(tok => haystack.includes(tok));
}

export function getActiveVariant(
  topic: EvmTopic,
  selectedVariantId?: string
): EvmVariant | null {
  if (!topic.variants || topic.variants.length === 0) return null;
  return topic.variants.find(v => v.id === selectedVariantId) || topic.variants[0];
}

export function buildEvmSpeechText(
  topic: EvmTopic,
  variant: EvmVariant | null
): string {
  const parts: string[] = [topic.title];
  if (variant) parts.push(variant.label);
  if (topic.urgentWarning) {
    parts.push(`Important warning: ${topic.urgentWarning}`);
  }
  parts.push(variant ? variant.summary : topic.summary);
  const safety = variant ? variant.editorialSafetyNotice : topic.editorialSafetyNotice;
  if (safety) parts.push(`Safety notice: ${safety}`);
  parts.push(
    `Source: ${NDDB_EVM_COLLECTION.documentTitle}, ${NDDB_EVM_COLLECTION.publisher}, ${NDDB_EVM_COLLECTION.edition}, PDF page ${
      variant ? variant.pdfPage : topic.pdfPage || topic.pdfPageLabel
    }. Detailed dosing and preparation steps await qualified veterinary review.`
  );
  return parts.join('. ');
}

export function getFlagHelperLabel(flag?: EvmIngredientLabel['flag']): string | null {
  switch (flag) {
    case 'hold_identity':
      return 'Identity needs confirmation';
    case 'distinct_from_lemon':
      return 'Calcium hydroxide — distinct from lemon';
    case 'distinct_from_lime':
      return 'Lemon — distinct from slaked lime';
    case 'distinguish_leaf_vs_gel':
      return 'Keep whole leaf distinct from gel';
    case 'distinguish_leaf_fruit_leafstalk':
      return 'Distinct neem part';
    case 'distinguish_butter_vs_ghee':
      return 'Keep butter distinct from ghee';
    case 'distinct_from_tulsi':
      return 'Distinct from tulsi';
    case 'distinct_from_sweet_basil':
      return 'Distinct from sweet basil';
    default:
      return null;
  }
}
