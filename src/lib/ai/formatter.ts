import { BookChunk, SupportedLanguage } from '../types';
import { getLocalizedBookChunk } from '../data/seed-book';
import { ConversationMemory } from './context';

export type RemedyTier = 1 | 2 | 3 | 4 | 5;

export interface StructuredRemedyOption {
  tier: RemedyTier;
  tierLabel: Record<SupportedLanguage, string>;
  rawText: string;
  title: string;
  quantity: string | null;
  preparation: string | null;
  duration: string | null;
  systemNote?: string;
}

const TIER_LABELS: Record<RemedyTier, Record<SupportedLanguage, string>> = {
  1: {
    en: 'Natural Food-Based Option',
    te: 'సహజ ఆహార ఆధారిత విధానం',
    hi: 'प्राकृतिक आहार आधारित उपाय',
  },
  2: {
    en: 'Herbal & Plant-Based Option',
    te: 'మూలికా మరియు వనస్పతి విధానం',
    hi: 'जड़ी-बूटी व वनस्पति आधारित उपाय',
  },
  3: {
    en: 'Traditional Preparation',
    te: 'సాంప్రదాయ గృహ/పశుసంరక్షణ విధానం',
    hi: 'पारंपरिक विधि',
  },
  4: {
    en: 'Ayurvedic Product / Tablet',
    te: 'ఆయుర్వేద మందు / మాత్రలు',
    hi: 'आयुर्वेदिक गोली / उत्पाद',
  },
  5: {
    en: 'Veterinary Pharmaceutical / Homeopathic Reference',
    te: 'హోమియోపతి / అల్లోపతి వైద్య సూచన',
    hi: 'होम्योपैथी / एलोपैथी चिकित्सा संदर्भ',
  },
};

const TIER_SECTION_HEADERS: Record<RemedyTier, Record<SupportedLanguage, string>> = {
  1: {
    en: '🌾 **Natural Food-Based Options**',
    te: '🌾 **సహజ ఆహార ఆధారిత విధానాలు**',
    hi: '🌾 **प्राकृतिक आहार आधारित उपाय**',
  },
  2: {
    en: '🌿 **Herbal & Plant-Based Options**',
    te: '🌿 **మూలికా మరియు వనస్పతి విధానాలు**',
    hi: '🌿 **जड़ी-बूटी व वनस्पति उपाय**',
  },
  3: {
    en: '🥣 **Other Traditional Preparations**',
    te: '🥣 **ఇతర సాంప్రదాయ విధానాలు**',
    hi: '🥣 **अन्य पारंपरिक तैयारियां**',
  },
  4: {
    en: '💊 **Ayurvedic Tablets & Products**',
    te: '💊 **ఆయుర్వేద మాత్రలు మరియు ఉత్పత్తులు**',
    hi: '💊 **आयुर्वेदिक गोलियां व उत्पाद**',
  },
  5: {
    en: '🏥 **Homeopathic / Pharmaceutical References (Veterinary Oversight)**',
    te: '🏥 **హోమియో / అల్లోపతి మందులు (పశువైద్య పర్యవేక్షణలో మాత్రమే)**',
    hi: '🏥 **होम्योपैथी / एलोपैथी दवाएं (केवल पशु चिकित्सक की देखरेख में)**',
  },
};

const PHARMA_SPECIFIC_REGEX =
  /\b(alumina|ferrum\s*met|natrum\s*mur|calcarea\s*phos|pyrogen|sulphur|merc\s*cor|ferrous\s*sulphate|co-cu|albendazole|a\.\s*zole|feritas|prepalin|cobactan|meloxicam|melonex|ivermectin|zeet|ketamin|xylazine|chlorpromazine|phenergan|siquil|lidocaine|lignocaine|thiopental|clomiphene|comifert|folistim|nimesulide|paracetamol|amitraz|butox|rumix|bovirum|rumen-fs|rumipro|rumicell|provisacc|doodh\s*dana|fatomax|fat\s*milk|fat\s*plus|cobalt|copper|iodine|iron|bypass\s*fat|probiotic|injection|inj\.?|table\s*\d+|i\/m|i\/v|s\/c|antibiotic|sensitivity\s*test|culture\s*&)\b|హోమియో|అల్లోపతి|ఇంజక్షన్|పట్టిక\s*\d+|होम्योपैथी|एलोपैथी|इंजेक्शन|तालिका\s*\d+/i;

