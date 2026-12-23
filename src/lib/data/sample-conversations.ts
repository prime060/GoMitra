import { ConversationHistorySession } from '../types';

export const SAMPLE_CONVERSATION_HISTORY: ConversationHistorySession[] = [
  {
    id: "session-1",
    title_en: "Mild bloat inquiry for 4yo Ongole cow",
    title_te: "4 ఏళ్ల ఒంగోలు ఆవు కడుపుబ్బరం సలహా",
    title_hi: "4 वर्षीय ओंगोल गाय के पेट फूलने पर परामर्श",
    date_label: "Yesterday, 4:30 PM",
    date_label_te: "నిన్న, సాయంత్రం 4:30",
    date_label_hi: "कल, शाम 4:30 बजे",
    symptoms: ["కడుపు ఉబ్బరం", "నెమరు మందగించడం"],
    resolved_book_page: 60,
    was_emergency: false,
    messages_count: 4
  },
  {
    id: "session-2",
    title_en: "Natural neem tick wash preparation",
    title_te: "వేప కషాయం తయారీ విధానం",
    title_hi: "नीम के काढ़े से चीचड़ धोने की विधि",
    date_label: "Nov 10, 2026",
    date_label_te: "నవంబర్ 10, 2026",
    date_label_hi: "10 नवंबर, 2026",
    symptoms: ["గోమార్లు", "చర్మ దురద"],
    resolved_book_page: 171,
    was_emergency: false,
    messages_count: 6
  },
  {
    id: "session-3",
    title_en: "Lactation booster with sprouted fenugreek",
    title_te: "పాల ఉత్పత్తి పెరుగుదలకు మెంతుల దాణా",
    title_hi: "अंकुरित मेथी से प्राकृतिक दूध बढ़ाने का मिश्रण",
    date_label: "Nov 08, 2026",
    date_label_te: "నవంబర్ 08, 2026",
    date_label_hi: "08 नवंबर, 2026",
    symptoms: ["పాల తగ్గుదల", "బలహీనత"],
    resolved_book_page: 335,
    was_emergency: false,
    messages_count: 3
  },
  {
    id: "session-4",
    title_en: "Emergency breathing distress check (Vet 1962 triggered)",
    title_te: "తీవ్ర శ్వాస సమస్య - 1962 కు సిఫార్సు చేయబడింది",
    title_hi: "गंभीर सांस संकट जांच (1962 आपातकाल सक्रिय)",
    date_label: "Nov 02, 2026",
    date_label_te: "నవంబర్ 02, 2026",
    date_label_hi: "02 नवंबर, 2026",
    symptoms: ["తీవ్ర శ్వాస కష్టం", "నాలుక బయటకు రావడం"],
    was_emergency: true,
    messages_count: 2
  }
];
