import rawData from '@/data/gau-vigyana.json';

export type GauVigyanaTabId = 'breeds' | 'nutrition' | 'products' | 'medicine';

export interface BreedSource {
  label: string;
  url: string;
}

export interface BreedEntry {
  slug: string;
  name: string;
  origin: string;
  howTheyHelp: string;
  howToIdentify: string;
  searchTerms: string[];
  registerRow: number;
  sources: BreedSource[];
  asset: string;
  imageBrief: string;
}

export interface ProductSource {
  label: string;
  url: string;
  evidence: string;
}

export interface ProductEntry {
  slug: string;
  name: string;
  category: string;
  summary: string;
  detail: string;
  sources: ProductSource[];
  asset: string;
  imageBrief: string;
  searchTerms: string[];
  badge?: string;
}

export interface BreedRegisterInfo {
  label: string;
  url: string;
  note: string;
}

export interface GauVigyanaData {
  section: string;
  primaryPath: string;
  tabs: string[];
  breedRegister: BreedRegisterInfo;
  breeds: BreedEntry[];
  products: ProductEntry[];
  medicine: never[];
}

export const GAU_VIGYANA_DATA = rawData as GauVigyanaData;

export interface AssetRecord {
  status: 'ai-generated' | 'licensed' | 'original' | 'pending';
  path?: string;
  width?: number;
  height?: number;
  provenance: string;
  alt: string;
}

/**
 * Single honest asset manifest recording which breed & product photographs
 * actually exist on disk (no fake fallbacks, no broken URLs).
 * All generated assets below were produced via Nano Banana at 1344x756 (16:9).
 * The remaining 11 breeds await quota reset (HTTP 429 RESOURCE_EXHAUSTED)
 * and honestly display "Photo pending" until generated.
 */
export const BREED_ASSET_MANIFEST: Record<string, AssetRecord> = {
  gir: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/gir.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'Red-and-white speckled Gir cow at left and deeper red Gir bull at right in a dry Saurashtra grove, showing folded pendulous ears and curved horns.',
  },
  ongole: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/ongole.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'White Ongole cow at left and muscular white Ongole bull with grey neck shading at right in coastal Andhra Pradesh farmland.',
  },
  kangayam: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/kangayam.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'Grey-white Kangayam cow at left and darker-shouldered grey Kangayam bull at right with dark eye rings and rising crescent horns in a dry Kongu pasture.',
  },
  punganur: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/punganur.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'Compact mature cream Punganur cow at left and light brown Punganur bull at right beside a stone trough for scale.',
  },
  deoni: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/deoni.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'White Deoni cow with black facial markings at left and black-and-white spotted Deoni bull at right in the Deccan.',
  },
  kankrej: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/kankrej.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'Silver Kankrej cow at left and steel-grey Kankrej bull at right with hanging ears and sweeping lyre-shaped horns near the Rann of Kutch.',
  },
  hallikar: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/hallikar.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Not proof of an individual animal’s identity.',
    alt: 'Pale grey Hallikar cow at left and darker-shouldered Hallikar bull at right with tall close-set inward-curving horns along a Mandya field edge.',
  },
  rathi: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/rathi.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Rathi cow at left and slightly darker bull at right with irregular brown-and-white patches on sandy Thar desert scrubland.',
  },
  vechur: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/vechur.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Very small mature Vechur fawn cow at left and darker bull at right with fine horns beside a tiled-roof Kerala homestead courtyard.',
  },
  hariana: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/hariana.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'White and pale grey Hariana zebu cattle pair with long narrow faces, prominent poll ridges, and small curved horns in Haryana fields.',
  },
  'malnad-gidda': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/malnad-gidda.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Two short compact black Malnad Gidda dwarf cattle with subtle fawn shading and small horns beside a mossy stone wall on a damp green hillside.',
  },
  nagori: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/nagori.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Tall white Nagori zebu cattle pair with level backs, pendulous ears, and inward-tipped horns on a quiet rural earthen track in Nagaur.',
  },
  amritmahal: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/amritmahal.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Grey Amritmahal zebu cattle pair with tapering faces, dark neck shading, and long close-set upward-sweeping black-tipped horns in Karnataka grassland.',
  },
  'red-kandhari': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/red-kandhari.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Uniformly rich red Red Kandhari zebu cow at left and deeper red bull at right with medium curved horns on warm Marathwada farmland.',
  },
  bargur: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/bargur.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Brown Bargur zebu cattle pair with irregular white markings and pale upward-curved horns in a sloping woodland clearing in the Bargur Hills.',
  },
  umblachery: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/umblachery.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Grey Umblachery zebu cow and darker grey bull with white forehead stars and white lower-leg stockings beside a Tamil Nadu delta rice field.',
  },
  bachaur: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/bachaur.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'Compact grey-white Bachaur zebu cattle pair with straight backs, broad foreheads, and stout curved horns on a grassy Bihar field margin.',
  },
  binjharpuri: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/breeds/binjharpuri.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana editorial farm photograph, 2027-01-01. Not proof of an individual animal’s identity.',
    alt: 'White Binjharpuri zebu cow at left and white bull with dark neck and hump shading at right beside coastal Odisha rice fields.',
  },
};