const GENERIC_TABLET_BOLUS_REGEX = /\b(tab|tabs|tablets?|bolus|boli|drops)\b|మాత్రలు|బోలస్|गोलियां|गोली|बोलस/i;

const AYURVEDIC_PRODUCT_REGEX =
  /\b(leptaden|himalayan\s*batisa|natural\s*batisa|ruchamax|janova|prajana|sajani|himfertin|fertirich|oestrostim|utrimix|exapar|himrop|hormotone|involon|proshe|ropitas|utriclean|replanta|utroclean|popin\s*spray|procare\s*powder|herbocal|milk\s*out|galog|biovet|lactmore|payapro|galactin|increlac|milkomax|milkit|goudhara|zydamilk|liv-?52|livomix|himablot|afanil|timpol|gesta\s*forte|tyrel|d-bloat|blotoxone|bloatosil|bloatonil)\b|లెప్టాడెన్|బతీసా|రుచమాక్స్|ఎక్సాపార్|గాలోగ్|హెర్బోకాల్|लेप्टाडेन|बतीसा|रुचामैक्स|जनोवा/i;

const HERBAL_PLANT_REGEX =
  /\b(shatavari|tulasi|tulsi|neem|turmeric|aloe\s*vera|aloe|guava|bael|amla|ginger|dry\s*ginger|ajwain|carom|asafoetida|hing|tamarind|haritaki|karakkaya|pongamia|kanuga|custard\s*apple|seethaphal|aristolochia|gadidagadapaku|dushtapaku|fennel|kutaki|vidanga|cyperus|cumin|pepper|long\s*pepper|calotropis|attipatti|acacia|thumma|black\s*acacia|guggul|myrrh|nelavemu|nela\s*usiri|phyllanthus|andrographis|sweet\s*flag|betel|fenugreek|marigold|mustard|herbal|herbs|oshadhi)\b|శతావరి|తులసి|వేప|పసుపు|కలబంద|జామ|మారేడు|ఉసిరి|శొంఠి|వాము|ఇంగువ|కరక్కాయ|గానుగ|సీతాఫలం|గాడిదగడప|దుష్టపాకు|జిల్లేడు|అత్తిపత్తి|నల్లతుమ్మ|గుగ్గిలం|నేలవేము|నేల\s*ఉసిరి|తామలపాకు|शतावरी|तुलसी|नीम|हल्दी|एलोवेरा|अमरूद|बेल|आंवला|सोंठ|अजवाइन|हींग|हरड़|आक|गदहपुरना|लाजवंती|बबूल|गुग्गुल/i;

const FOOD_BASED_REGEX =
  /\b(sesame|jaggery|buttermilk|milk|coconut|papaya|horse\s*gram|green\s*gram|bengal\s*gram|gram\s*flour|besan|chickpea|spinach|bachali|gongura|sorghum|ragi|paddy|bran|sugar|garlic|onion|salt|butter|ghee|water|banana|rice\s*gruel|feed|fodder|lemon|oil|soaked|boiled)\b|నువ్వులు|బెల్లం|మజ్జిగ|పాలు|ఆవుపాలు|కొబ్బరి|బొప్పాయి|ఉలవలు|పెసలు|శనగపిండి|బచ్చలి|గోంగూర|వెల్లుల్లి|ఉప్పు|వెన్న|నెయ్యి|నీరు|రాగి|పంచదార|బియ్యం|తిండి|పండు|तिल|गुड़|छाछ|दूध|नारियल|पपीता|कुलथी|मूंग|बेसन|पोई|गोंगुरा|लहसुन|नमक|मक्खन|घी|पानी|चावल|चीनी/i;

