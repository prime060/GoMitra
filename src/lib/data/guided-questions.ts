import { GuidedQuestionStep } from '../types';

export const GUIDED_QUESTION_STEPS: GuidedQuestionStep[] = [
  {
    id: "step-1",
    question_en: "Which part or symptom are you observing in your cow?",
    question_te: "మీ పశువులో ఏ భాగానికి లేదా సమస్యకు సంబంధించిన లక్షణం కనిపిస్తోంది?",
    question_hi: "आप अपनी गाय में किस हिस्से या समस्या से संबंधित लक्षण देख रहे हैं?",
    icon: "🐄",
    options: [
      {
        id: "opt-stomach",
        label_en: "Stomach & Digestion",
        label_te: "కడుపు & జీర్ణవ్యవస్థ (ఉబ్బరం, నెమరు లేకపోవడం)",
        label_hi: "पेट और पाचन (गैस, जुगाली बंद होना)",
        query_text: "mild bloat and reduced rumination",
        query_text_en: "mild bloat and reduced rumination",
        query_text_te: "కడుపు కొద్దిగా ఉబ్బడం మరియు నెమరు వేయడం తగ్గింది",
        query_text_hi: "पेट में हल्का फुलाव और जुगाली कम हो गई है"
      },
      {
        id: "opt-skin",
        label_en: "Skin & Coat Parasites",
        label_te: "చర్మం & బాహ్య పరాన్నజీవులు (గోమార్లు, పేలు, దురద)",
        label_hi: "त्वचा और परजीवी (चीचड़, जूं, खुजली)",
        query_text: "ticks and lice skin wash",
        query_text_en: "ticks and lice skin wash",
        query_text_te: "పశువు ఒంటిపై గోమార్లు మరియు పేలు ఎక్కువగా ఉన్నాయి",
        query_text_hi: "गाय के शरीर पर चीचड़ और जूं अधिक हैं"
      },
      {
        id: "opt-udder",
        label_en: "Udder & Milk Yield",
        label_te: "పొదుగు & పాల దిగుబడి (సహజ పాల వృద్ధి)",
        label_hi: "थन और दूध उत्पादन (प्राकृतिक दूध वृद्धि)",
        query_text: "post-calving recovery and natural milk booster",
        query_text_en: "post-calving recovery and natural milk booster",
        query_text_te: "ఈనిన ఆవులో సహజంగా పాల ఉత్పత్తి పెంచడానికి సాంప్రదాయ విధానం",
        query_text_hi: "ब्यात के बाद गाय में प्राकृतिक रूप से दूध बढ़ाने की विधि"
      },
      {
        id: "opt-emergency-breathing",
        label_en: "Severe Gas & Breathing Distress ⚠️",
        label_te: "తీవ్రమైన కడుపుబ్బరం, రొప్పు మరియు శ్వాస కష్టం ⚠️",
        label_hi: "अत्यधिक पेट फूलना और सांस लेने में भारी तकलीफ ⚠️",
        query_text: "severe bloat unable to breathe",
        query_text_en: "severe bloat unable to breathe",
        query_text_te: "ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది",
        query_text_hi: "गाय का पेट बहुत फूल गया है, सांस लेने में दिक्कत हो रही है",
        is_emergency_trigger: true
      }
    ]
  }
];
