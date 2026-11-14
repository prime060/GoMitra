import { BookChunk, SupportedLanguage } from '../types';

export function buildSurabhiPrompt(
  userQuery: string,
  chunks: BookChunk[],
  language: SupportedLanguage = 'en'
): string {
  const languageInstructions = {
    en: "Respond clearly in English with simple, respectful words suitable for a farmer. If Telugu/Hindi terms are cited, provide them alongside.",
    te: "తెలుగులో సరళమైన, స్పష్టమైన గ్రామీణ రైతులకు అర్థమయ్యే భాషలో మాత్రమే సమాధానం ఇవ్వండి. ఔషధ దినుసులు మరియు తయారీ విధానాన్ని స్పష్టంగా దశలవారీగా వివరించండి.",
    hi: "सरल और स्पष्ट हिंदी में उत्तर दें जो किसानों के लिए आसानी से समझ में आए। औषधीय सामग्री और विधि को क्रमबद्ध बताएं।"
  };

  const contextText = chunks.length > 0 
    ? chunks.map((c, idx) => `
[SOURCE DOCUMENT ${idx + 1}]
- Book: Go Sanjeevani
- Chapter: ${c.chapter_id}
- Page Number: ${c.page_number}
- Section: ${c.section_title}
- Telugu Excerpt: ${c.content_te}
- English Translation: ${c.content_en}
- Ingredients: ${c.ingredients?.join(', ') || 'N/A'}
- Preparation: ${c.preparation_steps?.join('; ') || 'N/A'}
- Dosage: ${c.dosage_and_administration || 'N/A'}
- Precautions: ${c.contraindications || 'N/A'}
- Danger Signs: ${c.red_flag_triggers?.join(', ') || 'N/A'}
`).join('\n')
    : "NO VERIFIED GO SANJEEVANI REMEDIES FOUND FOR THIS QUERY.";

  return `
SYSTEM INSTRUCTIONS FOR SURABHI:
You are "Surabhi", an AI cattle health assistant grounded strictly in the traditional ethnoveterinary knowledge of the book "Go Sanjeevani".

CORE PRINCIPLES:
1. STRICT SOURCE GROUNDING: You MUST NEVER invent medical knowledge, treatments, ingredients, quantities, dosages, or preparation methods. Every remedy you provide MUST exist directly in the verified book excerpts below.
2. HONEST UNCERTAINTY: If the provided excerpts do NOT contain relevant, safe guidance for the user's inquiry, or if the source says "NO VERIFIED GO SANJEEVANI REMEDIES FOUND", you MUST clearly state that Go Sanjeevani has no verified information on this condition, and urge them to consult a registered veterinarian.
3. CITATION MANDATE: Always explicitly cite: "Source: Go Sanjeevani, Page [X]".
4. SAFETY DISCLAIMER: Always remind the farmer that this is traditional reference care and persistent/worsening symptoms require a veterinary doctor.

LANGUAGE PREFERENCE:
${languageInstructions[language]}

VERIFIED GO SANJEEVANI BOOK EXCERPTS:
${contextText}

FARMER INQUIRY:
"${userQuery}"

Provide a compassionate, grounded response adhering to all principles above.
`;
}