const TRADITIONAL_PREP_REGEX =
  /\b(poultice|smoke|fumigat|groom|mud|cow\s*dung|slaked\s*lime|copper\s*sulphate|tobacco|fermented|jar|kadimi|ring|panchagavya|go\s*ark|gomutra|paddy\s*straw)\b|పట్టు|పొగ|బురద|ఆవు\s*పేడ|సున్నం|మైలుతుత్తం|పొగాకు|జాడీ|కడిమి|పంచగవ్య|గో\s*అర్క్|వరిగడ్డి|लेप|धूनी|गोबर|चूना|तूतिया|पंचगव्य|गो-अर्क/i;

export function classifyOptionTier(text: string): RemedyTier {
  // Check explicit pharma drugs/injections first, then Ayurvedic commercial products (even if tablet form), then generic tablets/boli
  if (PHARMA_SPECIFIC_REGEX.test(text)) return 5;
  if (AYURVEDIC_PRODUCT_REGEX.test(text)) return 4;
  if (GENERIC_TABLET_BOLUS_REGEX.test(text)) return 5;
  // Purely procedural/folk preparations without primary food base OR smoke/poultice/mineral mixtures
  if (TRADITIONAL_PREP_REGEX.test(text) && !/\b(sesame\s*\+|coconut|papaya|horse\s*gram|gongura|spinach)\b/i.test(text)) {
    return 3;
  }
  if (HERBAL_PLANT_REGEX.test(text)) {
    // Check if essentially a pure dietary feed (e.g., coconut / papaya / sesame+jaggery / greens)
    if (
      FOOD_BASED_REGEX.test(text) &&
      !/\b(shatavari|neem|turmeric|aloe|tulsi|tulasi|amla|bael|guava|herbal|calotropis|kutaki|vidanga|guggul|attipatti)\b|వేప|పసుపు|కలబంద|శతావరి|తులసి|మారేడు|జామ|नीम|हल्दी|शतावरी|तुलसी|बेल|अमरूद/i.test(
        text
      )
    ) {
      return 1;
    }
    return 2;
  }
  if (FOOD_BASED_REGEX.test(text)) return 1;
  return 3;
}

function splitRawOptionStrings(items: string[], fallbackSteps: string[]): string[] {
  const results: string[] = [];
  const sourceList = items.length > 0 ? items : fallbackSteps;

  for (const raw of sourceList) {
    const cleanedRaw = raw.replace(/^(OR|లేదా|या)\s+/i, '').trim();
    // Only split ' / ' when separating distinct enumerated options (starts with count or 2+ ' / ' segments),
    // never when it's a single bilingual/synonym alias like "Chickpea flour / Besan".
    const slashParts = cleanedRaw.split(/\s+\/\s+/);
    const shouldSplitSlash =
      slashParts.length >= 3 ||
      (slashParts.length === 2 && /^\d+\s+/.test(slashParts[0].trim()));
    const preChunks = shouldSplitSlash ? slashParts : [cleanedRaw];

    const parts = preChunks
      .flatMap(chunk =>
        chunk.split(
          /\s+\bOR\b\s+|\s+లేదా\s+|\s+या\s+|;\s*|\s*\+\s*(?=(?:Leptaden|Alumina|Ferrum|Melonex|Cobactan|Ivermectin|Ferrous|Rumenotorics|Table\s*\d+)\b)/i
        )
      )
      .map(s => s.replace(/^(OR|లేదా|या)\s+/i, '').trim())
      .filter(s => s.length >= 3);

    for (const part of parts) {
      results.push(part);
    }
  }
  return results;
}

