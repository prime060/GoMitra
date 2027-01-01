import { BookChunk, SupportedLanguage } from '../types';
import { getLocalizedBookChunk } from '../data/seed-book';
import { isExtendedOcrChunk } from '../data/extended-knowledge';
import { NormalizedInput } from './normalizer';
import { ConversationMemory, CitationItem } from './context';
import { CasualSubType, ClarificationSubType, FollowUpSubType } from './intent';
import { formatNaturalFirstResponse } from './formatter';

export const STRICT_FALLBACK_MESSAGE: Record<SupportedLanguage, string> = {
  en: 'The currently loaded verified knowledge sources do not provide a confirmed answer to this question. Please consult a qualified veterinarian before attempting any treatment.',
  te: 'ప్రస్తుతం అందుబాటులో ఉన్న ధృవీకరించబడిన గ్రంథ సమాచారం ప్రకారం ఈ ప్రశ్నకు ఖచ్చితమైన సమాధానం లేదు. ఏదైనా చికిత్సకు ముందు అర్హత కలిగిన పశువైద్యుడిని సంప్రదించండి.',
  hi: 'वर्तमान में उपलब्ध सत्यापित ज्ञान स्रोतों में इस प्रश्न का कोई पुष्ट उत्तर नहीं है। किसी भी उपचार से पहले कृपया योग्य पशु चिकित्सक से परामर्श लें।',
};

function getBookTitle(lang: SupportedLanguage): string {
  return lang === 'te' ? 'సంరక్షణ మార్గదర్శిని' : lang === 'hi' ? 'देखभाल संदर्भ' : 'Care Reference';
}

export function buildCitations(chunks: BookChunk[], lang: SupportedLanguage): CitationItem[] {
  const defaultBookTitle = getBookTitle(lang);
  return chunks.map(c => {
    const loc = getLocalizedBookChunk(c, lang);
    const bookName = c.book_title || defaultBookTitle;
    return {
      bookId: c.book_id,
      bookName,
      chapter: c.chapter_number
        ? `${lang === 'te' ? 'అధ్యాయం' : lang === 'hi' ? 'अध्याय' : 'Chapter'} ${c.chapter_number}`
        : `${lang === 'te' ? 'పేజీ' : lang === 'hi' ? 'पृष्ठ' : 'Page'} ${c.page_number}`,
      page: c.page_number,
      sectionTitle: loc.sectionTitle,
      sectionCode: c.section_code,
      knowledgeId: c.knowledge_id || c.id,
    };
  });
}

function pageSpanLabel(chunk: BookChunk): string {
  return chunk.page_end && chunk.page_end !== chunk.page_number
    ? `${chunk.page_number}–${chunk.page_end}`
    : `${chunk.page_number}`;
}

export function generateGreetingReply(lang: SupportedLanguage): string {
  if (lang === 'te') return 'నమస్తే! 😊 ఈ రోజు నేను మీకు మరియు మీ గోమాతకు ఎలా సహాయపడగలను?';
  if (lang === 'hi') return 'नमस्ते! 😊 आज मैं आपकी और आपकी गौमाता की क्या मदद कर सकती हूं?';
  return 'Namaste! 😊 How can I help you today?';
}

