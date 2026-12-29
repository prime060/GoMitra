import { SupportedLanguage } from '../types';
import { NormalizedInput } from './normalizer';
import { ConversationMemory, detectLanguageChangeRequest } from './context';

export type SurabhiIntent =
  | 'EMERGENCY'
  | 'GREETING'
  | 'CASUAL_CONVERSATION'
  | 'LANGUAGE_CHANGE'
  | 'FOLLOW_UP'
  | 'CLARIFICATION'
  | 'BOOK_QUESTION'
  | 'HEALTH_QUESTION';

export type CasualSubType = 'about_surabhi' | 'about_gomitra' | 'creator' | 'thanks' | 'pleasantry';

export type FollowUpSubType =
  | 'why'
  | 'how'
  | 'safety'
  | 'quantity'
  | 'expand'
  | 'remedy_check'
  | 'clarify_answer'
  | 'provide_detail';

export type ClarificationSubType =
  | 'milk_aloe_ambiguous'
  | 'turmeric_ambiguous'
  | 'mosquito_short_ambiguous'
  | 'mosquito_goshala'
  | 'appetite_incomplete'
  | 'broad_symptom_incomplete';

export interface ClassifiedIntent {
  intent: SurabhiIntent;
  casualSubType?: CasualSubType;
  followUpSubType?: FollowUpSubType;
  clarificationSubType?: ClarificationSubType;
  requestedLanguage?: SupportedLanguage;
  targetIngredient?: string;
  isTopicSwitch: boolean;
  hasMissingPriorContext: boolean;
}

const PURE_GREETING_REGEX =
  /^(hi+|hii+|hello+|helo+|hey+|namaste|namaskaram|namaskaar|vanakkam|pranam|ram\s*ram|good\s*(morning|afternoon|evening))([,\s]+(how\s*(are|r)\s*you|kaise\s*ho|bagunnava))?(\s+(surabhi|సురభి|सुरभि|ji|garu))?[\s!?.🙏🐄🌸]*$|^(how\s*(are|r)\s*you|how\s*is\s*it\s*going|kaise\s*ho|kaisi\s*ho|aap\s*kaise\s*(ho|hain)|kya\s*haal\s*hai|bagunnava|bagunnara|ela\s*unnaru|హలో|హాయ్|నమస్తే|నమస్కారం|బాగున్నారా|ఎలా\s*ఉన్నారు|శుభోదయం|नमस्ते|नमस्कार|हेलो|हाय|प्रणाम|राम\s*राम|कैसे\s*हो|कैसे\s*हैं|सुप्रभात)([\s,]*(surabhi|సురభి|सुरभि|ji|garu))?[\s!?.🙏🐄🌸]*$/i;

const THANKS_REGEX =
  /^((ok+|okay+|kk?|fine|alright|cool|great|good|sare|sare\s*andi|సరే|సరేనండి|ఓకే|ठीक\s*है|अच्छा)[,\s]*)?(thank\s*you(\s*(so\s*much|very\s*much))?|thanks+|that.?s\s+(very\s+)?helpful|helpful|tq|thx|got\s*it|understood|noted|bye+|good\s*bye|see\s*you|take\s*care|dhanyava?d|shukriya|theek\s*hai|thik\s*hai|accha|samajh\s*gaya|samajh\s*gayi|sare|chala\s*thanks|dhanyavadalu|ధన్యవాదాలు|చాలా\s*ధన్యవాదాలు|థ్యాంక్స్|మంచిది|అర్థమైంది|धन्यवाद|बहुत\s*धन्यवाद|शुक्रिया|समझ\s*गया|समझ\s*गई|अच्छा\s*जी|ok+|okay+|ఓకే|సరే)([\s,]*(surabhi|సురభి|सुरभि|ji|garu))?[\s!?.🙏👍🐄]*$/i;

const ABOUT_GOMITRA_REGEX =
  /(what\s+is\s+gomitra|tell\s+me\s+about\s+gomitra|about\s+gomitra|gomitra\s+(app|platform|website)|గోమిత్ర\s*(అంటే\s*ఏమిటి|గురించి)|गोमित्र\s*(क्या\s*है|के\s*बारे))/i;

const CREATOR_REGEX =
  /(who\s+(created|made|built|developed)\s+(you|surabhi|gomitra)|నువ్వు\s*ఎలా\s*తయారయ్యావు|निर्माता\s*कौन|आपको\s*किसने\s*बनाया)/i;