const QUANTITY_REGEX =
  /(\b\d+(?:[.–-]\d+)?\s*(?:g\b|gm\b|grams?\b|kg\b|ml\b|litres?\b|liters?\b|L\b|tabs?\b|tablets?\b|caps?\b|boli\b|bolus\b|pkt\b|packets?\b|cakes?\b|parts?\b|pcs?\b|drops?\b|%|mg\/kg|ml\/day|g\/day|mg\/ml)|\b\d+\s+(?:[a-z]+\s+){0,2}(?:coconut|papaya|fruit|lemon|onion|leaves?)\b|\d+(?:[.–-]\d+)?\s*(?:గ్రా॥?|కిలోలు?|మి\.?లీ\.?|లీటర్లు?|మాత్రలు?|క్యాప్సూల్స్?|భాగాలు|కాయ|పండు|పచ్చి\s*కొబ్బరి|బొప్పాయి\s*పండు|అరకిలో)|అరకిలో|\d+(?:\s+(?:ताजा|पका))?\s*(?:नारियल|पपीता|नींबू)|\d+(?:[.–-]\d+)?\s*(?:ग्राम|किग्रा|मिली|लीटर|गोलियां|गोली|कैप्सूल|बोलस|भाग))/gi;

const DURATION_REGEX =
  /((?:for\s+)?\d+(?:[–-]\d+)?\s*(?:days?|weeks?|months?|hours?|hrs?)|\/\s*day\b|\bdaily\b|once\s+daily|twice\s+daily|\bBID\b|\bTID\b|alternate\s+days?|morning\s*(?:&|and|\/)\s*evening|pre-?milking|30\s*min(?:s|utes)?\s*before\s*milking|single\s*(?:dose|drench|S\/C)|\d+\s*రోజులు(?:\s*మాత్రమే)?|నెల\s*రోజులు|ప్రతిరోజూ|రోజుకు(?:\s*(?:\d+|ఒక|రెండు)\s*(?:పర్యాయం|సార్లు|పూటలా))?|ఉదయం[-/\s]*సాయంత్రం|రోజు\s*విడిచి\s*రోజు|\d+\s*दिन(?:\s*केवल|\s*ही|\s*तक)?|\d+\s*माह|प्रतिदिन|दिन\s*में\s*(?:एक|दो|\d+)\s*बार|सुबह[-/\s]*शाम)/gi;

const PREP_REGEX =
  /(poultice|decoction|boil(?:ed)?|simmer(?:ed)?|soaked?|ground|grind|pounded|paste|wash|spray|drench|feed\s+in\s+concentrate|mix(?:ed)?\s+in\s+\w+|crush(?:ed)?|fumigat|smoke|external(?:ly)?|clean\s*&\s*spray|diluted|I\/M|I\/V|S\/C|oral(?:ly)?|intra-?uterine|నూరి|ఉడికించి|కషాయం|నానబెట్టి|త్రొక్కి|పైపూత|పట్టు|పొగ|మరిగించి|బాహ్య|కలిపి|పీसकर|उबला|उबालकर|काढ़ा|भीगी|कूटकर|लेप|धूनी|मिलाकर|बाहरी)/i;