export function generateCasualReply(subType: CasualSubType, lang: SupportedLanguage): string {
  if (subType === 'thanks') {
    if (lang === 'te') return 'సంతోషం! 😊 మీ గోమాత ఆరోగ్యంగా ఉండాలని ఆశిస్తున్నాను. మరో సందేహం ఉంటే ఎప్పుడైనా అడగండి.';
    if (lang === 'hi') return 'आपका बहुत स्वागत है! 😊 आशा है आपकी गौमाता स्वस्थ रहें। कोई और बात पूछनी हो तो कभी भी बताएं।';
    return "You're most welcome! 😊 Happy to help. Let me know anytime if you need anything else for your Gowmata.";
  }
  if (subType === 'about_gomitra') {
    if (lang === 'te') {
      return 'గోమిత్ర అనేది భారతీయ రైతులు మరియు గోసంరక్షకుల కోసం రూపొందించిన గోమాత ఆరోగ్య సహాయక యాప్. దీనిలో మీరు మీ గోవుల ఆరోగ్య రికార్డులు భద్రపరచవచ్చు, మేత దాణా లెక్కించవచ్చు, రిమైండర్లు పెట్టుకోవచ్చు మరియు సంరక్షణ మార్గదర్శిని గ్రంథ సమాచారం కోసం నన్ను అడగవచ్చు.';
    }
    if (lang === 'hi') {
      return 'गोमित्र भारतीय किसानों और गौपालकों के लिए बनाया गया एक गौमाता देखभाल ऐप है। इसमें आप अपनी गायों का स्वास्थ्य रिकॉर्ड रख सकते हैं, संतुलित चारा-दाना की गणना कर सकते हैं, देखभाल रिमाइंडर सेट कर सकते हैं और देखभाल संदर्भ से जुड़ा मार्गदर्शन मुझसे पूछ सकते हैं।';
    }
    return "GoMitra is a Gowmata healthcare companion built for Indian farmers and caretakers. You can track cattle health records, calculate balanced rations, set care reminders, explore community experiences, and ask me grounded Care Reference questions anytime.";
  }
  if (subType === 'creator') {
    if (lang === 'te') {
      return 'నన్ను గోమిత్ర వేదికలో భాగంగా రూపొందించారు, తద్వారా ధృవీకరించబడిన సాంప్రదాయ పశుసంరక్షణ మార్గదర్శకాలలోని ధృవీకరించబడిన పశుసంరక్షణ జ్ఞానాన్ని రైతులకు సులభంగా అందించగలం.';
    }
    if (lang === 'hi') {
      return 'मुझे गोमित्र प्लेटफॉर्म के हिस्से के रूप में तैयार किया गया है, ताकि सत्यापित पारंपरिक पशु देखभाल संदर्भों के सत्यापित ज्ञान को किसानों तक सरल भाषा में पहुंचाया जा सके।';
    }
    return "I was created as part of the GoMitra platform to help farmers easily access verified cattle-care knowledge from verified traditional cattle-care references.";
  }
  // about_surabhi
  if (lang === 'te') {
    return 'నేను సురభి, మీ గోమిత్ర సహాయకురాలిని. గోమాత సంరక్షణ, పోషణ మరియు సంరక్షణ మార్గదర్శిని గ్రంథంలోని ధృవీకరించబడిన ఆరోగ్య వివరాలను సులభంగా తెలుసుకోవడంలో నేను మీకు సహాయపడతాను. ఈ రోజు మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?';
  }
  if (lang === 'hi') {
    return 'मैं सुरभि हूं, आपकी गोमित्र साथी। मैं गौमाता की देखभाल, चारे-पोषण और देखभाल संदर्भ पुस्तक के सत्यापित ज्ञान को सरल भाषा में समझने में आपकी मदद करती हूं। आज आप क्या जानना चाहेंगे?';
  }
  return "I'm Surabhi, your GoMitra companion. I can help you understand Gowmata care, explore verified Care Reference knowledge, and talk through everyday health questions. What would you like to know?";
}