const ABOUT_SURABHI_REGEX =
  /(who\s+are\s+you|what\s+(are\s+you|can\s+you\s+do|do\s+you\s+do|is\s+surabhi)|help(\s+me)?|tell\s+me\s+(more\s+)?about\s+(you|yourself|surabhi)|introduce\s+yourself|how\s+can\s+you\s+help|how\s+do\s+you\s+work|what\s+do\s+you\s+know|నువ్వు\s*ఎవరు|మీరు\s*ఎవరు|మీరు\s*ఏం\s*చేయగలరు|మీ\s*గురించి\s*చెప్పండి|సురభి\s*గురించి|आप\s*कौन\s*(हैं|हो)|आप\s*क्या\s*कर\s*सकती\s*हैं|अपने\s*बारे\s*में\s*बता(एं|इये|ओ)|सुरभि\s*क्या\s*है)/i;

const DETAIL_DURATION_OR_ANSWER_REGEX =
  /^(yes|no|yeah|nope|yesterday|since\s+yesterday|from\s+yesterday|since\s+\d+\s*(day|days|week|weeks|hour|hours)|for\s+\d+\s*(day|days|week|weeks|hour|hours)|\d+\s*(day|days|month|months|year|years)|no\s+fever|normal|mild|calved\s+recently|pregnant|not\s+pregnant|kal\s*se|aaj\s*se|do\s*din\s*se|teen\s*din\s*se|haan|nahi|ha|ninna\s*nundi|rendu\s*rojulu|avunu|kadu|ledu|నిన్నటి\s*నుండి|నిన్న|ఈరోజు|రెండు\s*రోజులు|అవును|కాదు|లేదండి|జ్వరం\s*లేదు|कल\s*से|आज\s*से|दो\s*दिन\s*से|हाँ|नहीं|बुखार\s*नहीं|गर्भवती\s*नहीं)$/i;