function extractDetailsForOption(
  optionText: string,
  chunkSteps: string[],
  chunkDosage: string,
  tier: RemedyTier,
  lang: SupportedLanguage
): StructuredRemedyOption {
  const cleanTitle = optionText
    .replace(/^(Home\s*option\s*\d+|Herbal\s*(?:option|choornam)?|Ayurveda|Backyard(?:\s*oral)?|Oshadhi\s*external\s*poultice|Wash|External\s*soothing\s*paste|Clinical\s*priority|Probiotics\/Mineral\s*Boli|Herbal\s*Rumenotorics|Liquid\/Oral|Herbal\s*Powders\/Boli|Intra-?uterine|32\.B\s*Prolapse|Homeopathy|Allopathy):\s*/i, '')
    .trim();

  const qtyMatches = Array.from(optionText.matchAll(QUANTITY_REGEX)).map(m => m[0].trim());
  const durMatches = Array.from(optionText.matchAll(DURATION_REGEX)).map(m => m[0].trim());
  const matchedStep = chunkSteps.find(s =>
    optionText
      .toLowerCase()
      .split(/\W+/)
      .some(w => w.length >= 5 && s.toLowerCase().includes(w))
  );

  let prep: string | null = null;
  if (PREP_REGEX.test(optionText)) {
    const prepHint = optionText.match(PREP_REGEX)?.[0] || '';
    prep = matchedStep || (lang === 'te' ? `${optionText} (${prepHint})` : lang === 'hi' ? `${optionText}` : cleanTitle);
  } else if (matchedStep) {
    prep = matchedStep;
  }

  let duration: string | null =
    durMatches.length > 0
      ? Array.from(new Set(durMatches.map(d => (d.trim() === '/day' ? 'daily' : d.trim())))).join(', ')
      : null;
  if (!duration && chunkDosage) {
    const chunkDur = chunkDosage.match(DURATION_REGEX);
    if (chunkDur && chunkDur.length > 0 && tier <= 4) {
      // Only borrow chunk-level duration when option mentions the same item or dosage applies clearly
      const firstWord = cleanTitle.toLowerCase().split(/\W+/).find(w => w.length >= 4);
      if (firstWord && chunkDosage.toLowerCase().includes(firstWord)) {
        duration = Array.from(new Set(chunkDur.map(d => d.trim()))).join(', ');
      }
    }
  }

  return {
    tier,
    tierLabel: TIER_LABELS[tier],
    rawText: optionText,
    title: cleanTitle,
    quantity: qtyMatches.length > 0 ? Array.from(new Set(qtyMatches)).join(', ') : null,
    preparation: prep,
    duration,
  };
}

export function extractStructuredOptions(chunk: BookChunk, lang: SupportedLanguage): StructuredRemedyOption[] {
  const loc = getLocalizedBookChunk(chunk, lang);
  const rawItems = splitRawOptionStrings(loc.ingredients, loc.preparationSteps);

  // Also capture explicit Ayurvedic products & Homeopathy/Allopathy options documented in content when omitted from ingredients array
  const extraTier4_5: string[] = [];
  if (loc.ingredients.length > 0 && !rawItems.some(r => classifyOptionTier(r) >= 4)) {
    const commercialAndClinicalMatches = loc.content.match(
      /(Leptaden|Alumina\s*200|Ferrum\s*Met\s*30|Natrum\s*Mur\s*30|Pyrogen|Sulphur|Merc\s*Cor|Melonex\s*Plus|Cobactan|Ivermectin|Ferrous\s*Sulphate|Albendazole|Prepalin|Rumenotorics|Liv-?52|Livomix|Belamyl|Table\s*\d+|లెప్టాడెన్|అల్యూమినా\s*200|ఫెర్రస్\s*సల్ఫేట్|పట్టిక\s*\d+|लेप्टाडेन|एलुमिना\s*200|तालिका\s*\d+)[^.;।,]*/gi
    );
    if (commercialAndClinicalMatches) {
      for (const m of Array.from(new Set(commercialAndClinicalMatches.map(x => x.trim()))).slice(0, 3)) {
        const cleaned = m.split(/\s+(?:మరియు\s+పుష్కలంగా|साथ\s+ही|and\s+abundant)/i)[0].trim();
        if (cleaned) extraTier4_5.push(cleaned);
      }
    }
  }

  const allRaw = [...rawItems, ...extraTier4_5];
  const structured = allRaw.map(txt =>
    extractDetailsForOption(txt, loc.preparationSteps, loc.dosage, classifyOptionTier(txt), lang)
  );

  // Sort strictly 1 -> 2 -> 3 -> 4 -> 5 preserving relative order within each tier
  return structured.sort((a, b) => a.tier - b.tier);
}