export function generateClarificationReply(
  subType: ClarificationSubType,
  memory: ConversationMemory,
  lang: SupportedLanguage,
  targetIngredient?: string
): { content: string; attachedChunks: BookChunk[] } {
  if (subType === 'milk_aloe_ambiguous') {
    const content =
      lang === 'te'
        ? 'మీరు పాల ఉత్పత్తిని పెంచడానికి కలబంద (Aloe vera) వాడాలని అడుగుతున్నారా, లేక పాలలో గడ్డలు లేదా పొదుగు వాపు వంటి సమస్యకు అడుగుతున్నారా?'
        : lang === 'hi'
        ? 'क्या आप दूध उत्पादन बढ़ाने के लिए एलोवेरा (Aloe vera) के बारे में पूछ रहे हैं, या दूध या थन से जुड़ी किसी समस्या के लिए?'
        : 'Do you mean using aloe vera to increase milk production, or using it for a problem with the milk or udder?';
    return { content, attachedChunks: [] };
  }

  if (subType === 'turmeric_ambiguous') {
    const ingLabel =
      targetIngredient === 'turmeric'
        ? lang === 'te'
          ? 'పసుపు'
          : lang === 'hi'
          ? 'हल्दी'
          : 'turmeric'
        : targetIngredient || 'this ingredient';
    const content =
      lang === 'te'
        ? `మీ గోమాతకు ${ingLabel}ను చర్మం/గోమార్ల కడగడానికి, గాయాలకు, పొదుగు వాపుకు లేదా జీర్ణ సమస్యలలో దేని కోసం వాడాలనుకుంటున్నారు?`
        : lang === 'hi'
        ? `आप अपनी गौमाता के लिए ${ingLabel} किस उद्देश्य से पूछ रहे हैं — त्वचा/चीचड़ की सफाई, घाव, थन की सूजन या पाचन के लिए?`
        : `How are you thinking of using ${ingLabel} for your cow—for a skin or tick wash, an external wound, udder swelling, or digestion?`;
    return { content, attachedChunks: [] };
  }

  if (subType === 'mosquito_short_ambiguous') {
    const content =
      lang === 'te'
        ? 'మీరు దోమల సమస్య గురించి అడుగుతున్నట్లు ఉంది. గోశాల (కొట్టం) లో దోమలను తగ్గించే మార్గాలు కావాలా, లేక దోమ కాటు వల్ల గోమాతకు దద్దుర్లు లేదా జ్వరం వంటి లక్షణాలు ఉన్నాయా?'
        : lang === 'hi'
        ? 'लगता है आप मच्छरों की समस्या के बारे में पूछ रहे हैं। क्या आपको गौशाला से मच्छर भगाने के तरीके जानने हैं, या मच्छरों के काटने से गाय को कोई त्वचा या स्वास्थ्य परेशानी हो रही है?'
        : 'It sounds like you are asking about mosquitoes. Are you looking for ways to keep mosquitoes away from your Goshala shed, or are they causing skin irritation or weakness in your cows?';
    return { content, attachedChunks: [] };
  }

  if (subType === 'mosquito_goshala') {
    // Grounded gently in Care Reference 3.8.11 (pp. 171-173) + asks clarifying question
    const content =
      lang === 'te'
        ? 'గోశాలలో దోమల (దోమలు/ఈగలు) బెడద పశువులకు బలహీనత మరియు వ్యాధులను తెస్తుంది. సంరక్షణ మార్గదర్శిని (అధ్యాయం 3, విభాగం 3.8.11, పేజీలు 171–173) లో కొట్టంలో వేపాకులు + పసుపు లేదా గుగ్గిలం + ఇంగువ + ఆవాలు కలిపి పొగ వేయడం సూచించబడింది. రాత్రిపూట కొట్టంలో దోమల నివారణ గురించి కావాలా, లేక ఏదైనా ఆవుకు కాటు వల్ల వాపు/జ్వరం ఉందా?'
        : lang === 'hi'
        ? 'गौशाला में मच्छरों की समस्या से गायों को कमजोरी और संक्रमण का खतरा रहता है। देखभाल संदर्भ (अध्याय 3, अनुभाग 3.8.11, पृष्ठ 171–173) में गौशाला के भीतर नीम की पत्ती + हल्दी या गुग्गुल-हींग-सरसों की धूनी देने की बात लिखी है। क्या आपको मुख्य रूप से रात में मच्छर भगाने के उपाय चाहिए, या किसी गाय को काटने से दाने या बुखार भी है?'
        : 'Mosquitoes in a Goshala disturb cows and can drain their strength or spread infections. Care Reference (Ch. 3, Sec 3.8.11, pp. 171–173) notes fumigating the shed with neem leaves and turmeric (or guggul, hing, and mustard smoke) safely while keeping cows clear of open smoke. Is the issue mainly mosquitoes in the shed at night, or are your cows showing skin sores or fever?';
    return { content, attachedChunks: [] };
  }

  // appetite_incomplete / broad_symptom_incomplete
  const alreadyHasDuration = Boolean(memory.providedDetails.duration || memory.alreadyAskedTopics.has('duration'));
  const alreadyHasRumination = Boolean(memory.providedDetails.rumination || memory.alreadyAskedTopics.has('rumination'));

  if (!alreadyHasDuration && !alreadyHasRumination) {
    const content =
      lang === 'te'
        ? 'మీ గోవు మేత తినడం లేదన్న విషయం అర్థమైంది. ఇది ఎప్పటి నుండి మొదలైంది — మరియు ఆవు నెమరు వేస్తోందా లేదా జ్వరం ఏమైనా ఉందా?'
        : lang === 'hi'
        ? 'मैं समझती हूं कि आपकी गाय ठीक से खाना नहीं खा रही है। यह कितने दिनों से है, और क्या वह जुगाली कर रही है या बुखार जैसा लग रहा है?'
        : 'I hear that she is eating less. Since when has she been off feed, and is she still chewing the cud?';
    return { content, attachedChunks: [] };
  }
  const content =
    lang === 'te'
      ? 'గోవు పేడ సాధారణంగానే ఉందా, అలాగే కడుపులో ఉబ్బరం లేదా జ్వరం ఏమైనా కనిపిస్తున్నాయా?'
      : lang === 'hi'
      ? 'क्या गाय का गोबर सामान्य है, और क्या पेट फूलने या बुखार जैसे कोई लक्षण दिख रहे हैं?'
      : 'Have you noticed any fever, belly swelling, or changes in her dung?';
  return { content, attachedChunks: [] };
}

