import { TriageEvaluation } from '../types';

interface EmergencyPattern {
  name: string;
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
    name: "Acute Bloat / Asphyxiation Risk",
    regex: /(తీవ్రమైన\s*కడుపు\s*ఉబ్బరం|కడుపు\s*ఉబ్బరంతో\s*బాధ|కడుపు\s*ఉబ్బరం.*(రొప్పు|శ్వాస|ఆయాసం)|రొప్పు|నాలుక\s*బయటకు|శ్వాస\s*తీసుకోలే|(अत्यधिक|तेज|बहुत|गंभीर)\s*पेट\s*फूल|पेट.*फूल.*(सांस|तड़प|दिक्कत|तकलीफ)|सांस\s*लेने\s*में\s*(दिक्कत|तकलीफ)|bloat.*gasp|severe\s*bloat|tympany|unable\s*to\s*breathe|distended\s*flank)/i,
    title: {
      en: "CRITICAL: Severe Bloat & Breathing Distress Detected",
      te: "తీవ్రమైన కడుపు ఉబ్బరం & శ్వాస ఆడకపోవడం (ప్రాణాపాయం)",
      hi: "अत्यंत गंभीर: पेट फूलना और सांस लेने में भारी तकलीफ"
    },
    action: {
      en: "Risk of asphyxiation from rumen pressure! Do NOT force-feed any liquids. Keep cow standing. Call an emergency veterinarian immediately for cannula/trocar relief.",
      te: "కడుపులోని గ్యాస్ ఊపిరితిత్తులపై ఒత్తిడి తేవడం ప్రాణాంతకం! బలవంతంగా ద్రవాలు తాగించకండి. పశువును నిలబెట్టి ఉంచండి. వెంటనే ట్రోకార్ కాన్యులా చికిత్స కోసం పశువైద్యుడిని పిలవండి.",
      hi: "गैस के दबाव से दम घुटने का खतरा! जबरन कोई तरल पदार्थ न पिलाएं। पशु को खड़ा रखें और तत्काल पशु चिकित्सक को बुलाएं।"
    }
  },
  {
    name: "Dystocia & Calving Crisis / Prolapse",
    regex: /(ఈనడంలో\s*కష్టం|దూడ\s*ఇరుక్కు|గర్భాశయం\s*బయటకు|మాయ\s*రాలేదు|प्रसव\s*पीड़ा|बच्चा\s*फंस|गर्भाशय\s*बाहर|prolapse|calving\s*stuck|dystocia|calf\s*stuck|placenta\s*retention)/i,
    title: {
      en: "URGENT: Calving Complication / Uterine Prolapse",
      te: "అత్యవసరం: ఈనడంలో తీవ్ర సమస్య / గర్భాశయ జారడం",
      hi: "अति आवश्यक: प्रसव में गंभीर बाधा / गर्भाशय बाहर आना"
    },
    action: {
      en: "Manual pulling by untrained persons can rupture the uterus. If organ is protruding, keep it moist and clean with a wet cotton towel. Summon a veterinarian right now.",
      te: "శిక్షణ లేకుండా దూడను లాగడం లేదా గర్భాశయాన్ని లోపలికి నెట్టడం తల్లి పశువుకు ప్రాణాంతకం. అవయవం బయటకు వస్తే శుభ్రమైన తడి గుడ్డతో కప్పి ఉంచండి. వెంటనే వైద్యుడిని పిలవండి.",
      hi: "बिना प्रशिक्षण के खींचने पर गर्भाशय फटने का खतरा है। यदि अंग बाहर है तो उसे साफ गीले कपड़े से ढकें और तुरंत डॉक्टर को बुलाएं।"
    }
  },
  {
    name: "Suspected Anthrax / Sudden Bleeding",
    regex: /(ముక్కు\s*నుండి\s*రక్తం|నోటి\s*నుండి\s*రక్తం|అకస్మాత్తుగా\s*మరణం|नाक\s*से\s*खून|मुंह\s*से\s*खून|खून\s*का\s*बहाव|bleeding\s*from\s*(nose|mouth|orifice)|sudden\s*death|anthrax)/i,
    title: {
      en: "HIGH ALERT: Suspected Anthrax / Uncontrolled Bleeding",
      te: "హై అలర్ట్: తీవ్ర రక్తస్రావం / ఆంత్రాక్స్ అనుమానం",
      hi: "हाई अलर्ट: अचानक खून बहना / एंथ्रेक्स का संदेह"
    },
    action: {
      en: "Anthrax is a fatal zoonotic disease transmissible to humans! Do NOT open or cut the carcass. Isolate immediately and inform government veterinary authorities.",
      te: "ఆంత్రాక్స్ ప్రాణాంతకమైన అంటువ్యాధి, మనుషులకు కూడా సోకుతుంది! చర్మం కోయడం లేదా కళేబరాన్ని తెరవడం చేయవద్దు. వెంటనే పశుసంవర్ధక శాఖ అధికారులకు సమాచారం ఇవ్వండి.",
      hi: "एंथ्रेक्स एक बेहद खतरनाक संक्रामक रोग है जो इंसानों में भी फैल सकता है! मृत शरीर को न छुएं न चीरें। तुरंत पशुपालन विभाग को सूचित करें।"
    }
  },
  {
    name: "Acute High Fever with Frothing (HS / Galghotu / FMD)",
    regex: /(తీవ్ర\s*జ్వరం|గొంతు\s*వాపు|నురుగు\s*కారడం|తేలికగా\s*శ్వాస|गलाघोंटू|मुंह\s*से\s*झाग|105|106|galghotu|froth.*mouth|heavy\s*salivation|swollen\s*throat)/i,
    title: {
      en: "DANGER: Suspected Haemorrhagic Septicaemia (HS) or High Fever",
      te: "ప్రమాదం: గొంతువాపు వ్యాధి (గలఘోటు) లేదా తీవ్ర జ్వరం",
      hi: "खतरा: गलाघोंटू (HS) या अत्यधिक तेज बुखार"
    },
    action: {
      en: "Swelling in the throat can choke the animal within hours. Isolate from healthy herd. Needs urgent injectable veterinary antibiotics and anti-inflammatories.",
      te: "గొంతు వాపు వలన కొన్ని గంటల్లోనే శ్వాస ఆడక పశువు మరణించే ప్రమాదం ఉంది. మంద నుండి వేరు చేయండి. వెంటనే పశువైద్యుడి చేత ఇంజెక్షన్లు ఇప్పించాలి.",
      hi: "गले की सूजन से कुछ ही घंटों में दम घुट सकता है। बीमार पशु को बाकी पशुओं से अलग करें और तुरंत पशु चिकित्सक से इंजेक्शन लगवाएं।"
    }
  }
];

export function evaluateTriage(queryText: string): TriageEvaluation {
  if (!queryText || queryText.trim().length === 0) {
    return {
      isEmergency: false,
      urgencyLevel: 'safe',
      matchedKeywords: [],
      emergencyTitle: { en: '', te: '', hi: '' },
      recommendedAction: { en: '', te: '', hi: '' },
      hotline: '1962'
    };
  }

  for (const pattern of EMERGENCY_PATTERNS) {
    if (pattern.regex.test(queryText)) {
      return {
        isEmergency: true,
        urgencyLevel: 'emergency',
        matchedKeywords: [pattern.name],
        emergencyTitle: pattern.title,
        recommendedAction: pattern.action,
        hotline: '1962'
      };
    }
  }

  return {
    isEmergency: false,
    urgencyLevel: 'safe',
    matchedKeywords: [],
    emergencyTitle: { en: '', te: '', hi: '' },
    recommendedAction: { en: '', te: '', hi: '' },
    hotline: '1962'
  };
}