export const PRODUCT_ASSET_MANIFEST: Record<string, AssetRecord> = {
  'dhoop-sticks': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/dhoop-sticks.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial product photograph, 2026-12-31. Unbranded illustrative photo.',
    alt: 'Jute-tied bundle of unlit, thick, coreless brown dhoop sticks beside a small brass holder and an orange marigold on stone.',
  },
  'dish-wash': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/dish-wash.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial product photograph, 2026-12-31. Unbranded illustrative photo.',
    alt: 'Unbranded amber pump bottle beside a stainless steel thali, coconut coir scrubber, dried soapnuts, and half a lemon.',
  },
  'cloth-wash': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/cloth-wash.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial product photograph, 2026-12-31. Unbranded illustrative photo; no cattle or dairy ingredients depicted.',
    alt: 'Translucent unbranded laundry bottle with handle beside folded cotton fabric, dried reetha shells, and citrus peel.',
  },
  jeevamrutha: {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/jeevamrutha.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial farm photograph, 2026-12-31. Illustrative farm input photo.',
    alt: 'Wide farm mixing drum containing dark earthy Jeevamrutha liquid with a wooden stirring pole beside vegetable crops.',
  },
  'cow-dung-bricks': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/cow-dung-bricks.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial photograph, 2026-12-31. Experimental material illustration only.',
    alt: 'Stack of matte tan rectangular composite bricks showing fine plant fibres along their edges, drying on a wooden workbench.',
  },
  'cow-dung-logs': {
    status: 'ai-generated',
    path: '/images/gau-vigyana/products/cow-dung-logs.jpg',
    width: 1344,
    height: 756,
    provenance: 'AI-generated via Nano Banana (gemini-nano-banana-3) editorial photograph, 2026-12-31. Illustrative fuel log photo.',
    alt: 'Long cylindrical compressed brown cow dung fuel logs with fibrous cut ends drying on a bamboo rack in an open gaushala courtyard.',
  },
};

const REGION_MATCHERS: { label: string; keywords: string[] }[] = [
  { label: 'Andhra Pradesh', keywords: ['andhra pradesh', 'ongole', 'prakasam', 'nellore', 'chittoor', 'punganur', 'palamaner'] },
  { label: 'Bihar', keywords: ['bihar', 'sitamarhi', 'madhubani', 'darbhanga'] },
  { label: 'Gujarat', keywords: ['gujarat', 'saurashtra', 'gir forest', 'junagadh', 'kankrej', 'kutch', 'banaskantha'] },
  { label: 'Haryana', keywords: ['haryana', 'hisar', 'rohtak', 'hansi', 'jind'] },
  { label: 'Karnataka', keywords: ['karnataka', 'mysuru', 'mysore', 'mandya', 'malnad', 'malenadu', 'kodagu', 'shivamogga', 'chitradurga', 'hassan'] },
  { label: 'Kerala', keywords: ['kerala', 'kottayam', 'vechur', 'vaikom', 'vembanad'] },
  { label: 'Maharashtra', keywords: ['maharashtra', 'latur', 'deoni', 'marathwada', 'nanded', 'kandhar', 'deccan'] },
  { label: 'Odisha', keywords: ['odisha', 'orissa', 'jajpur', 'kendrapara', 'bhadrak', 'binjharpur'] },
  { label: 'Rajasthan', keywords: ['rajasthan', 'bikaner', 'thar', 'nagaur', 'nagori', 'jodhpur', 'ganganagar', 'jaisalmer', 'loonkaransar'] },
  { label: 'Tamil Nadu', keywords: ['tamil nadu', 'kangayam', 'tiruppur', 'kongu', 'erode', 'bargur', 'bhavani', 'cauvery', 'kaveri', 'tanjore', 'nagapattinam', 'thiruvarur'] },
];

export const BREED_REGIONS: string[] = [
  'All regions',
  ...REGION_MATCHERS.map(r => r.label),
];

export function breedMatchesRegion(breed: BreedEntry, region: string): boolean {
  if (!region || region === 'All regions') return true;
  const matcher = REGION_MATCHERS.find(r => r.label === region);
  if (!matcher) return true;
  const haystack = `${breed.name} ${breed.origin} ${breed.searchTerms.join(' ')}`.toLowerCase();
  return matcher.keywords.some(kw => haystack.includes(kw));
}

export function breedMatchesQuery(breed: BreedEntry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    breed.name,
    breed.slug,
    breed.origin,
    breed.howTheyHelp,
    breed.howToIdentify,
    ...breed.searchTerms,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function filterBreeds(
  breeds: BreedEntry[],
  query: string,
  region: string
): BreedEntry[] {
  return breeds.filter(b => breedMatchesRegion(b, region) && breedMatchesQuery(b, query));
}

export function filterProducts(products: ProductEntry[], query: string): ProductEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter(p =>
    [p.name, p.category, p.summary, p.detail, ...p.searchTerms]
      .join(' ')
      .toLowerCase()
      .includes(q)
  );
}

export function resolveGauVigyanaTab(params: URLSearchParams): GauVigyanaTabId {
  const rawTab = (params.get('tab') || '').toLowerCase().trim();
  if (rawTab === 'medicine') return 'medicine';
  if (rawTab === 'products' || rawTab === 'gau-products') return 'products';
  if (rawTab === 'nutrition' || rawTab === 'feeding' || rawTab === 'calculator') {
    return 'nutrition';
  }
  if (rawTab === 'breeds' || rawTab === 'indian-breeds') return 'breeds';

  // Legacy deep links to animal-specific ration / ingredient calculator open Nutrition tab
  const nutritionSignals = ['cowId', 'cow', 'animal', 'animalId', 'ingredient', 'weight', 'milk', 'ration'];
  if (nutritionSignals.some(key => params.has(key))) return 'nutrition';

  return 'breeds';
}