export function generateConciseGroundedReply(
  chunks: BookChunk[],
  lang: SupportedLanguage,
  memory: ConversationMemory,
  mode: 'concise' | 'detailed' = 'concise',
  options?: { isIngredientLookup?: boolean }
): string {
  const primary = chunks[0];

  if (options?.isIngredientLookup && chunks.length >= 1) {
    const bulletItems = chunks.slice(0, 3).map((c, idx) => {
      const l = getLocalizedBookChunk(c, lang);
      const firstIng = l.ingredients[0] || '';
      const secPage = `${c.section_code}, p. ${c.page_number}`;
      return `${idx + 1}. **${l.sectionTitle}** (${secPage})${firstIng ? `\n• ${firstIng}` : ''}`;
    });

    if (lang === 'te') {
      return [
        `🌿 **సంరక్షణ మార్గదర్శిని గ్రంథంలో ఈ దినుసు ఉపయోగాలు**`,
        bulletItems.join('\n'),
        `⚠️ **గమనిక:** పేజీ 65 (విభాగం 3.1.10) లో నీళ్ళ విరేచనాల సమయంలో పసుపు ఇవ్వరాదని ప్రత్యేకంగా హెచ్చరించారు.`,
        `వీటిలో ఏ విభాగం గురించి పూర్తి వివరాలు కావాలి?`,
      ].join('\n\n');
    }
    if (lang === 'hi') {
      return [
        `🌿 **देखभाल संदर्भ में इसके उपयोग**`,
        bulletItems.join('\n'),
        `⚠️ **सावधानी:** पृष्ठ 65 (अनुभाग 3.1.10) में पतले दस्त के दौरान हल्दी न देने की चेतावनी भी लिखी है।`,
        `आप इनमें से किस उपयोग के बारे में अधिक जानना चाहेंगे?`,
      ].join('\n\n');
    }
    return [
      `🌿 **Verified Uses in Care Reference**`,
      bulletItems.join('\n'),
      `⚠️ **Book Precaution:** Page 65 (Sec 3.1.10) explicitly warns against feeding turmeric during watery diarrhoea.`,
      `Which of these uses would you like me to explain in detail?`,
    ].join('\n\n');
  }

  // Clean grounded rendering for newly-wired extended OCR sections across all 3 books
  if (isExtendedOcrChunk(primary)) {
    const loc = getLocalizedBookChunk(primary, lang);
    const bookLabel = primary.book_title || getBookTitle(lang);
    const pageSpan = pageSpanLabel(primary);
    const secLabel = primary.section_code ? `${primary.section_code}, ` : '';
    const isTeluguSource = primary.original_language === 'te';

    if (lang === 'te') {
      return [
        `📋 **${loc.sectionTitle}**\n*మూలం: ${bookLabel} (${secLabel}పేజీ ${pageSpan})*`,
        loc.content,
        `🩺 **గమనిక:** ఇది స్కాన్ చేసిన గ్రంథం నుండి సేకరించిన మూల సమాచారం. మోతాదు లేదా అత్యవసర పరిస్థితుల్లో నమోదిత పశువైద్యుడిని సంప్రదించండి.`,
      ].join('\n\n');
    }

    if (lang === 'hi') {
      const noteLine = isTeluguSource
        ? `*(मूल स्रोत तेलुगु भाषा में है — अनुवाद समीक्षाधीन)*`
        : `*(मूल स्रोत अंग्रेज़ी भाषा में है)*`;
      return [
        `📋 **${loc.sectionTitle}**\n*स्रोत: ${bookLabel} (${secLabel}पृष्ठ ${pageSpan})* ${noteLine}`,
        loc.content,
        `🩺 **नोट:** यह स्कैन किए गए संदर्भ ग्रंथ से प्राप्त मूल अंश है। सटीक खुराक या आपात स्थिति में पंजीकृत पशु चिकित्सक से सलाह लें।`,
      ].join('\n\n');
    }

    const langNote = isTeluguSource
      ? `*(Original source excerpt in Telugu — editorial translation pending)*`
      : `*(Extracted from reference manual)*`;
    return [
      `📋 **${loc.sectionTitle}**\n*Source: ${bookLabel} (${secLabel}p. ${pageSpan})* ${langNote}`,
      loc.content,
      `🩺 **Note:** Extracted directly from the scanned source document without altering original wording. Confirm dosages with a registered veterinarian.`,
    ].join('\n\n');
  }

  return formatNaturalFirstResponse({ chunk: primary, lang, memory, mode });
}

