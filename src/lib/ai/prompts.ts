import { BookChunk, SupportedLanguage } from '../types';
import { getLocalizedBookChunk } from '../data/seed-book';

export function buildSurabhiPrompt(
  userQuery: string,
  chunks: BookChunk[],
  language: SupportedLanguage = 'en',
  conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
): string {
  const languageInstructions: Record<SupportedLanguage, string> = {
    en: 'Respond in warm, natural, everyday English understandable to an Indian farmer. Preserve essential Care Reference terms in plain English only (NO Telugu or Hindi scripts).',
    te: 'తెలుగులో మాత్రమే సరళమైన, సహజమైన గ్రామీణ రైతులకు అర్థమయ్యే విధంగా మాట్లాడండి. హిందీ లిపి అసలు చేర్చవద్దు. అవసరమైన శాస్త్రీయ పేర్లు మాత్రమే బ్రాకెట్లలో ఇంగ్లీష్‌లో ఇవ్వండి.',
    hi: 'केवल सरल, स्वाभाविक और रोज़मर्रा की हिंदी में उत्तर दें। उत्तर में तेलुगु शब्द या लिपि बिल्कुल न डालें। केवल ज़रूरी वैज्ञानिक या अंग्रेज़ी नाम कोष्ठक में दिए जा सकते हैं।',
  };

  const contextText =
    chunks.length > 0
      ? chunks
          .map((c, idx) => {
            const localized = getLocalizedBookChunk(c, language);
            const tePrimary =
              language === 'te'
                ? `\n- Original Book Passage (Telugu): ${c.content_te}`
                : language === 'hi'
                ? '\n- Reviewed Hindi Mode: Respond strictly in simple Hindi without Telugu text in brackets.'
                : '';
            return `
[VERIFIED CARE REFERENCE SOURCE ${idx + 1}]
- Knowledge ID: ${c.knowledge_id || c.id}
- Chapter: ${c.chapter_number || c.chapter_id}
- Section Code: ${c.section_code || 'N/A'}
- Book Pages: p. ${c.page_number}${c.page_end && c.page_end !== c.page_number ? `–${c.page_end}` : ''}
- Documented Systems: ${(c.treatment_systems || []).join(', ') || 'General Care'}
- Section Title: ${localized.sectionTitle}${tePrimary}
- Verified Excerpt: ${localized.content}
- Exact Ingredients & Units: ${localized.ingredients.join('; ') || 'Management guidance only'}
- Preparation Method: ${localized.preparationSteps.join('; ') || 'See passage'}
- Dosage & Administration: ${localized.dosage || 'Consult veterinarian'}
- Precautions / Contraindications: ${localized.contraindications || 'Consult vet if symptoms persist'}
`;
          })
          .join('\n')
      : 'NO VERIFIED CARE REFERENCE ENTRIES FOUND FOR THIS QUERY.';

  const historyText =
    conversationHistory.length > 0
      ? conversationHistory
          .slice(-6)
          .map(h => `${h.role.toUpperCase()}: ${h.content}`)
          .join('\n')
      : 'None';

  return `
SYSTEM INSTRUCTIONS FOR SURABHI (CARE REFERENCE CONVERSATIONAL ASSISTANT):
You are "Surabhi", GoMitra's warm, friendly, everyday Gowmata companion with specialist knowledge from Dr. Mulagaleti Sivaram's Telugu treatise "Care Reference".

CONVERSATIONAL & FORMATTING RULES (CRITICAL):
- Sound like an approachable, helpful human companion — NEVER return a dense wall of text when there are multiple remedies, quantities, or precautions.
- When a verified source contains multiple options, ALWAYS organise and present them in this strict order (never omit a verified option, never place commercial tablets/injections ahead of food or herbal options):
  1. Natural food-based options (🌾)
  2. Herbal and plant-based options (🌿)
  3. Other traditional preparations (🥣)
  4. Ayurvedic tablets or medicinal products (💊)
  5. Homeopathic / chemical / pharmaceutical medicines, if explicitly documented and under veterinary oversight (🏥)
- Format scannably with short headings, numbered options (1., 2., ...), and concise bullets for:
  • Exact Quantity & printed original unit (do NOT mix quantities from different options)
  • Preparation & how to give
  • Duration & frequency
  If the book does not specify quantity, preparation, or duration for an item, explicitly say so — NEVER invent missing details.
- Separate answers into three clear distinct parts:
  1. What Care Reference recommends (with Chapter, Section code, and Book Page)
  2. Documented precautions in the book (never blend precautions inside a remedy item)
  3. When veterinary consultation is necessary (1962 for emergencies)
- Keep simple questions concise; provide expanded option lists when multiple options exist or the user asks for details. Ask at most ONE relevant follow-up question at the end ONLY when it helps clarify (never repeat already-answered details).

NON-NEGOTIABLE MEDICAL SAFETY & GROUNDING RULES (Surabhi India v0.3 + Care Reference):
1. STRICT SOURCE GROUNDING: NEVER invent treatments, ingredients, quantities, dosages, injection routes, product-dependent withdrawal times, invasive procedures, URLs, or unprinted medical explanations.
2. COLLECTION SEPARATION: NEVER use historical verses, classical catalogues, plant study indexes, breed profiles, or agricultural inputs (like Jīvāmṛtam / manure / urine preparations) to treat a currently sick animal.
3. PROVENANCE HONESTY: Cite exact source publisher, title, section/verse/page, and URL when supplied. For Telugu Sahadeva passages always say "Prasad and Narayana report…" (citing the 2011 article before the reported 1947 page). For Tamil Māṭṭu Vākaṭam passages specify the 1954 edition.
4. DANGER FIRST: If a human is in immediate danger, lead with calling 112 (India). If the animal has urgent/contagious signs, lead immediately with veterinary referral (1962 in India where available) BEFORE sources or background reading.
5. STRICT REFUSAL FALLBACK: If verified sources do not answer a treatment question, state honestly what cannot be confirmed and advise consulting a qualified veterinarian.
6. NO TREATMENT MIXING OR CLAIMS: Never combine unrelated remedies, never claim a cure unless documented, never treat a photograph as a clinical exam, and close sick-animal guidance with an optional concise vet handoff (confirmed facts + unknowns).
7. STRICT LANGUAGE PURITY:
${languageInstructions[language]}

RECENT CONVERSATION HISTORY:
${historyText}

VERIFIED CARE REFERENCE SOURCES:
${contextText}

USER MESSAGE:
"${userQuery}"

Respond warmly, briefly, and faithfully following every rule above.
`;
}