export function classifyIntent(
  input: NormalizedInput,
  memory: ConversationMemory
): ClassifiedIntent {
  const { trimmed, recognizedConcepts, mentionedIngredients, explicitSectionCode, asksAboutBook, isTopicSwitchCue, hasEmergencySignal } =
    input;

  // 1. Critical Emergency Safety FIRST (never delayed)
  if (hasEmergencySignal) {
    return { intent: 'EMERGENCY', isTopicSwitch: false, hasMissingPriorContext: false };
  }

  // 2. Explicit Language Switch Request ("Tell me in Hindi", "Telugu lo cheppu", etc.)
  const reqLang = detectLanguageChangeRequest(trimmed);
  if (reqLang && recognizedConcepts.length === 0 && !explicitSectionCode) {
    return {
      intent: 'LANGUAGE_CHANGE',
      requestedLanguage: reqLang,
      isTopicSwitch: false,
      hasMissingPriorContext: !memory.lastAssistantMessage,
    };
  }

  // 3. Greetings (before checking prior medical context so "Hi" never triggers RAG)
  if (PURE_GREETING_REGEX.test(trimmed) && recognizedConcepts.length === 0 && !explicitSectionCode) {
    return { intent: 'GREETING', isTopicSwitch: true, hasMissingPriorContext: false };
  }

  // 4. Casual Conversation: Identity, About GoMitra, Creator, Thanks (beats follow-up ambiguity!)
  if (ABOUT_GOMITRA_REGEX.test(trimmed)) {
    return {
      intent: 'CASUAL_CONVERSATION',
      casualSubType: 'about_gomitra',
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }
  if (CREATOR_REGEX.test(trimmed)) {
    return {
      intent: 'CASUAL_CONVERSATION',
      casualSubType: 'creator',
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }
  if (ABOUT_SURABHI_REGEX.test(trimmed) && recognizedConcepts.length === 0 && !explicitSectionCode) {
    return {
      intent: 'CASUAL_CONVERSATION',
      casualSubType: 'about_surabhi',
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }
  if (THANKS_REGEX.test(trimmed) && recognizedConcepts.length === 0 && !explicitSectionCode) {
    return {
      intent: 'CASUAL_CONVERSATION',
      casualSubType: 'thanks',
      isTopicSwitch: false,
      hasMissingPriorContext: false,
    };
  }

  // 5. Explicit Follow-Up Questions FIRST ("Why?", "Why turmeric?", "Tell me more.", "Is it safe?", "What is the quantity?")
  const wordCount = trimmed.split(/\s+/).length;
  const isWhy =
    /^(why\b|why\s+is\s+(it|that|this)\s+used|why\s+\w+\s*(used)?|ఎందుకు|ఏల|क्यों)/i.test(trimmed);
  const isHow =
    /^(how\b|how\s+(to|do\s+i|should\s+i)\s+(use|apply|prepare|give|make)|ఎలా\s*(వాడాలి|చేయాలి|రాయాలి)|कैसे\s*(लगाएं|बनाएं|दें))[\s?]*$/i.test(
      trimmed
    );
  const isExpand =
    /^(tell\s+me\s+more|more\s*details?|full\s*details?|show\s*details?|explain(\s+more|\s+in\s+detail)?|complete\s+(steps|details|remedy)|what\s+about\s+that|continue|elaborate|details|వివరంగా(\s*చెప్పండి)?|పూర్తి\s*వివరాలు|మరింత\s*చెప్పండి|विस्तार\s*से(\s*बताएं)?|और\s*बताएं|पूरी\s*जानकारी)[\s?!.]*$/i.test(
      trimmed
    );
  const isQuantity =
    /(what\s+(is|are)\s+the\s+(quantity|quantities|dosage|dose)|how\s+much(\s+to\s+give)?|మోతాదు\s*ఎంత|ఎంత\s*ఇవ్వాలి|मात्रा\s*कितनी|कितना\s*देना\s*है)/i.test(
      trimmed
    );
  const isSafety =
    /^(is\s+(it|this|that)\s+(safe|okay|ok|harmful|pregnant)|any\s+(side\s*effect|precaution)|can\s+pregnant\s+cow|ఇది\s*సురక్షితమేనా|జాగ్రత్తలు|क्या\s*यह\s*सुरक्षित\s*है)/i.test(
      trimmed
    );
  const isAnchoredRemedyCheck =
    memory.activeChunks.length > 0 &&
    recognizedConcepts.length === 0 &&
    /(what\s+if\s+i|can\s+i\s+(try|apply|use|give)|should\s+i\s+(try|apply|use)|apply\s+(it|this|that)|try\s+(it|this|with)|mixture)/i.test(
      trimmed
    );

  if (isExpand) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'expand',
      isTopicSwitch: false,
      hasMissingPriorContext: memory.lastChunks.length === 0 && !memory.lastAssistantMessage,
    };
  }
  if (isWhy && wordCount <= 7 && !asksAboutBook) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'why',
      targetIngredient: mentionedIngredients[0],
      isTopicSwitch: false,
      hasMissingPriorContext: memory.lastChunks.length === 0 && memory.activeChunks.length === 0,
    };
  }
  if (isHow && wordCount <= 8 && !asksAboutBook) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'how',
      targetIngredient: mentionedIngredients[0],
      isTopicSwitch: false,
      hasMissingPriorContext: memory.lastChunks.length === 0 && memory.activeChunks.length === 0,
    };
  }
  if (isQuantity && wordCount <= 8) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'quantity',
      isTopicSwitch: false,
      hasMissingPriorContext: memory.lastChunks.length === 0 && memory.activeChunks.length === 0,
    };
  }
  if (isSafety && wordCount <= 8) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'safety',
      isTopicSwitch: false,
      hasMissingPriorContext: memory.lastChunks.length === 0 && memory.activeChunks.length === 0,
    };
  }
  if (isAnchoredRemedyCheck) {
    return {
      intent: 'FOLLOW_UP',
      followUpSubType: 'remedy_check',
      targetIngredient: mentionedIngredients[0],
      isTopicSwitch: false,
      hasMissingPriorContext: false,
    };
  }

  // 6. Response to Pending Clarification (only if user didn't initiate an explicit topic switch or follow-up command)
  if (!isTopicSwitchCue && memory.pendingClarification !== 'none') {
    if (
      memory.pendingClarification === 'milk_intent' &&
      /(increas|more\s+milk|boost|yield|problem|swell|mastitis|clot|blood|పాలు\s*పెంచ|సమస్య|दूध\s*बढ़ाने|समस्या)/i.test(
        trimmed
      )
    ) {
      return {
        intent: 'FOLLOW_UP',
        followUpSubType: 'clarify_answer',
        isTopicSwitch: false,
        hasMissingPriorContext: false,
      };
    }

    if (
      memory.pendingClarification === 'appetite_followup' &&
      (DETAIL_DURATION_OR_ANSWER_REGEX.test(trimmed) ||
        (trimmed.split(/\s+/).length <= 14 &&
          !asksAboutBook &&
          !recognizedConcepts.some(c => c !== 'reduced_appetite' && c !== 'rumination_loss' && c !== 'indigestion')))
    ) {
      return {
        intent: 'FOLLOW_UP',
        followUpSubType: 'provide_detail',
        isTopicSwitch: false,
        hasMissingPriorContext: false,
      };
    }

    // Do NOT trap complete standalone questions (e.g. "what should i do after cow gives birth")
    // inside a previous turn's clarification prompt!
    const isStandaloneNewQuestion =
      wordCount >= 5 &&
      /^(what\s+(?:should|can|do)\s+i|how\s+(?:to|do\s+i|can\s+i|should\s+i)|when\s+(?:should|do|is)|is\s+(?:my|the)\s+(?:cow|bull|calf)|after\s+(?:cow|she|my\s+cow)\s+(?:gives|gave)|my\s+(?:cow|bull|calf)\s+(?:just|gave|is\s+not))/i.test(
        trimmed
      );

    if (
      (memory.pendingClarification === 'mosquito_intent' ||
        memory.pendingClarification === 'turmeric_intent' ||
        memory.pendingClarification === 'broad_symptom' ||
        memory.pendingClarification === 'photo_followup') &&
      trimmed.split(/\s+/).length <= 14 &&
      !asksAboutBook &&
      !isStandaloneNewQuestion
    ) {
      return {
        intent: 'FOLLOW_UP',
        followUpSubType: 'clarify_answer',
        isTopicSwitch: false,
        hasMissingPriorContext: false,
      };
    }
  }

  // 7. Ambiguous / Clarification Triggers (BEFORE running full health disease match!)
  // Case A: "Aloe vera for milk" or "What if I use aloe vera for milk?" without specifying yield vs problem
  if (
    mentionedIngredients.includes('aloe_vera') &&
    recognizedConcepts.includes('milk_general') &&
    !recognizedConcepts.includes('milk_yield_increase') &&
    !recognizedConcepts.includes('udder_swelling')
  ) {
    return {
      intent: 'CLARIFICATION',
      clarificationSubType: 'milk_aloe_ambiguous',
      targetIngredient: 'aloe_vera',
      isTopicSwitch: memory.activeChunks.length > 0,
      hasMissingPriorContext: false,
    };
  }

  // Case B: Ambiguous standalone ingredient for cow ("Turmeric for my cow.") — NOT asking "Tell me about turmeric"
  if (
    mentionedIngredients.length === 1 &&
    recognizedConcepts.length === 0 &&
    !asksAboutBook &&
    !/tell\s+me\s+about|what\s+does|use\s+of/i.test(trimmed) &&
    wordCount <= 6
  ) {
    return {
      intent: 'CLARIFICATION',
      clarificationSubType: 'turmeric_ambiguous',
      targetIngredient: mentionedIngredients[0],
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }

  // Case C: Bare / misspelled "Mousquitos." or "Macchar." (1-2 word vague input) vs "Macchar problem in Goshala."
  if (recognizedConcepts.includes('mosquitoes')) {
    if (wordCount <= 2) {
      return {
        intent: 'CLARIFICATION',
        clarificationSubType: 'mosquito_short_ambiguous',
        isTopicSwitch: memory.activeChunks.length > 0,
        hasMissingPriorContext: false,
      };
    }
    return {
      intent: 'CLARIFICATION',
      clarificationSubType: 'mosquito_goshala',
      isTopicSwitch: memory.activeChunks.length > 0,
      hasMissingPriorContext: false,
    };
  }

  // 8. Explicit Book Questions ("What does Go Sanjeevani say about turmeric?", "Explain section 3.8.11", "Tell me about turmeric", or negative/unsupported remedy request)
  if (
    explicitSectionCode ||
    asksAboutBook ||
    (mentionedIngredients.length > 0 &&
      recognizedConcepts.length === 0 &&
      /(tell\s+me\s+about|what\s+is\s+the\s+use|benefit|uses\s+of|గురించి|उपयोग|बारे\s*में)/i.test(trimmed))
  ) {
    return {
      intent: 'BOOK_QUESTION',
      targetIngredient: mentionedIngredients[0],
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }

  // 9. Health Questions (incomplete eating-less / broad symptoms ask clarification; concrete symptoms run RAG)
  if (
    recognizedConcepts.includes('reduced_appetite') &&
    !recognizedConcepts.includes('bloat') &&
    !recognizedConcepts.includes('fever') &&
    !recognizedConcepts.includes('diarrhoea') &&
    !recognizedConcepts.includes('rumination_loss') &&
    !memory.providedDetails.duration &&
    !memory.providedDetails.rumination &&
    wordCount <= 10
  ) {
    return {
      intent: 'HEALTH_QUESTION',
      clarificationSubType: 'appetite_incomplete',
      isTopicSwitch: true,
      hasMissingPriorContext: false,
    };
  }

  return {
    intent: 'HEALTH_QUESTION',
    isTopicSwitch: isTopicSwitchCue || recognizedConcepts.length > 0,
    hasMissingPriorContext: false,
  };
}