export function generateFollowUpReply(params: {
  subType: FollowUpSubType;
  targetIngredient?: string;
  memory: ConversationMemory;
  input: NormalizedInput;
  lang: SupportedLanguage;
}): { content: string; chunks: BookChunk[]; noVerifiedMatch?: boolean } {
  const { subType, targetIngredient, memory, input, lang } = params;
  const targetChunk = memory.lastChunks[0] || memory.activeChunks[0];

  if (!targetChunk) {
    if (subType === 'expand' && memory.lastAssistantMessage) {
      return {
        content:
          lang === 'te'
            ? `గత సమాచారం ఆధారంగా మీరు ఏ అంశాన్ని వివరంగా తెలుసుకోవాలనుకుంటున్నారో కొద్దిగా స్పష్టం చేయగలరా?`
            : lang === 'hi'
            ? `पिछली बात के किस हिस्से के बारे में आप विस्तार से जानना चाहेंगे? थोड़ा स्पष्ट बताएं।`
            : `Could you let me know which specific part of what we were discussing you'd like me to expand on?`,
        chunks: [],
      };
    }

    const askClarification =
      lang === 'te'
        ? 'మీరు ముందు ఏ సమస్య లేదా మందు గురించి అడుగుతున్నారో ఒకసారి చెప్తారా? దానికి సంబంధించిన సంరక్షణ మార్గదర్శిని భాగాన్ని చూసి చెబుతాను.'
        : lang === 'hi'
        ? 'आप किस पिछली बीमारी या उपाय के संदर्भ में यह पूछ रहे हैं? कृपया थोड़ा स्पष्ट करें ताकि मैं सही देखभाल संदर्भ संदर्भ देख सकूं।'
        : 'Which earlier suggestion or condition are you referring to? Once you tell me, I can check the exact Care Reference passage for it.';
    return { content: askClarification, chunks: [] };
  }

  const loc = getLocalizedBookChunk(targetChunk, lang);
  const pages = pageSpanLabel(targetChunk);
  const chNum = targetChunk.chapter_number || '';
  const secCode = targetChunk.section_code || '';
  const bookTitle = getBookTitle(lang);

  if (subType === 'expand') {
    return {
      content: generateConciseGroundedReply([targetChunk], lang, memory, 'detailed'),
      chunks: [targetChunk],
    };
  }

  if (subType === 'quantity') {
    const qty = loc.dosage || loc.ingredients.join('; ');
    const content =
      lang === 'te'
        ? `${loc.sectionTitle} (${secCode}, పేజీ ${pages}) లో ఇచ్చిన కొలతలు: ${qty}. ${loc.contraindications || ''}`
        : lang === 'hi'
        ? `${loc.sectionTitle} (${secCode}, पृष्ठ ${pages}) में दी गई मात्रा: ${qty}। ${loc.contraindications || ''}`
        : `In **${loc.sectionTitle}** (${secCode}, pp. ${pages}), the printed guidance is: ${qty}${loc.contraindications ? ` Please note: ${loc.contraindications}` : ''}`;
    return { content: content.trim(), chunks: [targetChunk] };
  }

  if (subType === 'safety') {
    const safety = loc.contraindications || loc.preparationSteps.join(' ');
    const content =
      lang === 'te'
        ? `${loc.sectionTitle} (${secCode}, పేజీ ${pages}) ప్రకారం ముఖ్యమైన భద్రతా సూచన: ${safety}`
        : lang === 'hi'
        ? `${loc.sectionTitle} (${secCode}, पृष्ठ ${pages}) की मुख्य सावधानी: ${safety}`
        : `For **${loc.sectionTitle}** (${secCode}, pp. ${pages}), Care Reference notes this safety precaution: ${safety}`;
    return { content, chunks: [targetChunk] };
  }

  if (subType === 'why' || subType === 'how' || subType === 'remedy_check') {
    const fullChunkSearch = `${loc.content} ${loc.ingredients.join(' ')} ${loc.preparationSteps.join(' ')}`.toLowerCase();
    const ingKeywords: Record<string, RegExp> = {
      turmeric: /turmeric|పసుపు|हल्दी/i,
      aloe_vera: /aloe|కలబంద|एलोवेरा/i,
      slaked_lime: /lime|సున్నం|चूना/i,
      neem: /neem|వేప|नीम/i,
      ginger: /ginger|శొంఠి|अदरक|सोंठ/i,
      asafoetida: /asafoetida|hing|ఇంగువ|हींग/i,
    };

    if (targetIngredient && ingKeywords[targetIngredient] && !ingKeywords[targetIngredient].test(fullChunkSearch)) {
      const content =
        lang === 'te'
          ? `మనం చూస్తున్న ${loc.sectionTitle} (${secCode}, పేజీ ${pages}) విభాగంలో ఆ దినుసు గురించి పేర్కొనబడలేదు. గ్రంథంలో లేని విధంగా కొత్త మిశ్రమం చెప్పలేను కాబట్టి పశువైద్యుడిని సంప్రదించండి.`
          : lang === 'hi'
          ? `हम जिस ${loc.sectionTitle} (${secCode}, पृष्ठ ${pages}) अनुभाग की बात कर रहे हैं, उसमें उस सामग्री का उल्लेख नहीं है। मैं बिना पुस्तक प्रमाण के नया मिश्रण नहीं सुझा सकती।`
          : `The ${loc.sectionTitle} passage we were discussing (${secCode}, pp. ${pages}) does not document that ingredient, so I cannot recommend adding it here without veterinary advice.`;
      return { content, chunks: [targetChunk] };
    }

    const relevantStep = loc.preparationSteps[0] || '';
    const relevantIng =
      targetIngredient && ingKeywords[targetIngredient]
        ? loc.ingredients.find(i => ingKeywords[targetIngredient].test(i)) || loc.ingredients[0] || ''
        : loc.ingredients[0] || '';
    const isExternalMastitis = secCode === '4.13.6';
    const isEctoparasite = secCode === '3.8.11';

    if (lang === 'te') {
      const note = isExternalMastitis
        ? 'ఇది పొదుగు వాపు మరియు నొప్పిని తగ్గించడానికి బాహ్య పైపూతగా మాత్రమే ఉపయోగించమని సంరక్షణ మార్గదర్శిని (4.13.6, పేజీలు 344–346) చెబుతుంది.'
        : isEctoparasite
        ? 'గోమార్లు, పేలు మరియు దోమలను తరిమివేయడానికి వేపతో కలిపి బాహ్య లేపనంగా లేదా పొగ కోసం ఇది ఉపయోగించబడింది (3.8.11, పేజీలు 171–173).'
        : `${loc.sectionTitle} (${bookTitle}, అధ్యాయం ${chNum}, పేజీ ${pages}) లో ఇది ఇలా ఉపయోగించబడింది: ${relevantIng}. ${relevantStep}`;
      return {
        content: `${note} ${loc.contraindications ? `జాగ్రత్త: ${loc.contraindications}` : ''}`.trim(),
        chunks: [targetChunk],
      };
    }

    if (lang === 'hi') {
      const note = isExternalMastitis
        ? 'देखभाल संदर्भ (अध्याय 4, अनुभाग 4.13.6, पृष्ठ 344–346) में इसे थन की सूजन और तकलीफ कम करने के लिए केवल बाहरी लेप के रूप में वर्णित किया गया है।'
        : isEctoparasite
        ? 'देखभाल संदर्भ (अध्याय 3, अनुभाग 3.8.11, पृष्ठ 171–173) में चीचड़, जूं और मच्छर भगाने के लिए नीम के साथ बाहरी लेप या धूनी हेतु इसका उल्लेख है।'
        : `${loc.sectionTitle} (${bookTitle}, अध्याय ${chNum}, पृष्ठ ${pages}) में इसे इस प्रकार लिखा गया है: ${relevantIng}। ${relevantStep}`;
      return {
        content: `${note} ${loc.contraindications ? `सावधानी: ${loc.contraindications}` : ''}`.trim(),
        chunks: [targetChunk],
      };
    }

    const note = isExternalMastitis
      ? `In the Care Reference mastitis passage just cited (Ch. 4, Sec 4.13.6, pp. 344–346), it is documented strictly as a soothing external paste on the outside skin of the swollen udder—never inside the teat opening.`
      : isEctoparasite
      ? `In that ectoparasite passage (Ch. 3, Sec 3.8.11, pp. 171–173), it is paired with neem either as an external coat application or shed smoke to control ticks, lice, and mosquitoes.`
      : `In **${loc.sectionTitle}** (${bookTitle}, Ch. ${chNum}, pp. ${pages}), it appears as part of the documented option (${relevantIng || 'care method'}). ${relevantStep}`;

    return {
      content: `${note} ${loc.contraindications ? `Note: ${loc.contraindications}` : ''}`.trim(),
      chunks: [targetChunk],
    };
  }

  return {
    content: generateConciseGroundedReply([targetChunk], lang, memory, 'concise'),
    chunks: [targetChunk],
  };
}

