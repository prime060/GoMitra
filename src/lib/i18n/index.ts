import { SupportedLanguage } from '../types';

export const translations = {
  en: {
    appTitle: "GoMitra",
    appSubtitle: "Agricultural Cattle Healthcare Reference",
    bookTitle: "Go Sanjeevani",
    disclaimer: "Agricultural educational reference only. Not a substitute for a registered veterinary doctor.",
    emergencyHotline: "National Livestock Emergency: 1962",
    callVet: "Emergency Vet (1962)",
    sampleDataBadge: "Sample Reference Data",

    // Navigation
    nav: {
      home: "Home",
      surabhi: "Surabhi",
      cows: "My Cows",
      library: "Go Sanjeevani",
      nutrition: "Nutrition",
      community: "Community",
      calendar: "Reminders",
      search: "Search",
      admin: "Review & Audit"
    },

    // Common Actions
    actions: {
      voiceInput: "Tap to Speak",
      listening: "Listening carefully...",
      stopListening: "Stop",
      audioListen: "Listen Audio",
      playingAudio: "Reading Aloud...",
      stopAudio: "Stop Audio",
      uploadPhoto: "Camera / Photo",
      save: "Save Record",
      cancel: "Cancel",
      addCow: "Register Cow",
      viewDetails: "View Health File",
      askSurabhi: "Consult Surabhi",
      offlineMode: "Offline Resilience Active",
      onlineMode: "Connected to Server",
      sourceCitation: "Verified Reference",
      verifiedBadge: "Veterinary Verified",
      unverifiedCommunityBadge: "Community Case Observation (Not a Prescription)",
      searchPlaceholder: "Search book remedies, cows, feeds or cases...",
      guidedQuestions: "Guided Symptom Check",
      previousChats: "Previous Consultations"
    },

    // Module 1: Surabhi Assistant
    surabhi: {
      welcomeTitle: "Namaste! I am Surabhi.",
      welcomeSubtitle: "Ask cattle health questions grounded strictly in the verified knowledge of Go Sanjeevani.",
      placeholder: "Describe observed symptoms or tap microphone to speak...",
      quickSymptomsTitle: "Common Care Inquiries:",
      symptoms: {
        bloat: "Mild Indigestion & Gas",
        ticks: "Neem Tick & Lice Wash",
        milk: "Natural Milk Booster",
        wound: "Minor Skin Irritation"
      },
      warningTitle: "VETERINARY EMERGENCY DETECTED",
      warningBody: "This symptom is acute and life-threatening. Do not attempt home remedies. Summon an emergency veterinarian immediately.",
      refusalText: "Go Sanjeevani does not contain verified treatment for this specific condition. To protect your animal, consult a registered veterinarian immediately.",
      photoDisclaimer: "AI observation only. Photographs cannot diagnose internal medical illnesses. Consult your local veterinary officer.",
      emptyHistory: "No saved past consultations yet.",
      guidedTitle: "Step-by-Step Symptom Assistant"
    },

    // Module 2: My Cows
    cows: {
      title: "My Cattle Herd",
      emptyState: "No cattle registered yet. Tap 'Register Cow' to maintain individual animal health records.",
      tag: "Ear Tag / ID Number",
      name: "Cow Name",
      species: "Species Category",
      breed: "Breed",
      age: "Age (Years)",
      lactation: "Lactation Status",
      milkYield: "Daily Milk Yield (L)",
      vaccinationStatus: "Vaccination Status",
      medicalNotes: "Medical & Health Notes",
      addRecord: "Log Health Event",
      vaccinationHistory: "Vaccination Timeline",
      recentIncidents: "Health History Timeline"
    },

    // Module 3: Book Library
    library: {
      title: "Go Sanjeevani Knowledge Base",
      subtitle: "Verified Ethnoveterinary Treatments from the Telugu Treatise",
      chapter: "Chapter",
      page: "Page",
      ingredients: "Verified Ingredients",
      steps: "Preparation & Method",
      dosage: "Dosage & Administration",
      contraindications: "Precautions & When to Halt",
      redFlags: "Critical Danger Signs"
    },

    // Module 4: Nutrition
    nutrition: {
      title: "Natural Nutrition & Nutrient Charts",
      subtitle: "Balanced agricultural feeding, ingredient nutrient analysis and book citations",
      bodyWeight: "Cow Body Weight (kg)",
      milkYield: "Daily Milk Yield (Litres)",
      calculate: "Calculate Daily Ration",
      greenFodder: "Green Forage",
      dryFodder: "Dry Roughage",
      concentrate: "Concentrate Feed",
      mineralMix: "Minerals & Salt",
      ingredientsTitle: "Traditional Feed Ingredients & Nutrients",
      nutrientProfile: "Nutrient Profile",
      bookCitationLabel: "Go Sanjeevani Reference"
    },

    // Module 5: Community
    community: {
      title: "Farmer Case Studies & Experience",
      subtitle: "Field observations, traditional practices and recovery updates",
      warningNotice: "Community cases reflect individual farmer experiences and are NOT clinical veterinary prescriptions.",
      newPost: "Share a Case Study",
      upvote: "Helpful Case",
      recoveryTimeline: "Recovery Milestones",
      responsesTitle: "Community & Paravet Responses"
    },

    // Module 6: Calendar
    calendar: {
      title: "Health Calendar & Reminders",
      upcoming: "Upcoming Scheduled Interventions",
      addReminder: "Create Reminder",
      vaccinationDue: "Vaccination Schedule",
      dewormingDue: "Deworming Cycle",
      heatCycle: "Estrus (Heat) Check",
      filterAll: "All Events",
      filterPending: "Due Soon",
      filterCompleted: "Completed"
    }
  },

  te: {
    appTitle: "గోమిత్ర",
    appSubtitle: "గో సంజీవని గ్రంథ ఆధారిత పశు సంరక్షణ వేదిక",
    bookTitle: "గో సంజీవని",
    disclaimer: "ఇది అవగాహన మరియు సాంప్రదాయ సంరక్షణ కొరకు మాత్రమే. నమోదిత పశువైద్యునికి ప్రత్యామ్నాయం కాదు.",
    emergencyHotline: "జాతీయ పశు ఆరోగ్య సేవ హెల్ప్‌లైన్: 1962",
    callVet: "అత్యవసర పశువైద్యునికి కాల్ చేయండి (1962)",
    sampleDataBadge: "ప్రామాణిక నమూనా సమాచారం",

    nav: {
      home: "హోమ్",
      surabhi: "సురభి",
      cows: "నా ఆవులు",
      library: "గో సంజీవని",
      nutrition: "పోషకాహారం",
      community: "రైతు వేదిక",
      calendar: "రిమైండర్లు",
      search: "శోధన",
      admin: "పరిశీలన"
    },

    actions: {
      voiceInput: "మాట్లాడటానికి తాకండి",
      listening: "శ్రద్ధగా వింటోంది...",
      stopListening: "ఆపు",
      audioListen: "ఆడియో వినండి",
      playingAudio: "చదువుతోంది...",
      stopAudio: "ఆడియో ఆపు",
      uploadPhoto: "కెమెరా / ఫోటో",
      save: "భద్రపరచు",
      cancel: "రద్దు",
      addCow: "ఆవు నమోదు",
      viewDetails: "ఆరోగ్య పత్రం చూడండి",
      askSurabhi: "సురభితో మాట్లాడండి",
      offlineMode: "ఆఫ్‌లైన్ రక్షణ సక్రియం",
      onlineMode: "సర్వర్‌తో అనుసంధానమైంది",
      sourceCitation: "గ్రంథ ప్రమాణం",
      verifiedBadge: "పశువైద్య నిపుణుడిచే ధృవీకరించబడింది",
      unverifiedCommunityBadge: "రైతు అనుభవ పరిశీలన (వైద్య ప్రిస్క్రిప్షన్ కాదు)",
      searchPlaceholder: "పుస్తక చిట్కాలు, ఆవులు, మేత లేదా కేసులను శోధించండి...",
      guidedQuestions: "దశలవారీ లక్షణాల పరిశీలన",
      previousChats: "గత సంభాషణలు"
    },

    surabhi: {
      welcomeTitle: "నమస్కారం! నేను సురభి.",
      welcomeSubtitle: "'గో సంజీవని' గ్రంథంలోని ధృవీకరించబడిన సమాచారం ఆధారంగా మాత్రమే మీకు పశు సంరక్షణ సలహాలు అందిస్తాను.",
      placeholder: "లక్షణాలను మాట్లాడండి లేదా టైప్ చేయండి...",
      quickSymptomsTitle: "సాధారణ సంరక్షణ శోధనలు:",
      symptoms: {
        bloat: "కడుపు ఉబ్బరం & అజీర్తి",
        ticks: "వేపతో గోమార్ల నివారణ",
        milk: "సహజ పాల వృద్ధి మిశ్రమం",
        wound: "చిన్న చర్మ గాయాలు"
      },
      warningTitle: "అత్యవసర ప్రమాద హెచ్చరిక!",
      warningBody: "ఈ లక్షణం ప్రాణాంతకమైన అత్యవసర పరిస్థితిని సూచిస్తుంది. ఎట్టి పరిస్థితుల్లోనూ ఇంటి చిట్కాలు ప్రయత్నించవద్దు. వెంటనే పశువైద్యుడిని సంప్రదించండి.",
      refusalText: "ఈ సమస్యకు సంబంధించి 'గో సంజీవని' గ్రంథంలో ఎలాంటి చికిత్స నమోదు కాలేదు. పశువు ప్రాణ రక్షణ దృష్ట్యా దయచేసి వెంటనే మీ సమీప పశువైద్యుడిని సంప్రదించండి.",
      photoDisclaimer: "AI పరిశీలన మాత్రమే. ఫోటోల ద్వారా లోపలి వ్యాధులను నిర్ధారించలేము. మీ పశువైద్యునికి చూపించండి.",
      emptyHistory: "గత సంభాషణలు ఇంకా లేవు.",
      guidedTitle: "దశలవారీ లక్షణాల సహాయకుడు"
    },

    cows: {
      title: "నా పశువులు",
      emptyState: "ఇంకా పశువుల వివరాలు నమోదు కాలేదు. 'ఆవు నమోదు' బటన్ నొక్కండి.",
      tag: "చెవి ట్యాగ్ / గుర్తింపు సంఖ్య",
      name: "ఆవు పేరు",
      species: "జాతి వర్గం",
      breed: "జాతి (ఒంగోలు, గీర్, సాహివాల్, ముర్రా)",
      age: "వయస్సు (సంవత్సరాలు)",
      lactation: "పాడి స్థితి",
      milkYield: "రోజువారీ పాల దిగుబడి (లీటర్లు)",
      vaccinationStatus: "టీకాల స్థితి",
      medicalNotes: "ఆరోగ్య & చికిత్స వివరాలు",
      addRecord: "ఆరోగ్య సంఘటన నమోదు",
      vaccinationHistory: "టీకాల కాలపట్టిక",
      recentIncidents: "ఆరోగ్య చరిత్ర కాలక్రమం"
    },

    library: {
      title: "గో సంజీవని గ్రంథ నిధి",
      subtitle: "తెలుగు గ్రంథం ఆధారిత ధృవీకరించబడిన సాంప్రదాయ మూలికా చికిత్సలు",
      chapter: "అధ్యాయం",
      page: "పేజీ",
      ingredients: "కావలసిన ఔషధ దినుసులు",
      steps: "తయారీ విధానం & పద్ధతి",
      dosage: "వాడవలసిన మోతాదు & సమయం",
      contraindications: "తీసుకోవాల్సిన జాగ్రత్తలు & నిలిపివేయవలసిన సమయం",
      redFlags: "ప్రమాద హెచ్చరిక లక్షణాలు"
    },

    nutrition: {
      title: "సహజ పోషకాహారం & మేత చార్ట్",
      subtitle: "సమతుల్య వ్యవసాయ మేత, దినుసుల పోషక విశ్లేషణ మరియు గ్రంథ ఆధారాలు",
      bodyWeight: "పశువు సుమారు బరువు (కిలోలు)",
      milkYield: "రోజువారీ పాల దిగుబడి (లీటర్లు)",
      calculate: "దాణా లెక్కించండి",
      greenFodder: "పచ్చి మేత",
      dryFodder: "ఎండు మేత (గడ్డి)",
      concentrate: "దాణా మిశ్రమం",
      mineralMix: "ఖనిజ లవణాలు & ఉప్పు",
      ingredientsTitle: "సాంప్రదాయ మేత దినుసులు & పోషకాలు",
      nutrientProfile: "పోషక విశ్లేషణ",
      bookCitationLabel: "గో సంజీవని గ్రంథ సూచిక"
    },

    community: {
      title: "రైతు వేదిక & కేస్ స్టడీలు",
      subtitle: "రైతుల ప్రత్యక్ష అనుభవాలు, సాంప్రదాయ పద్ధతులు మరియు కోలుకున్న వివరాలు",
      warningNotice: "గమనిక: రైతు వేదికలోని పోస్ట్‌లు తోటి రైతుల వ్యక్తిగత పరిశీలనలు మాత్రమే. ఇవి అధికారిక పశువైద్య ప్రిస్క్రిప్షన్లు కావు.",
      newPost: "కేస్ స్టడీ పంచుకోండి",
      upvote: "ఉపయోగకరమైన కేస్",
      recoveryTimeline: "కోలుకున్న మైలురాళ్లు",
      responsesTitle: "తోటి రైతులు & పశుమిత్రల స్పందనలు"
    },

    calendar: {
      title: "ఆరోగ్య క్యాలెండర్ & రిమైండర్లు",
      upcoming: "రాబోయే ఆరోగ్య నిర్వహణ కార్యక్రమాలు",
      addReminder: "రిమైండర్ పెట్టండి",
      vaccinationDue: "టీకా వేయవలసిన తేదీ",
      dewormingDue: "నట్టల నివారణ సమయం",
      heatCycle: "ఎద కాలం (21 రోజుల పరిశీలన)",
      filterAll: "అన్నీ",
      filterPending: "రాబోయేవి",
      filterCompleted: "పూర్తయినవి"
    }
  },

  hi: {
    appTitle: "गोमित्र",
    appSubtitle: "गो संजीवनी ग्रंथ आधारित पशु स्वास्थ्य मंच",
    bookTitle: "गो संजीवनी",
    disclaimer: "यह केवल कृषि व पारंपरिक स्वास्थ्य संदर्भ है। पंजीकृत पशु चिकित्सक का विकल्प नहीं है।",
    emergencyHotline: "राष्ट्रीय पशु आपातकालीन सेवा: 1962",
    callVet: "आपातकालीन पशु चिकित्सक (1962)",
    sampleDataBadge: "प्रामाणिक संदर्भ डेटा",

    nav: {
      home: "होम",
      surabhi: "सुरभि",
      cows: "मेरी गायें",
      library: "गो संजीवनी",
      nutrition: "पोषण",
      community: "किसान मंच",
      calendar: "अनुस्मारक",
      search: "खोज",
      admin: "समीक्षा"
    },

    actions: {
      voiceInput: "बोलने के लिए छुएं",
      listening: "ध्यान से सुन रहे हैं...",
      stopListening: "रोकें",
      audioListen: "ऑडियो सुनें",
      playingAudio: "सुना रहे हैं...",
      stopAudio: "ऑडियो रोकें",
      uploadPhoto: "कैमरा / फोटो",
      save: "सुरक्षित करें",
      cancel: "रद्द करें",
      addCow: "गाय पंजीकृत करें",
      viewDetails: "स्वास्थ्य फाइल देखें",
      askSurabhi: "सुरभि से पूछें",
      offlineMode: "ऑफलाइन मोड सक्रिय",
      onlineMode: "सर्वर से कनेक्टेड",
      sourceCitation: "ग्रंथ प्रमाण",
      verifiedBadge: "पशु चिकित्सक द्वारा सत्यापित",
      unverifiedCommunityBadge: "किसान अनुभव अवलोकन (चिकित्सा पर्चा नहीं)",
      searchPlaceholder: "उपचार, गाय, चारा या केस खोजें...",
      guidedQuestions: "चरणबद्ध लक्षण जांच",
      previousChats: "पिछली बातचीत"
    },

    surabhi: {
      welcomeTitle: "नमस्ते! मैं सुरभि हूं।",
      welcomeSubtitle: "'गो संजीवनी' ग्रंथ के सत्यापित ज्ञान के आधार पर पशु स्वास्थ्य मार्गदर्शन प्राप्त करें।",
      placeholder: "लक्षण बताएं या माइक पर टैप करें...",
      quickSymptomsTitle: "सामान्य प्रश्न:",
      symptoms: {
        bloat: "हल्की अपच और गैस",
        ticks: "नीम से चीचड़ रोकथाम",
        milk: "प्राकृतिक दूध वृद्धि",
        wound: "मामूली घाव"
      },
      warningTitle: "आपातकालीन चेतावनी!",
      warningBody: "यह लक्षण गंभीर और जानलेवा स्थिति दर्शाता है। घरेलू उपाय न करें। तुरंत पशु चिकित्सक से संपर्क करें।",
      refusalText: "इस स्थिति के लिए 'गो संजीवनी' ग्रंथ में कोई उपचार दर्ज नहीं है। कृपया तुरंत पशु चिकित्सक से परामर्श लें।",
      photoDisclaimer: "केवल AI अवलोकन। तस्वीरों से आंतरिक बीमारियों का निदान नहीं किया जा सकता। पशु चिकित्सक को दिखाएं।",
      emptyHistory: "कोई पिछला परामर्श नहीं है।",
      guidedTitle: "चरणबद्ध लक्षण सहायक"
    },

    cows: {
      title: "मेरी गायें और पशुधन",
      emptyState: "अभी कोई पशु पंजीकृत नहीं है। 'गाय पंजीकृत करें' पर टैप करें।",
      tag: "टैग / पहचान संख्या",
      name: "गाय का नाम",
      species: "प्रजाति",
      breed: "नस्ल",
      age: "उम्र (वर्ष)",
      lactation: "दुग्ध अवस्था",
      milkYield: "दैनिक दूध उत्पादन (लीटर)",
      vaccinationStatus: "टीकाकरण स्थिति",
      medicalNotes: "स्वास्थ्य एवं चिकित्सा विवरण",
      addRecord: "स्वास्थ्य घटना दर्ज करें",
      vaccinationHistory: "टीकाकरण समय-सारणी",
      recentIncidents: "स्वास्थ्य इतिहास"
    },

    library: {
      title: "गो संजीवनी ग्रंथ भंडार",
      subtitle: "सत्यापित पारंपरिक पशु चिकित्सा उपचार",
      chapter: "अध्याय",
      page: "पृष्ठ",
      ingredients: "आवश्यक औषधीయ सामग्री",
      steps: "बनाने की विधि व तरीका",
      dosage: "मात्रा और समय",
      contraindications: "सावधानियां व रोकने का समय",
      redFlags: "खतरे के लक्षण"
    },

    nutrition: {
      title: "प्राकृतिक पोषण और चारा चार्ट",
      subtitle: "संतुलित कृषि चारा, सामग्री पोषक तत्व विश्लेषण और ग्रंथ संदर्भ",
      bodyWeight: "अनुमानित वजन (किग्रा)",
      milkYield: "दैनिक दूध उत्पादन (लीटर)",
      calculate: "दैनिक चारा गणना",
      greenFodder: "हरा चारा",
      dryFodder: "सूखा चारा (भूसा)",
      concentrate: "दाना मिश्रण",
      mineralMix: "खनिज मिश्रण और नमक",
      ingredientsTitle: "पारंपरिक चारा सामग्री एवं पोषक तत्व",
      nutrientProfile: "पोषक तत्व विवरण",
      bookCitationLabel: "गो संजीवनी संदर्भ"
    },

    community: {
      title: "किसान मंच और केस अध्ययन",
      subtitle: "किसानों के प्रत्यक्ष अनुभव और स्वास्थ्य सुधार विवरण",
      warningNotice: "सूचना: किसान मंच की पोस्ट किसानों के व्यक्तिगत अनुभव हैं और नैदानिक पशु चिकित्सा सलाह नहीं हैं।",
      newPost: "केस साझा करें",
      upvote: "सहायक केस",
      recoveryTimeline: "सुधार के चरण",
      responsesTitle: "साथी किसानों की प्रतिक्रियाएं"
    },

    calendar: {
      title: "स्वास्थ्य कैलेंडर और अनुस्मारक",
      upcoming: "आगामी स्वास्थ्य देखभाल कार्यक्रम",
      addReminder: "अनुस्मारक जोड़ें",
      vaccinationDue: "टीकाकरण तिथि",
      dewormingDue: "कृमिनाशक तिथि",
      heatCycle: "मद चक्र जांच (21 दिन)",
      filterAll: "सभी",
      filterPending: "आगामी",
      filterCompleted: "पूर्ण"
    }
  }
};

export function getTranslation(lang: SupportedLanguage = 'en') {
  return translations[lang] || translations.en;
}
