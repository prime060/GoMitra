import { TriageEvaluation } from '../types';

interface EmergencyPattern {
  name: string;
  sectionRef: string;
  regex: RegExp;
  title: {
    en: string;
    te: string;
    hi: string;
  };
  action: {
    en: string;
    te: string;
    hi: string;
  };
}

const EMERGENCY_PATTERNS: EmergencyPattern[] = [
  {
    name: 'Human Danger — Aggressive / Charging / Attacking Cattle or Bull',
    sectionRef: 'HSA Bull Safety / India ERSS 112',
    regex: /(?:^|[^a-z])(?:angry|aggressive|charging|attacking|trying\s+to\s+attack|chasing|violent|dangerous\s+bull|control\s+angry\s+bull|gussa|gusse|kovama|kovam|kopam|kopanga|rokham|bhadka)(?:[^a-z]|$)|కోపం|దాడి|గుస్సా|गुस्सा|हमला|आक्रामक|கோவம்|கோபம்|ಕೋಪ/i,
    title: {
      en: 'HUMAN DANGER: Aggressive / Charging Animal — Protect People First (Call 112)',
      te: 'మానవ భద్రతా హెచ్చరిక: కోపంతో ఉన్న / దాడి చేస్తున్న పశువు — ముందుగా మనుషుల రక్షణ (112)',
      hi: 'मानव सुरक्षा चेतावनी: गुस्से में / हमलावर पशु — पहले लोगों की सुरक्षा (112)',
    },
    action: {
      en: 'If anyone is still at risk, get behind a secure barrier and keep bystanders away. Do not try to catch, tie, sedate, or restrain the animal yourself. In India call **112** if people are in immediate danger. Get a trained cattle handler.\n\nIs anyone within reach of the animal right now?',
      te: 'ఎవరైనా ప్రమాదంలో ఉంటే వెంటనే సురక్షిత అడ్డంకి వెనుకకు వెళ్ళి, చుట్టుపక్కల వారిని దూరంగా ఉంచండి. మీరే పట్టుకోవడం, కట్టడం లేదా అదుపు చేయడానికి ప్రయత్నించకండి. తక్షణ ప్రమాదం ఉంటే భారతదేశంలో **112** కు కాల్ చేయండి. శిక్షణ పొందిన పశు నిర్వహణ నిపుణుల సహాయం తీసుకోండి.\n\nఇప్పుడు ఎవరైనా పశువు దగ్గర ఉన్నారా?',
      hi: 'यदि कोई खतरे में है, तो तुरंत सुरक्षित अवरोध (दीवार/बाड़) के पीछे जाएं और लोगों को दूर रखें। खुद से पशु को पकड़ने, बांधने या काबू करने की कोशिश न करें। तत्काल खतरे में भारत में **112** पर कॉल करें। प्रशिक्षित पशु हैंडलर की मदद लें।\n\nक्या अभी कोई व्यक्ति पशु की पहुंच में है?',
    },
  },
  {
    name: 'Faulty Drenching / Aspiration Choking',
    sectionRef: 'Care Reference Sec 3.2.01, p. 75',
    regex: /(పొలమార|కొరబోవ|ద్రవం.*ఊపిరితిత్తు|पिलाते.*फेफड़|गलत.*पिलाने|faulty\s*drench|choking.*drench|liquid\s*entered\s*lungs|aspiration)/i,
    title: {
      en: 'CRITICAL: Faulty Drenching / Aspiration Emergency (Sec 3.2.01, p. 75)',
      te: 'అత్యవసరం: పొలమారటం / ఊపిరితిత్తుల్లోకి ద్రవం చేరుట (విభాగం 3.2.01, పేజీ 75)',
      hi: 'अत्यंत गंभीर: फेफड़ों में तरल जाने की आपात स्थिति (अनुभाग 3.2.01, पृष्ठ 75)',
    },
    action: {
      en: 'STOP drenching any liquid immediately! Lower the head, gently move the tongue inside the mouth, keep the cow still (do NOT walk/run her), do NOT give I/V fluids (Tables 17/18), and call a veterinarian immediately (1962).',
      te: 'ద్రవ పదార్థాలు త్రాగించటం వెంటనే ఆపివేయండి! తల క్రిందకు దించి నాలుకను ఆడించండి. పశువును నడిపించకండి లేదా పరుగెత్తించకండి. రక్తంలోకి I/V ఫ్లూయిడ్స్ ఇవ్వవద్దు. వెంటనే పశువైద్యుడిని పిలవండి (1962).',
      hi: 'तुरंत तरल पिलाना बंद करें! सिर नीचे झुकाकर जीभ को हल्के से हिलाएं। गाय को चलाएं या दौड़ाएं नहीं और I/V फ्लूइड न दें। तुरंत पशु चिकित्सक को बुलाएं (1962)।',
    },
  },
  {
    name: 'Acute Bloat / Asphyxiation Risk',
    sectionRef: 'Care Reference Sec 3.1.09, pp. 60–62',
    regex: /(తీవ్రమైన\s*కడుపు\s*ఉబ్బరం|కడుపు\s*ఉబ్బరంతో\s*బాధ|కడుపు\s*ఉబ్బరం.*(రొప్పు|శ్వాస|ఆయాసం|నురుగు|నాలుక)|రొప్పు.*నాలుక|నాలుక\s*బయటకు|శ్వాస\s*తీసుకోలే|ఊపిరి\s*ఆడట్లే|(अत्यधिक|तेज|बहुत|गंभीर)\s*पेट\s*फूल|पेट.*फूल.*(सांस|तड़प|दिक्कत|तकलीफ|झाग)|सांस\s*लेने\s*में\s*(दिक्कत|तकलीफ|कठिनाई)|bloat.*gasp|severe\s*bloat|frothy\s*bloat|tympany.*breath|unable\s*to\s*breathe|difficulty\s*breathing|cannot\s*breathe|can'?t\s*breathe|hard\s*to\s*breathe|gasping\s+for\s+air|distended\s*flank)/i,
    title: {
      en: 'CRITICAL: Severe Bloat & Breathing Distress (Sec 3.1.09, pp. 60–62)',
      te: 'తీవ్రమైన కడుపు ఉబ్బరం & శ్వాస ఆడకపోవడం (విభాగం 3.1.09, పేజీలు 60–62)',
      hi: 'अत्यंत गंभीर: पेट फूलना और सांस लेने में भारी तकलीफ (अनुभाग 3.1.09, पृष्ठ 60–62)',
    },
    action: {
      en: 'Severe/frothy bloat with breathing distress is life-threatening! Do NOT force-feed liquids. Keep the cow standing and summon an emergency veterinarian immediately (1962) for Trocar & Cannula relief.',
      te: 'నురుగు లేదా తీవ్ర వాయువుతో కడుపు ఉబ్బరం ఊపిరాడనివ్వకుండా చేస్తుంది! బలవంతంగా ద్రవాలు పోయకండి. పశువును నిలబెట్టి ఉంచి వెంటనే ట్రొకార్ & కాన్యులా చికిత్స కోసం పశువైద్యుడిని పిలవండి (1962).',
      hi: 'झागदार या गंभीर पेट फूलने से दम घुटने का खतरा है! जबरन कोई तरल न पिलाएं। पशु को खड़ा रखें और ट्रोकार-कैनुला उपचार के लिए तत्काल पशु चिकित्सक को बुलाएं (1962)।',
    },
  },
  {
    name: 'Dystocia & Calving Crisis / Prolapse',
    sectionRef: 'Care Reference Sec 4.10.2 / 4.10.5, pp. 310–314',
    regex: /(ఈనడంలో\s*కష్టం|ఈనలేకపో|దూడ\s*ఇరుక్కు|గర్భాశయం\s*బయటకు|గర్భసంచి\s*బయట|మెయ్య\s*బయట|ఉమ్మనీరు.*రాలేదు|प्रसव\s*पीड़ा|प्रसव.*कठिन|बच्चा\s*फंस|गर्भाशय\s*बाहर|प्रोलैप्स|prolapse|calving\s*stuck|difficult\s*calving|dystocia|calf\s*stuck|water\s*bag.*not\s*deliver)/i,
    title: {
      en: 'URGENT: Calving Complication / Prolapse (Sec 4.10.2 / 4.10.5, pp. 310–314)',
      te: 'అత్యవసరం: ఈనడంలో తీవ్ర సమస్య / మెయ్య బయటకు రావడం (విభాగం 4.10.2 / 4.10.5)',
      hi: 'अति आवश्यक: प्रसव बाधा / गर्भाशय बाहर आना (अनुभाग 4.10.2 / 4.10.5)',
    },
    action: {
      en: 'Do NOT delay or allow untrained manual pulling (risk of fatal uterine tear). If uterus/vagina is protruding, protect it gently with a clean damp cloth without pushing roughly. Summon a veterinarian immediately (1962).',
      te: 'శిక్షణ లేకుండా దూడను బలవంతంగా లాగవద్దు — గర్భసంచి చిరిగిపోయే ప్రమాదం ఉంది. మెయ్య బయటకు వస్తే శుభ్రమైన తడి గుడ్డతో రక్షించి మొరటుగా లోపలికి నెట్టకుండా వెంటనే పశువైద్యుడిని పిలవండి (1962).',
      hi: 'बिना प्रशिक्षण के बछड़े को जोर से न खींचें (गर्भाशय फटने का खतरा)। यदि गर्भाशय बाहर आ गया है तो साफ गीले कपड़े से ढकें और तुरंत पशु चिकित्सक को बुलाएं (1962)।',
    },
  },
  {
    name: 'Suspected Anthrax / Unclotted Tarry Bleeding',
    sectionRef: 'Care Reference Sec 3.12.4, pp. 201–202',
    regex: /(ముక్కు\s*(నుండి|వెంట)\s*రక్తం|నోటి\s*నుండి\s*రక్తం|మలద్వారం.*రక్తం|అకస్మాత్తుగా\s*మరణం|తారు\s*రంగు.*రక్తం|नाक\s*से\s*खून|मुंह\s*से\s*खून|काला.*खून|अचानक\s*मृत्यु|tarry\s*blood|unclotted\s*blood|bleeding\s*from\s*(nose|mouth|orifice|anus)|sudden\s*death|anthrax)/i,
    title: {
      en: 'HIGH ALERT: Suspected Anthrax / Severe Orifice Bleeding (Sec 3.12.4, pp. 201–202)',
      te: 'హై అలర్ట్: తీవ్ర రక్తస్రావం / దొమ్మ (ఆంత్రాక్స్) అనుమానం (విభాగం 3.12.4, పేజీలు 201–202)',
      hi: 'हाई अलर्ट: अचानक काला खून बहना / एंथ्रेक्स संदेह (अनुभाग 3.12.4, पृष्ठ 201–202)',
    },
    action: {
      en: 'Anthrax is fatal and transmissible to humans! Do NOT touch bleeding orifices or cut/open any carcass under any circumstances. Isolate immediately and alert government veterinary authorities (1962).',
      te: 'ఆంత్రాక్స్ (దొమ్మ) పశువుల నుండి మనుషులకు కూడా సోకే ప్రాణాంతక వ్యాధి! కళేబరాన్ని కోయడం లేదా శవపరీక్ష ఎట్టి పరిస్థితులలోనూ చేయరాదు. వెంటనే పశుసంవర్ధక అధికారులకు మరియు 1962కు తెలియజేయండి.',
      hi: 'एंथ्रेक्स इंसानों में भी फैलने वाला घातक रोग है! किसी भी स्थिति में मृत शरीर को काटें या खोलें नहीं। तुरंत पशु चिकित्सा अधिकारियों और 1962 को सूचित करें।',
    },
  },
  {
    name: 'Acute High Fever with Throat Swelling / Frothing (HS)',
    sectionRef: 'Care Reference Sec 3.12.2, pp. 197–199',
    regex: /(గొంతు\s*వాపు|గురక\s*జబ్బు|గుటక\s*వేయలే|గొంతు.*శ్వాస|నురుగు\s*కార|गलाघोंटू|गले\s*में\s*सूजन|सांस.*घुरघुराहट|मुंह\s*से\s*झाग|\b(?:temp(?:erature)?|fever|bukhar|jwaram)\b.{0,12}\b10[5-8]\b|\b10[5-8](?:\.\d+)?\s*(?:°\s*f|deg(?:rees?)?\s*f|fever|fahrenheit)\b|galghotu|froth.*mouth|heavy\s*salivation|swollen\s*throat|haemorrhagic\s*septicaemia)/i,
    title: {
      en: 'DANGER: Suspected Haemorrhagic Septicaemia (HS) or Extreme Fever (Sec 3.12.2, pp. 197–199)',
      te: 'ప్రమాదం: గొంతువాపు వ్యాధి (HS) లేదా తీవ్ర జ్వరం (విభాగం 3.12.2, పేజీలు 197–199)',
      hi: 'खतरा: गलाघोंटू (HS) या अत्यधिक तेज बुखार (अनुभाग 3.12.2, पृष्ठ 197–199)',
    },
    action: {
      en: 'Throat swelling can choke the cow within hours. Do NOT pour any medicine or liquid down the mouth (p. 199 warning). Isolate from herd and call an emergency vet immediately (1962) for injections.',
      te: 'గొంతు వాపు వల్ల శ్వాస ఆడక ఆకస్మిక మరణం సంభవించవచ్చు. నోటి ద్వారా ఏ విధమైన మందులూ త్రాగించవద్దు (పేజీ 199 హెచ్చరిక). మంద నుండి వేరు చేసి వెంటనే 1962 / పశువైద్యుడిని పిలవండి.',
      hi: 'गले की सूजन से कुछ घंटों में दम घुट सकता है। मुंह से कोई भी दवा न पिलाएं (पृष्ठ 199 चेतावनी)। गाय को अलग कर तुरंत पशु चिकित्सक (1962) को बुलाएं।',
    },
  },
  {
    name: 'Collapse, Inability to Stand, Snake Bite or Acute Poisoning',
    sectionRef: 'Care Reference Sec 3.14.3 / 3.14.14 / 4.11.1',
    regex: /(లేవలేకపో|లేవడం\s*లేదు|లేవట్లేదు|నిలబడలేకపో|పడిపోయింది|పాము\s*కాటు|త్రాచుపాము|విషం\s*తిన్నది|లేత\s*జొన్న.*తూలి|ఖड़ी\s*नहीं|खड़ा\s*नहीं|उठ\s*नहीं\s*र|गिर\s*गई|सांप\s*ने\s*काटा|सर्पदंश|जहर|cannot\s*stand|can'?t\s*stand|not\s*standing|won'?t\s*stand|not\s*getting\s*up|collapsed|unable\s*to\s*stand|unable\s*to\s*rise|levatledu|levadam\s*ledu|khada\s*nahi|khadi\s*nahi|uth\s*nahi|ezhunthirikka|eluttilla|snake\s*bite|heavy\s*bleeding|severe\s*bleeding|cyanide|wilted\s*jowar|pesticide.*(?:ate|eat|drank|ingest)|poison(?:ed|ing))/i,
    title: {
      en: 'EMERGENCY: Collapse / Inability to Stand / Venom or Acute Poisoning',
      te: 'అత్యవసరం: పశువు లేవలేకపోవడం / పాము కాటు / తీవ్ర విషప్రభావం',
      hi: 'आपातकाल: पशु का न उठ पाना / सर्पदंश / गंभीर विषाक्तता',
    },
    action: {
      en: 'Immediate life-threatening emergency! Do NOT force liquids into an unconscious or collapsed animal. For snake bite, tie a firm ligature above the wound. Call an emergency veterinarian (1962) immediately.',
      te: 'ఇది ప్రాణాపాయ అత్యవసర పరిస్థితి! స్పృహ తప్పిన లేదా నిలబడలేని పశువుకు నోటి ద్వారా ద్రవాలు పోయవద్దు. పాము కాటు అయితే కాటుకు పైభాగంలో గట్టి కట్టు కట్టి వెంటనే 1962 / పశువైద్యుడిని పిలవండి.',
      hi: 'यह जानलेवा आपात स्थिति है! बेहोश या गिरे हुए पशु को मुंह से कुछ न पिलाएं। सर्पदंश में घाव के ऊपर पट्टी बांधें और तुरंत पशु चिकित्सक (1962) को बुलाएं।',
    },
  },
];

export function evaluateTriage(queryText: string): TriageEvaluation {
  if (!queryText || queryText.trim().length === 0) {
    return {
      isEmergency: false,
      urgencyLevel: 'safe',
      matchedKeywords: [],
      emergencyTitle: { en: '', te: '', hi: '' },
      recommendedAction: { en: '', te: '', hi: '' },
      hotline: '1962',
    };
  }

  // Strip negated safety phrases so "no difficulty breathing", "not aggressive", "standing now" do NOT falsely trigger emergencies
  const stripped = queryText
    .replace(/\b(no|without|not|isn'?t|wasn'?t|not\s+currently|no\s+longer)\s+(?:any\s+)?(?:difficulty\s+breathing|labou?red\s+breathing|heavy\s+breathing|gasping|aggressive|angry|charging|attacking|bleeding|severe\s+bloat|unable\s+to\s+stand)\b/gi, ' ')
    .replace(/\b(?:is|now|can)\s+(?:standing|walking)(?:\s+(?:normally|again|now))?\b/gi, ' ');

  for (const pattern of EMERGENCY_PATTERNS) {
    if (pattern.regex.test(stripped)) {
      const isHuman = pattern.name.startsWith('Human Danger');
      return {
        isEmergency: true,
        urgencyLevel: 'emergency',
        matchedKeywords: [pattern.name, pattern.sectionRef],
        emergencyTitle: pattern.title,
        recommendedAction: pattern.action,
        hotline: isHuman ? '112' : '1962',
      };
    }
  }

  return {
    isEmergency: false,
    urgencyLevel: 'safe',
    matchedKeywords: [],
    emergencyTitle: { en: '', te: '', hi: '' },
    recommendedAction: { en: '', te: '', hi: '' },
    hotline: '1962',
  };
}
