import { SupportedLanguage } from '../types';

export const translations = {
  en: {
    appTitle: "GoMitra",
    appSubtitle: "Cattle Healthcare Grounded in Go Sanjeevani",
    disclaimer: "Educational reference only. Not a substitute for a registered veterinary doctor.",
    emergencyHotline: "Pashu Arogya Seva Hotline: 1962",
    callVet: "Call Emergency Vet (1962)",
    
    // Navigation
    nav: {
      home: "Home",
      surabhi: "Surabhi AI",
      cows: "My Cows",
      library: "Go Sanjeevani",
      nutrition: "Nutrition",
      community: "Community",
      calendar: "Calendar",
      search: "Search",
      admin: "Review & Audit"
    },

    // Common Actions
    actions: {
      voiceInput: "Tap to Speak",
      listening: "Listening...",
      stopListening: "Stop",
      audioListen: "Listen Aloud",
      playingAudio: "Playing...",
      stopAudio: "Stop Audio",
      uploadPhoto: "Upload Photo",
      save: "Save",
      cancel: "Cancel",
      addCow: "Add New Cow",
      viewDetails: "View Details",
      askSurabhi: "Ask Surabhi",
      offlineMode: "Offline Mode Active",
      onlineMode: "Back Online",
      sourceCitation: "Verified Reference",
      verifiedBadge: "Verified by Veterinary Expert",
      unverifiedCommunityBadge: "Farmer Experience - Unverified Post"
    },

    // Module 1: Surabhi AI
    surabhi: {
      welcomeTitle: "Namaste! I am Surabhi.",
      welcomeSubtitle: "Ask cow health questions grounded strictly in the sacred knowledge of Go Sanjeevani.",
      placeholder: "Describe symptoms (e.g., mild bloat, tick wash, milk drop)...",
      quickSymptomsTitle: "Common Quick Inquiries:",
      symptoms: {
        bloat: "Mild Indigestion & Gas",
        ticks: "Ticks & Lice Wash",
        milk: "Natural Milk Booster",
        wound: "Minor Skin Cuts"
      },
      warningTitle: "VETERINARY EMERGENCY DETECTED",
      warningBody: "This symptom is acute and life-threatening. Do not attempt home remedies. Summon a veterinarian immediately.",
      refusalText: "Go Sanjeevani does not contain verified treatment for this specific condition. Please consult your local veterinarian immediately.",
      photoDisclaimer: "AI observation only. Photographs cannot diagnose internal cattle illnesses. Consult your veterinary officer."
    },

    // Module 2: My Cows
    cows: {
      title: "My Cattle Herd",
      emptyState: "No cattle registered yet. Tap 'Add New Cow' to begin tracking health records.",
      tag: "Tag / ID",
      name: "Cow Name",
      species: "Species",
      breed: "Breed",
      lactation: "Lactation Status",
      addRecord: "Log Health Incident",
      vaccinationHistory: "Vaccination Schedule",
      recentIncidents: "Recent Care History"
    },

    // Module 3: Book Library
    library: {
      title: "Go Sanjeevani Digital Codex",
      subtitle: "Verified Traditional Ethnoveterinary Treatments",
      chapter: "Chapter",
      page: "Page",
      ingredients: "Required Ingredients",
      steps: "Preparation & Method",
      dosage: "Dosage & Route",
      contraindications: "Precautions & When to Stop",
      redFlags: "Critical Danger Signs"
    },

    // Module 4: Nutrition
    nutrition: {
      title: "Natural Nutrition & Ration Balance",
      subtitle: "Traditional seasonal feeding, galactagogues, and clean water guidelines",
      bodyWeight: "Estimated Cow Weight (kg)",
      milkYield: "Daily Milk Yield (Litres)",
      calculate: "Calculate Daily Ration",
      greenFodder: "Green Fodder Needed",
      dryFodder: "Dry Fodder (Straw/Hay)",
      concentrate: "Concentrate Feed",
      mineralMix: "Mineral Mixture & Salt"
    },

    // Module 5: Community
    community: {
      title: "Farmer Peer Community",
      subtitle: "Field practices, herbal experiences, and farmer discussions",
      warningNotice: "Notice: Community posts reflect individual farmer experiences and are NOT clinical veterinary advice.",
      newPost: "Share an Experience",
      upvote: "Helpful",
      comments: "Comments"
    },

    // Module 6: Calendar
    calendar: {
      title: "Health Calendar & Reminders",
      upcoming: "Upcoming Scheduled Care",
      addReminder: "Create Reminder",
      vaccinationDue: "Vaccination Due",
      dewormingDue: "Deworming Cycle",
      heatCycle: "Estrus / Heat Check"
    }
  },

  te: {
    appTitle: "గోమిత్ర",
    appSubtitle: "గో సంజీవని గ్రంథ ఆధారిత పశు ఆరోగ్య రక్షణ",
    disclaimer: "ఇది అవగాహన మరియు సాంప్రదాయ సంరక్షణ కొరకు మాత్రమే. నమోదిత పశువైద్యునికి ప్రత్యామ్నాయం కాదు.",
    emergencyHotline: "పశు ఆరోగ్య సేవ హెల్ప్‌లైన్: 1962",
    callVet: "అత్యవసర పశువైద్యునికి కాల్ చేయండి (1962)",

    nav: {
      home: "హోమ్",
      surabhi: "సురభి AI",
      cows: "నా ఆవులు",
      library: "గో సంజీవని",
      nutrition: "పోషకాహారం",
      community: "రైతు వేదిక",
      calendar: "క్యాలెండర్",
      search: "శోధన",
      admin: "పరిశీలన"
    },

    actions: {
      voiceInput: "మాట్లాడటానికి తాకండి",
      listening: "వింటోంది...",
      stopListening: "ఆపు",
      audioListen: "వినండి",
      playingAudio: "ప్లే అవుతోంది...",
      stopAudio: "ఆడియో ఆపు",
      uploadPhoto: "ఫోటో అప్‌లోడ్",
      save: "భద్రపరచు",
      cancel: "రద్దు",
      addCow: "కొత్త ఆవును చేర్చండి",
      viewDetails: "వివరాలు చూడండి",
      askSurabhi: "సురభిని అడగండి",
      offlineMode: "ఆఫ్‌లైన్ మోడ్ సక్రియం",
      onlineMode: "ఆన్‌లైన్‌లోకి వచ్చారు",
      sourceCitation: "గ్రంథ ప్రమాణం",
      verifiedBadge: "పశువైద్య నిపుణుడిచే ధృవీకరించబడింది",
      unverifiedCommunityBadge: "రైతు అనుభవం - ధృవీకరించబడని పోస్ట్"
    },

    surabhi: {
      welcomeTitle: "నమస్కారం! నేను సురభి.",
      welcomeSubtitle: "'గో సంజీవని' గ్రంథంలోని ప్రామాణిక సమాచారం ఆధారంగా మాత్రమే మీకు పశు సంరక్షణ సలహాలు అందిస్తాను.",
      placeholder: "లక్షణాలను మాట్లాడండి లేదా రాయండి (ఉదా: కడుపు ఉబ్బరం, పేలు, పాల తగ్గుదల)...",
      quickSymptomsTitle: "సాధారణ శోధనలు:",
      symptoms: {
        bloat: "కడుపు ఉబ్బరం & అజీర్తి",
        ticks: "గోమార్లు & పేల నివారణ",
        milk: "పాల ఉత్పత్తి పెరుగుదల",
        wound: "చిన్న చర్మ గాయాలు"
      },
      warningTitle: "అత్యవసర ప్రమాద హెచ్చరిక!",
      warningBody: "ఈ లక్షణం ప్రాణాంతకమైన అత్యవసర పరిస్థితిని సూచిస్తుంది. ఎట్టి పరిస్థితుల్లోనూ ఇంటి చిట్కాలు ప్రయత్నించవద్దు. వెంటనే పశువైద్యుడిని సంప్రదించండి.",
      refusalText: "ఈ సమస్యకు సంబంధించి 'గో సంజీవని' గ్రంథంలో ఎలాంటి చికిత్స నమోదు కాలేదు. దయచేసి వెంటనే మీ సమీప పశువైద్యుడిని సంప్రదించండి.",
      photoDisclaimer: "AI పరిశీలన మాత్రమే. ఫోటోల ద్వారా లోపలి వ్యాధులను నిర్ధారించలేము. మీ పశువైద్యునికి చూపించండి."
    },

    cows: {
      title: "నా పశువులు",
      emptyState: "ఇంకా పశువుల వివరాలు నమోదు కాలేదు. 'కొత్త ఆవును చేర్చండి' బటన్ నొక్కండి.",
      tag: "చెవి ట్యాగ్ / ఐడీ",
      name: "ఆవు పేరు",
      species: "జాతి రకం",
      breed: "జాతి (నల్ల/తెల్ల/నాటు)",
      lactation: "పాడి స్థితి",
      addRecord: "ఆరోగ్య వివరాలు నమోదు",
      vaccinationHistory: "టీకాల పట్టిక",
      recentIncidents: "ఇటీవలి చికిత్సలు"
    },

    library: {
      title: "గో సంజీవని గ్రంథ నిధి",
      subtitle: "ధృవీకరించబడిన సాంప్రదాయ మూలికా చికిత్సలు",
      chapter: "అధ్యాయం",
      page: "పేజీ",
      ingredients: "కావలసిన ఔషధ దినుసులు",
      steps: "తయారీ విధానం & పద్ధతి",
      dosage: "వాడవలసిన మోతాదు & సమయం",
      contraindications: "తీసుకోవాల్సిన జాగ్రత్తలు",
      redFlags: "ప్రమాద హెచ్చరిక లక్షణాలు"
    },

    nutrition: {
      title: "సహజ పోషకాహారం & దాణా కాలిక్యులేటర్",
      subtitle: "సాంప్రదాయ మేత మిశ్రమాలు, పాల వృద్ధి మరియు తాగునీటి మార్గదర్శకాలు",
      bodyWeight: "పశువు సుమారు బరువు (కిలోలు)",
      milkYield: "రోజువారీ పాల దిగుబడి (లీటర్లు)",
      calculate: "దాణా లెక్కించండి",
      greenFodder: "పచ్చి మేత",
      dryFodder: "ఎండు మేత (గడ్డి)",
      concentrate: "దాణా మిశ్రమం",
      mineralMix: "ఖనిజ లవణాలు & ఉప్పు"
    },

    community: {
      title: "రైతు వేదిక & అనుభవాలు",
      subtitle: "రైతుల ప్రత్యక్ష అనుభవాలు, పశు సంరక్షణ పద్ధతుల చర్చ",
      warningNotice: "గమనిక: రైతు వేదికలోని పోస్ట్‌లు తోటి రైతుల వ్యక్తిగత అభిప్రాయాలు మాత్రమే. ఇవి అధికారిక పశువైద్య సూచనలు కావు.",
      newPost: "మీ అనుభవాన్ని పంచుకోండి",
      upvote: "సహాయకరం",
      comments: "వ్యాఖ్యలు"
    },

    calendar: {
      title: "ఆరోగ్య క్యాలెండర్ & హెచ్చరికలు",
      upcoming: "రాబోయే ఆరోగ్య పనులు",
      addReminder: "రిమైండర్ పెట్టండి",
      vaccinationDue: "టీకా వేయవలసిన తేదీ",
      dewormingDue: "నట్టల నివారణ తేదీ",
      heatCycle: "ఎద కాలం పరిశీలన"
    }
  },

  hi: {
    appTitle: "गोमित्र",
    appSubtitle: "गो संजीवनी ग्रंथ आधारित पशु स्वास्थ्य संदर्भ",
    disclaimer: "यह केवल शैक्षिक और पारंपरिक देखभाल संदर्भ है। पंजीकृत पशु चिकित्सक का विकल्प नहीं है।",
    emergencyHotline: "पशु आरोग्य सेवा हेल्पलाइन: 1962",
    callVet: "आपातकालीन पशु चिकित्सक को कॉल करें (1962)",

    nav: {
      home: "होम",
      surabhi: "सुरभि AI",
      cows: "मेरी गायें",
      library: "गो संजीवनी",
      nutrition: "पोषण",
      community: "किसान मंच",
      calendar: "कैलेंडर",
      search: "खोज",
      admin: "समीक्षा"
    },

    actions: {
      voiceInput: "बोलने के लिए छुएं",
      listening: "सुन रहे हैं...",
      stopListening: "रोकें",
      audioListen: "सुनें",
      playingAudio: "चल रहा है...",
      stopAudio: "ऑडियो रोकें",
      uploadPhoto: "फोटो अपलोड",
      save: "सुरक्षित करें",
      cancel: "रद्द करें",
      addCow: "नई गाय जोड़ें",
      viewDetails: "विवरण देखें",
      askSurabhi: "सुरभि से पूछें",
      offlineMode: "ऑफलाइन मोड सक्रिय",
      onlineMode: "ऑनलाइन वापस आ गए",
      sourceCitation: "ग्रंथ प्रमाण",
      verifiedBadge: "पशु चिकित्सक द्वारा सत्यापित",
      unverifiedCommunityBadge: "किसान अनुभव - असत्यापित पोस्ट"
    },

    surabhi: {
      welcomeTitle: "नमस्ते! मैं सुरभि हूं।",
      welcomeSubtitle: "'गो संजीवनी' ग्रंथ के सत्यापित ज्ञान के आधार पर पशु स्वास्थ्य मार्गदर्शन प्राप्त करें।",
      placeholder: "लक्षण बोलें या लिखें (उदा. पेट फूलना, चीचड़, दूध घटना)...",
      quickSymptomsTitle: "सामान्य त्वरित प्रश्न:",
      symptoms: {
        bloat: "हल्की अपच और गैस",
        ticks: "चीचड़ और जूं रोकथाम",
        milk: "प्राकृतिक दूध वृद्धि",
        wound: "मामूली घाव"
      },
      warningTitle: "आपातकालीन चेतावनी!",
      warningBody: "यह लक्षण गंभीर और जानलेवा स्थिति दर्शाता है। घरेलू उपाय न करें। तुरंत पशु चिकित्सक से संपर्क करें।",
      refusalText: "इस स्थिति के लिए 'गो संजीवनी' ग्रंथ में कोई उपचार दर्ज नहीं है। कृपया तुरंत पशु चिकित्सक से परामर्श लें।",
      photoDisclaimer: "केवल AI अवलोकन। तस्वीरों से आंतरिक बीमारियों का निदान नहीं किया जा सकता। पशु चिकित्सक को दिखाएं।"
    },

    cows: {
      title: "मेरी गायें और पशुधन",
      emptyState: "अभी कोई पशु पंजीकृत नहीं है। 'नई गाय जोड़ें' पर टैप करें।",
      tag: "टैग / पहचान संख्या",
      name: "गाय का नाम",
      species: "प्रजाति",
      breed: "नस्ल",
      lactation: "दुग्ध अवस्था",
      addRecord: "स्वास्थ्य घटना दर्ज करें",
      vaccinationHistory: "टीकाकरण सूची",
      recentIncidents: "हालिया उपचार"
    },

    library: {
      title: "गो संजीवनी ग्रंथ भंडार",
      subtitle: "सत्यापित पारंपरिक पारंपरिक पशु चिकित्सा उपचार",
      chapter: "अध्याय",
      page: "पृष्ठ",
      ingredients: "आवश्यक औषधीय सामग्री",
      steps: "बनाने की विधि",
      dosage: "मात्रा और देने का तरीका",
      contraindications: "सावधानियां",
      redFlags: "खतरे के लक्षण"
    },

    nutrition: {
      title: "प्राकृतिक पोषण और चारा गणक",
      subtitle: "पारंपरिक चारा मिश्रण, दूध वृद्धि और जल प्रबंधन निर्देश",
      bodyWeight: "अनुमानित वजन (किग्रा)",
      milkYield: "दैनिक दूध उत्पादन (लीटर)",
      calculate: "दैनिक चारा गणना",
      greenFodder: "हरा चारा",
      dryFodder: "सूखा चारा (भूसा)",
      concentrate: "दाना मिश्रण",
      mineralMix: "खनिज मिश्रण और नमक"
    },

    community: {
      title: "किसान मंच और अनुभव",
      subtitle: "किसानों के प्रत्यक्ष अनुभव और चर्चा",
      warningNotice: "सूचना: किसान मंच की पोस्ट किसानों के व्यक्तिगत अनुभव हैं और नैदानिक पशु चिकित्सा सलाह नहीं हैं।",
      newPost: "अनुभव साझा करें",
      upvote: "सहायक",
      comments: "टिप्पणियां"
    },

    calendar: {
      title: "स्वास्थ्य कैलेंडर और अनुस्मारक",
      upcoming: "आगामी देखभाल कार्यक्रम",
      addReminder: "अनुस्मारक जोड़ें",
      vaccinationDue: "टीकाकरण तिथि",
      dewormingDue: "कृमिनाशक तिथि",
      heatCycle: "मद चक्र जांच"
    }
  }
};

export function getTranslation(lang: SupportedLanguage = 'en') {
  return translations[lang] || translations.en;
}