function getFieldLabels(lang: SupportedLanguage) {
  if (lang === 'te') {
    return {
      qty: 'మోతాదు/పరిమాణం',
      prep: 'తయారీ / ఇచ్చే విధానం',
      dur: 'వ్యవధి & పునరుక్తి',
      missingQty: 'ఈ భాగంలో ప్రత్యేక పరిమాణం పేర్కొనబడలేదు',
      missingPrep: 'ప్రత్యేక తయారీ విధానం పుస్తకంలో ఇవ్వబడలేదు',
      missingDur: 'వ్యవధి & పునరుక్తి పుస్తకంలో ఇవ్వబడలేదు',
      recommendsHeader: '📋 **సాంప్రదాయ సంరక్షణ సూచనలు**',
      precautionsHeader: '⚠️ **గ్రంథంలో పేర్కొన్న జాగ్రత్తలు**',
      vetHeader: '🩺 **పశువైద్యుడిని ఎప్పుడు సంప్రదించాలి**',
      vetDefault: 'లక్షణాలు తగ్గకపోతే, తీవ్రమైన నొప్పి, జ్వరం లేదా త్రాగలేని స్థితి ఉంటే వెంటనే అర్హత కలిగిన పశువైద్యుడిని (అత్యవసరమైతే 1962) సంప్రదించండి.',
      citationLine: (title: string, ch: string | number, sec: string, pg: string) =>
        `📖 *మూలం: సంరక్షణ మార్గదర్శిని, అధ్యాయం ${ch} (${sec}), పేజీ ${pg}*`,
    };
  }
  if (lang === 'hi') {
    return {
      qty: 'मात्रा',
      prep: 'तैयारी और देने का तरीका',
      dur: 'अवधि और बारंबारता',
      missingQty: 'पुस्तक के इस भाग में सटीक मात्रा निर्दिष्ट नहीं है',
      missingPrep: 'पुस्तक में अलग से बनाने की विधि नहीं दी गई है',
      missingDur: 'पुस्तक में अवधि व बारंबारता निर्दिष्ट नहीं है',
      recommendsHeader: '📋 **वर्णित पारंपरिक विकल्प**',
      precautionsHeader: '⚠️ **पुस्तक में दर्ज सावधानियां**',
      vetHeader: '🩺 **पशु चिकित्सक से कब संपर्क करें**',
      vetDefault: 'यदि आराम न मिले, तेज बुखार, अत्यधिक दर्द या गंभीर लक्षण दिखें तो तुरंत योग्य पशु चिकित्सक (आपातकाल में 1962) से संपर्क करें।',
      citationLine: (title: string, ch: string | number, sec: string, pg: string) =>
        `📖 *स्रोत: देखभाल संदर्भ, अध्याय ${ch} (${sec}), पृष्ठ ${pg}*`,
    };
  }
  return {
    qty: 'Quantity',
    prep: 'Preparation & how to give',
    dur: 'Duration & frequency',
    missingQty: 'Book does not specify an exact quantity here',
    missingPrep: 'Book does not specify separate preparation steps here',
    missingDur: 'Book does not specify exact duration/frequency here',
    recommendsHeader: '📋 **Documented Traditional Options**',
    precautionsHeader: '⚠️ **Documented Precautions in the Book**',
    vetHeader: '🩺 **When Veterinary Consultation Is Necessary**',
    vetDefault: 'Consult a qualified veterinarian promptly (or call 1962 in an emergency) if symptoms worsen, fever develops, or there is no steady improvement.',
    citationLine: (title: string, ch: string | number, sec: string, pg: string) =>
      `📖 *Source: Care Reference, Chapter ${ch} (${sec}), Book p. ${pg}*`,
  };
}