export function generateLactationAloeNoMatchReply(lang: SupportedLanguage): string {
  if (lang === 'te') {
    return 'ధన్యవాదాలు — సంరక్షణ మార్గదర్శిని గ్రంథంలోని పాల వృద్ధి విభాగాలు (4.12.6, పట్టిక 36) పాల ఉత్పత్తి పెంచడానికి కలబంద (Aloe vera) ను ధృవీకరించలేదు. శతావరి లేదా నువ్వులు-బెల్లం వంటి వేరే సహజ విధానాలు మాత్రమే గ్రంథంలో ఉన్నాయి కాబట్టి, పాల కోసం కలబంద ఇవ్వడం నేను సూచించలేను; మరింత సమాచారం కోసం పశువైద్యుడిని సంప్రదించండి.';
  }
  if (lang === 'hi') {
    return 'स्पष्ट करने के लिए धन्यवाद — देखभाल संदर्भ के दूध बढ़ाने वाले अनुभागों (4.12.6, तालिका 36) में दूध उत्पादन बढ़ाने के लिए एलोवेरा (Aloe vera) का कोई सत्यापित उल्लेख नहीं है। पुस्तक में शतावरी या तिल-गुड़ जैसे अन्य उपाय दिए गए हैं, इसलिए मैं दूध बढ़ाने के लिए एलोवेरा की सलाह नहीं दे सकती; कृपया पशु चिकित्सक से परामर्श लें।';
  }
  return 'Thank you for clarifying. Care Reference does not provide a verified recommendation for using aloe vera to increase milk production—its documented lactation sections (Ch. 4, Sec 4.12.6 & Table 36) instead list options like Shatavari or sesame-jaggery, so I cannot recommend aloe vera for increasing milk.';
}