export function formatNaturalFirstResponse(params: {
  chunk: BookChunk;
  lang: SupportedLanguage;
  memory: ConversationMemory;
  mode: 'concise' | 'detailed';
}): string {
  const { chunk, lang, memory, mode } = params;
  const loc = getLocalizedBookChunk(chunk, lang);
  const labels = getFieldLabels(lang);
  const chNum = chunk.chapter_number || '';
  const secCode = chunk.section_code || '';
  const pageSpan =
    chunk.page_end && chunk.page_end !== chunk.page_number
      ? `${chunk.page_number}–${chunk.page_end}`
      : `${chunk.page_number}`;

  const structuredOptions = extractStructuredOptions(chunk, lang);
  const contentSentences = loc.content.replace(/\s+/g, ' ').trim().split(/(?<=[.!?।])\s+/);
  const summaryLead = contentSentences.slice(0, 2).join(' ').trim();

  const sections: string[] = [];

  // 1. Short approachable overview (citation appears cleanly at bottom so zero duplication)
  sections.push(`**${loc.sectionTitle}**\n${summaryLead}`);

  // 2. Categorized & strictly natural-first options
  if (structuredOptions.length > 0) {
    const displayedOptions =
      mode === 'detailed'
        ? structuredOptions
        : ([1, 2, 3, 4, 5] as RemedyTier[]).flatMap(tier => {
            const perTierCap = tier <= 2 ? 2 : 1;
            return structuredOptions.filter(o => o.tier === tier).slice(0, perTierCap);
          });

    const groupedByTier = new Map<RemedyTier, StructuredRemedyOption[]>();
    for (const opt of displayedOptions) {
      const list = groupedByTier.get(opt.tier) || [];
      list.push(opt);
      groupedByTier.set(opt.tier, list);
    }

    const optionLines: string[] = [labels.recommendsHeader];
    let counter = 1;
    const sortedTiers = Array.from(groupedByTier.keys()).sort((a, b) => a - b);

    for (const tier of sortedTiers) {
      const tierItems = groupedByTier.get(tier) || [];
      optionLines.push(TIER_SECTION_HEADERS[tier][lang]);

      for (const item of tierItems) {
        optionLines.push(`${counter}. **${item.title}**`);
        optionLines.push(`• ${labels.qty}: ${item.quantity || labels.missingQty}`);
        optionLines.push(`• ${labels.prep}: ${item.preparation || labels.missingPrep}`);
        optionLines.push(`• ${labels.dur}: ${item.duration || labels.missingDur}`);
        counter++;
      }
    }

    sections.push(optionLines.join('\n'));
  }

  // 3. Separated Book Precautions Section (avoid breaking abbreviations like p. 177 or pp. 386)
  const precautionSentences = (loc.contraindications || '')
    .split(/;\s*|(?<!\bp\.)(?<!\bpp\.)(?<!\bDr\.)(?<=[.!?।])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  if (precautionSentences.length > 0) {
    const precLines = [
      labels.precautionsHeader,
      ...precautionSentences.map(p => `• ${p}`),
    ];
    sections.push(precLines.join('\n'));
  }

  // 4. Separated Veterinary Oversight Section
  const hasVetUrgencyInContent = /vet|1962|culture|antibiotic|emergency|పశువైద్య|पशु\s*चिकित्सक/i.test(
    `${loc.content} ${loc.contraindications}`
  );
  if (hasVetUrgencyInContent || (chunk.red_flag_triggers && chunk.red_flag_triggers.length > 0) || sortedHasPharma(structuredOptions)) {
    sections.push(`${labels.vetHeader}\n• ${labels.vetDefault}`);
  }

  // 5. Explicit Source Citation
  sections.push(labels.citationLine(loc.sectionTitle, chNum, secCode, pageSpan));

  // 6. Ask at most ONE relevant follow-up question ONLY when helpful and not already answered
  if (
    mode !== 'detailed' &&
    !(secCode || '').startsWith('Table-') &&
    !memory.providedDetails.fever &&
    !memory.alreadyAskedTopics.has('fever')
  ) {
    const followUp =
      lang === 'te'
        ? 'మీ గోమాతకు జ్వరం లేదా ఇతర లక్షణాలు ఏమైనా ఉన్నాయా?'
        : lang === 'hi'
        ? 'क्या आपकी गाय को बुखार या कोई अन्य लक्षण भी दिख रहा है?'
        : 'Does your cow currently have a fever or any other symptoms?';
    sections.push(followUp);
  }

  return sections.join('\n\n');
}

function sortedHasPharma(opts: StructuredRemedyOption[]): boolean {
  return opts.some(o => o.tier >= 5);
}
