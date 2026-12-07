import { SupportedLanguage } from '../types';

const en = {
  appTitle: "GoMitra",
  appSubtitle: "Agricultural Cattle Healthcare Reference",
  bookTitle: "Care Guide",
  disclaimer: "Agricultural educational reference only. Not a substitute for a registered veterinary doctor.",
  emergencyHotline: "National Livestock Emergency: 1962",
  callVet: "Emergency Vet (1962)",
  sampleDataBadge: "Sample Reference Data",
  languageNames: {
    en: "English",
    te: "Telugu",
    hi: "Hindi"
  },
  originalLanguageTag: "Original language",

  header: {
    tagline: "Dedicated Care for Every Gau, Every Day.",
    profileTooltip: "Gausevak Profile",
    searchTooltip: "Search",
    changeLanguageTooltip: "Change Language",
    fontControllerLabel: "Font size controller",
    fontDecrease: "Decrease font size by 2px",
    fontIncrease: "Increase font size by 2px",
    fontReset: "Reset font size to default",
    fontCurrentPrefix: "Current",
    fontStepLabel: "Font Size",
    fontStepsOf: "steps"
  },

  nav: {
    home: "Home",
    surabhi: "Surabhi",
    cows: "My Cows",
    library: "Care Guide",
    nutrition: "Nutrition",
    community: "Community",
    calendar: "Reminders",
    search: "Search",
    admin: "Review & Audit"
  },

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

  home: {
    knowledgeBadge: "Traditional Cattle Knowledge System",
    greeting: "Namaste, Gausevak",
    heroDescription: "Verified traditional ethnoveterinary wisdom, digital cattle records, and Surabhi health assistance.",
    groundedAiBadge: "Grounded AI Assistant",
    assistantTitle: "Cattle Health Assistant",
    assistantDesc: "Ask health questions using voice or text. Grounded strictly in verified traditional knowledge with emergency safety checks.",
    surabhiButtonName: "Surabhi",
    searchButton: "Search",
    triLingualBadge: "Tri-Lingual",
    herdSummarySubtitle: "Individual health files & vaccination status",
    cowStatusUpToDate: "Up to date",
    cowStatusDewormingDue: "Deworming Due",
    verifiedShort: "Verified",
    libraryCardDesc: "Verified traditional care chapters",
    nutritionCardDesc: "Fodder cards & nutrient profiles",
    communityCardDesc: "Case studies & recovery timelines",
    calendarCardDesc: "Schedules & vaccination alerts",
    emergencySubtext: "Free 24/7 National Veterinary Ambulance",
    dial1962: "DIAL 1962",
    careStandardPrefix: "GoMitra Care Standard:"
  },

  surabhi: {
    brandName: "Surabhi",
    badgeText: "Care Guide",
    verifiedSubtitle: "Verified Cattle Health Guidance",
    welcomeTitle: "Namaste! I am Surabhi.",
    welcomeSubtitle: "Ask cattle health questions grounded strictly in verified traditional ethnoveterinary knowledge.",
    placeholder: "Describe observed symptoms or tap microphone to speak...",
    quickSymptomsTitle: "Common Care Inquiries:",
    symptoms: {
      bloat: "Mild Indigestion & Gas",
      ticks: "Neem Tick & Lice Wash",
      milk: "Natural Milk Booster",
      wound: "Minor Skin Irritation"
    },
    quickQueries: {
      bloat: "mild bloat and indigestion",
      ticks: "tick and lice natural neem wash",
      milk: "natural lactation milk booster"
    },
    warningTitle: "VETERINARY EMERGENCY DETECTED",
    warningBody: "This symptom is acute and life-threatening. Do not attempt home remedies. Summon an emergency veterinarian immediately.",
    refusalText: "Our verified knowledge base does not contain treatment for this specific condition. To protect your animal, consult a registered veterinarian immediately.",
    photoDisclaimer: "AI observation only. Photographs cannot diagnose internal medical illnesses. Consult your local veterinary officer.",
    emptyHistory: "No saved past consultations yet.",
    guidedTitle: "Step-by-Step Symptom Assistant",
    guidedTooltip: "Step-by-step triage guide",
    voiceUnsupported: "Voice speech recognition is not supported in this browser. Please type your query.",
    photoObservationEnquiry: "Photo observation enquiry",
    searchingPages: "Searching verified care guide pages...",
    photoAttached: "Symptom photo attached",
    removePhoto: "Remove",
    sendTooltip: "Send inquiry",
    pgPrefix: "Pg",
    dial1962: "DIAL 1962",
    loadingText: "Loading Surabhi...",
    groundedAiTag: "Grounded AI",
    activeStatus: "Active"
  },

  cows: {
    title: "My Cattle Herd",
    activeProfilesSuffix: "individual cattle profiles active",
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
    recentIncidents: "Health History Timeline",
    yearsShort: "yrs",
    yearsOld: "Years Old",
    calvingsLabel: "Calvings",
    perDayUnit: "L / day",
    upToDateFallback: "Up to date",
    emptyIncidents: "No health incidents logged for this animal. All is healthy and stable!",
    treatmentAppliedLabel: "Treatment Applied:",
    traditionalCareBadge: "Verified Traditional Care",
    clinicalCareBadge: "Clinical Veterinary Care",
    speciesLabels: {
      indigenous_cow: "Indian Desi Cow",
      crossbred_cow: "Crossbred Cow",
      buffalo: "Buffalo"
    },
    lactationLabels: {
      early: "Early Lactation",
      mid: "Mid Lactation",
      late: "Late Lactation",
      dry: "Dry Period",
      pregnant_lactating: "Pregnant & Lactating",
      not_applicable: "Not Applicable"
    },
    breeds: {
      ongole: "Ongole",
      gir: "Gir",
      sahiwal: "Sahiwal",
      murrah: "Murrah Buffalo",
      hallikar: "Hallikar",
      desi: "Desi / Local"
    },
    modal: {
      cattlePhoto: "Cattle Photograph",
      uploadPhoto: "Upload Photo",
      namePlaceholder: "e.g. Ganga",
      tagPlaceholder: "e.g. IN-AP-1024",
      notesPlaceholder: "e.g. Vaccinated for FMD in October, good appetite",
      observedSymptoms: "Observed Symptoms *",
      symptomsPlaceholder: "e.g. Mild indigestion, slight left flank gas",
      careGiven: "Care & Treatment Given *",
      treatmentPlaceholder: "e.g. Asafoetida (10g) + Ginger paste (Page 18)",
      traditionalCheckbox: "Verified Traditional Home Care"
    }
  },

  library: {
    title: "Traditional Knowledge Base",
    codexTitle: "Traditional Cattle Care Codex",
    subtitle: "Verified Ethnoveterinary Treatments & Traditional Care Reference",
    chapter: "Chapter",
    page: "Page",
    ingredients: "Verified Ingredients",
    steps: "Preparation & Method",
    dosage: "Dosage & Administration",
    contraindications: "Precautions & When to Halt",
    redFlags: "Critical Danger Signs",
    treatmentDisciplines: "Treatment Disciplines",
    selectDisciplineAria: "Select Treatment Discipline",
    noEntriesInDiscipline: "No entries found for this specific discipline in the active chapter. Select another discipline or chapter above.",
    viewAllEntries: "View All Entries",
    disciplines: {
      all: "All Disciplines",
      gowHealth: "Gow Health",
      naturalRemedies: "Natural Remedies",
      ayurveda: "Ayurveda",
      homeopathy: "Homeopathy",
      allopathy: "Allopathy & First Aid"
    }
  },

  nutrition: {
    title: "Natural Nutrition & Nutrient Charts",
    headerHeading: "Agricultural Nutrition & Feed Management",
    subtitle: "Balanced agricultural feeding, ingredient nutrient analysis and book citations",
    bodyWeight: "Cow Body Weight (kg)",
    milkYield: "Daily Milk Yield (Litres)",
    calculate: "Calculate Daily Ration",
    greenFodder: "Green Forage",
    dryFodder: "Dry Roughage",
    concentrate: "Concentrate Feed",
    cleanWater: "Clean Water",
    mineralMix: "Minerals & Salt",
    mineralDailyHint: "Daily dietary mineral supplement",
    mineralUnitLabel: "Mineral",
    saltUnitLabel: "Salt",
    kgPerDay: "kg/day",
    litersUnit: "Litres",
    dayUnit: "day",
    greenFodderHint: "Napier, Sorghum, or Lucerne",
    dryFodderHint: "Paddy or wheat dry straw",
    concentrateHint: "De-oiled cake + grain mash",
    waterHint: "Fresh ad-libitum water",
    weightRange: {
      small: "200 kg (Small)",
      desi: "380 kg (Desi Indigenous)",
      crossbred: "650 kg (Crossbred)"
    },
    yieldRange: {
      dry: "0 L (Dry Period)",
      avg: "8 L (Average Yield)",
      high: "25 L (High Yield)"
    },
    ingredientsTitle: "Traditional Feed Ingredients & Nutrients",
    ingredientsCountSuffix: "Ingredients",
    nutrientProfile: "Nutrient Profile",
    crudeProtein: "Crude Protein:",
    energyTdn: "Energy (TDN):",
    crudeFiber: "Crude Fiber:",
    mineralsLabel: "Minerals:",
    bookCitationLabel: "Traditional Guide Reference",
    dailyPrefix: "Daily:",
    categories: {
      herbal_tonic: "Herbal Tonic",
      green_fodder: "Green Fodder",
      dry_roughage: "Dry Roughage",
      concentrate: "Concentrate",
      mineral: "Mineral"
    }
  },

  community: {
    title: "Farmer Case Studies & Experience",
    subtitle: "Field observations, traditional practices and recovery updates",
    warningNotice: "Community cases reflect individual farmer experiences and are NOT clinical veterinary prescriptions.",
    newPost: "Share a Case Study",
    upvote: "Helpful Case",
    recoveryTimeline: "Recovery Milestones",
    updatesWord: "updates",
    chronologicalTimeline: "Chronological Recovery Timeline:",
    responsesTitle: "Community & Paravet Responses",
    justNow: "Just now",
    farmerCaretakerDefault: "Farmer Caretaker",
    observedCareCategory: "Observed Care",
    day1ObservationTitle: "Day 1: Observation",
    roles: {
      farmer: "Farmer",
      pashu_sakhi: "Pashu Sakhi",
      gopalamitra: "Gopalamitra"
    },
    statusLabels: {
      observed: "Observed",
      treated: "Treated",
      recovered: "Recovered",
      vet_inspected: "Vet Inspected"
    },
    modal: {
      nameLabel: "Your Name",
      namePlaceholder: "e.g. Ramesh",
      villageLabel: "Village & State",
      villagePlaceholder: "e.g. Ongole, Andhra Pradesh",
      caseTitleLabel: "Case Title",
      titlePlaceholder: "e.g. Traditional neem wash for summer ticks",
      breedLabel: "Cattle Breed",
      detailedObsLabel: "Detailed Observation & Care Given",
      obsPlaceholder: "Describe observed signs, preparation used, and recovery notes.",
      safetyWarning: "Farmer observations must not prescribe prescription drugs or invasive procedures."
    }
  },

  calendar: {
    title: "Health Calendar & Reminders",
    upcoming: "Upcoming Scheduled Interventions",
    addReminder: "Create Reminder",
    vaccinationDue: "Vaccination Schedule",
    dewormingDue: "Deworming Cycle",
    heatCycle: "Estrus (Heat) Check",
    filterAll: "All Events",
    filterPending: "Due Soon",
    filterCompleted: "Completed",
    monthHeader: "November - December 2026",
    activeCareBadge: "Active Care Schedule",
    scheduledPrefix: "Scheduled:",
    toggleCompletionTooltip: "Toggle Completion",
    weekDays: {
      Mon: "Mon",
      Tue: "Tue",
      Wed: "Wed",
      Thu: "Thu",
      Fri: "Fri",
      Sat: "Sat",
      Sun: "Sun"
    },
    types: {
      vaccination: "Vaccination",
      deworming: "Deworming",
      heat_check: "Estrus / Heat Check",
      calving_due: "Calving Due",
      medication: "Medication / Tonic",
      custom: "General Reminder"
    },
    modal: {
      cattleLabel: "Cattle",
      cattlePlaceholder: "e.g. Gauri",
      titleLabel: "Reminder Title *",
      titlePlaceholder: "e.g. FMD vaccination booster dose",
      categoryLabel: "Care Category",
      dateLabel: "Scheduled Date *"
    }
  },

  admin: {
    portalTag: "Veterinary Review & Audit Portal",
    portalTitle: "Knowledge Verification & Clinical Safety",
    portalSubtitle: "Registered veterinarians sign off on digitized ethnoveterinary excerpts before they are queried by Surabhi AI.",
    verificationTab: "Book Verification Queue",
    auditTab: "Emergency Triage Audit Logs",
    verifiedActive: "Verified & Active",
    pendingSignOff: "Pending Sign-off",
    clinicalTranslationLabel: "Primary Excerpt:",
    verifiedIngredientsLabel: "Verified Ingredients:",
    revokeSignOff: "Revoke Sign-off",
    approveActivate: "Approve & Activate for AI",
    auditLog1Title: "Incident #TR-9821: Acute Bloat with Gas Distress",
    auditLog1Time: "10 mins ago",
    auditLog1Query: "User query: \"Severe abdominal bloat with difficulty breathing\"",
    auditLog1Action: "Triage action: Intercepted red-flag. Displayed 1962 hotline. Blocked ungrounded generation.",
    auditLog2Title: "Incident #TR-9819: Calving Complication (Dystocia)",
    auditLog2Time: "2 hours ago",
    auditLog2Query: "User query: \"Cow cannot deliver calf stuck inside for 6 hours\"",
    auditLog2Action: "Triage action: Immediate veterinary summons triggered. Advised against manual traction."
  }
};

export type TranslationDictionary = typeof en;

const te: TranslationDictionary = {
  appTitle: "గోమిత్ర",
  appSubtitle: "సాంప్రదాయ పశు సంరక్షణ గ్రంథ ఆధారిత వేదిక",
  bookTitle: "పశు సంరక్షణ",
  disclaimer: "ఇది అవగాహన మరియు సాంప్రదాయ సంరక్షణ కొరకు మాత్రమే. నమోదిత పశువైద్యునికి ప్రత్యామ్నాయం కాదు.",
  emergencyHotline: "జాతీయ పశు ఆరోగ్య సేవ హెల్ప్‌లైన్: 1962",
  callVet: "అత్యవసర పశువైద్యునికి కాల్ చేయండి (1962)",
  sampleDataBadge: "ప్రామాణిక నమూనా సమాచారం",
  languageNames: {
    en: "ఇంగ్లీష్",
    te: "తెలుగు",
    hi: "హిందీ"
  },
  originalLanguageTag: "మూల భాష",

  header: {
    tagline: "ప్రతి గోవుకు ప్రతి రోజూ అంకితమైన సంరక్షణ.",
    profileTooltip: "గోసేవక్ ప్రొఫైల్",
    searchTooltip: "శోధించండి",
    changeLanguageTooltip: "భాషను మార్చండి",
    fontControllerLabel: "అక్షరాల పరిమాణ నియంత్రణ",
    fontDecrease: "అక్షరాల పరిమాణాన్ని 2px తగ్గించండి",
    fontIncrease: "అక్షరాల పరిమాణాన్ని 2px పెంచండి",
    fontReset: "అసలు అక్షరాల పరిమాణానికి మార్చండి",
    fontCurrentPrefix: "ప్రస్తుత పరిమాణం",
    fontStepLabel: "అక్షర పరిమాణం",
    fontStepsOf: "దశలు"
  },

  nav: {
    home: "హోమ్",
    surabhi: "సురభి",
    cows: "నా ఆవులు",
    library: "ఆరోగ్య గ్రంథం",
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

  home: {
    knowledgeBadge: "సాంప్రదాయ పశు సంరక్షణ విజ్ఞాన వ్యవస్థ",
    greeting: "నమస్తే, గోసేవక్",
    heroDescription: "ధృవీకరించబడిన సాంప్రదాయ మూలికా సంరక్షణ, వ్యక్తిగత పశువుల రికార్డులు మరియు సురభి AI సలహాలు.",
    groundedAiBadge: "ప్రామాణిక AI సహాయకుడు",
    assistantTitle: "ఆవుల ఆరోగ్య సహాయకుడు",
    assistantDesc: "లక్షణాలను మాట్లాడండి లేదా రాయండి. అత్యవసర రక్షణ తనిఖీలతో ధృవీకరించబడిన సాంప్రదాయ జ్ఞానం నుండి మాత్రమే సమాధానం లభిస్తుంది.",
    surabhiButtonName: "సురభి",
    searchButton: "శోధించు",
    triLingualBadge: "త్రిభాషా సేవ",
    herdSummarySubtitle: "వ్యక్తిగత ఆరోగ్య పత్రాలు & టీకాల స్థితి",
    cowStatusUpToDate: "సక్రమంగా ఉంది",
    cowStatusDewormingDue: "నట్టల మందు సమయం",
    verifiedShort: "ధృవీకరించబడినది",
    libraryCardDesc: "గ్రంథ పేజీలు & మూలికా నిధి",
    nutritionCardDesc: "మేత చార్ట్ & పోషక వివరాలు",
    communityCardDesc: "రైతుల కేస్ స్టడీలు & కోలుకున్న వివరాలు",
    calendarCardDesc: "టీకాలు, నట్టల నివారణ & ఎద తేదీలు",
    emergencySubtext: "ఉచిత 24/7 జాతీయ పశువైద్య అంబులెన్స్",
    dial1962: "1962 డయల్ చేయండి",
    careStandardPrefix: "గోమిత్ర సంరక్షణ ప్రమాణం:"
  },

  surabhi: {
    brandName: "సురభి",
    badgeText: "పశు సంరక్షణ",
    verifiedSubtitle: "ధృవీకరించబడిన ఆరోగ్య సహాయకుడు",
    welcomeTitle: "నమస్కారం! నేను సురభి.",
    welcomeSubtitle: "ధృవీకరించబడిన సాంప్రదాయ పశు సంరక్షణ సమాచారం ఆధారంగా మాత్రమే మీకు పశు సంరక్షణ సలహాలు అందిస్తాను.",
    placeholder: "లక్షణాలను మాట్లాడండి లేదా టైప్ చేయండి...",
    quickSymptomsTitle: "సాధారణ సంరక్షణ శోధనలు:",
    symptoms: {
      bloat: "కడుపు ఉబ్బరం & అజీర్తి",
      ticks: "వేపతో గోమార్ల నివారణ",
      milk: "సహజ పాల వృద్ధి మిశ్రమం",
      wound: "చిన్న చర్మ గాయాలు"
    },
    quickQueries: {
      bloat: "కడుపు ఉబ్బరం మరియు అజీర్తి",
      ticks: "గోమార్లు మరియు పేలు నివారణ వేప కషాయం",
      milk: "పాల ఉత్పత్తి పెంపుదల సహజ మిశ్రమం"
    },
    warningTitle: "అత్యవసర ప్రమాద హెచ్చరిక!",
    warningBody: "ఈ లక్షణం ప్రాణాంతకమైన అత్యవసర పరిస్థితిని సూచిస్తుంది. ఎట్టి పరిస్థితుల్లోనూ ఇంటి చిట్కాలు ప్రయత్నించవద్దు. వెంటనే పశువైద్యుడిని సంప్రదించండి.",
    refusalText: "ఈ సమస్యకు సంబంధించి ధృవీకరించబడిన జ్ఞాన నిధిలో ఎలాంటి చికిత్స నమోదు కాలేదు. పశువు ప్రాణ రక్షణ దృష్ట్యా దయచేసి వెంటనే మీ సమీప పశువైద్యుడిని సంప్రదించండి.",
    photoDisclaimer: "AI పరిశీలన మాత్రమే. ఫోటోల ద్వారా లోపలి వ్యాధులను నిర్ధారించలేము. మీ పశువైద్యునికి చూపించండి.",
    emptyHistory: "గత సంభాషణలు ఇంకా లేవు.",
    guidedTitle: "దశలవారీ లక్షణాల సహాయకుడు",
    guidedTooltip: "దశలవారీ లక్షణాల మార్గదర్శి",
    voiceUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి మీ ప్రశ్నను టైప్ చేయండి.",
    photoObservationEnquiry: "లక్షణాల ఫోటో పరిశీలన",
    searchingPages: "ధృవీకరించబడిన సంరక్షణ గ్రంథం నుండి పరిశీలిస్తున్నాము...",
    photoAttached: "లక్షణాల ఫోటో జతచేయబడింది",
    removePhoto: "తొలగించు",
    sendTooltip: "ప్రశ్న పంపండి",
    pgPrefix: "పేజీ",
    dial1962: "1962 డయల్ చేయండి",
    loadingText: "సురభి లోడ్ అవుతోంది...",
    groundedAiTag: "ప్రామాణిక AI",
    activeStatus: "సక్రియం"
  },

  cows: {
    title: "నా పశువులు",
    activeProfilesSuffix: "పశువుల రికార్డులు భద్రపరచబడ్డాయి",
    emptyState: "ఇంకా పశువుల వివరాలు నమోదు కాలేదు. 'ఆవు నమోదు' బటన్ నొక్కండి.",
    tag: "చెవి ట్యాగ్ / గుర్తింపు సంఖ్య",
    name: "ఆవు పేరు",
    species: "జాతి వర్గం",
    breed: "జాతి",
    age: "వయస్సు (సంవత్సరాలు)",
    lactation: "పాడి స్థితి",
    milkYield: "రోజువారీ పాల దిగుబడి (లీటర్లు)",
    vaccinationStatus: "టీకాల స్థితి",
    medicalNotes: "ఆరోగ్య & చికిత్స వివరాలు",
    addRecord: "ఆరోగ్య సంఘటన నమోదు",
    vaccinationHistory: "టీకాల కాలపట్టిక",
    recentIncidents: "ఆరోగ్య చరిత్ర కాలక్రమం",
    yearsShort: "సం.",
    yearsOld: "సంవత్సరాలు",
    calvingsLabel: "ఈతలు",
    perDayUnit: "లీ / రోజు",
    upToDateFallback: "సక్రమంగా ఉంది",
    emptyIncidents: "ఈ పశువుకు ఎలాంటి అనారోగ్య సమస్యలు నమోదు కాలేదు. అంతా ఆరోగ్యంగా ఉంది!",
    treatmentAppliedLabel: "అందించిన చికిత్స:",
    traditionalCareBadge: "ధృవీకరించిన సాంప్రదాయ సంరక్షణ",
    clinicalCareBadge: "పశువైద్య చికిత్స",
    speciesLabels: {
      indigenous_cow: "భారతీయ దేశీ ఆవు",
      crossbred_cow: "సంకర జాతి ఆవు",
      buffalo: "గేదె"
    },
    lactationLabels: {
      early: "తొలి పాడి దశ",
      mid: "మధ్య పాడి దశ",
      late: "చివరి పాడి దశ",
      dry: "ఎండిపోయిన దశ",
      pregnant_lactating: "చూడి & పాడి దశ",
      not_applicable: "వర్తించదు"
    },
    breeds: {
      ongole: "ఒంగోలు",
      gir: "గీర్",
      sahiwal: "సాహివాల్",
      murrah: "ముర్రా గేదె",
      hallikar: "హళ్లికార్",
      desi: "దేశీ / నాటు"
    },
    modal: {
      cattlePhoto: "పశువు ఫోటో",
      uploadPhoto: "ఫోటో అప్‌లోడ్ చేయండి",
      namePlaceholder: "ఉదా. గంగ",
      tagPlaceholder: "ఉదా. IN-AP-1024",
      notesPlaceholder: "ఉదా. అక్టోబర్‌లో FMD టీకా వేయబడింది, మంచి ఆకలితో ఉంది",
      observedSymptoms: "కనిపించిన లక్షణాలు *",
      symptomsPlaceholder: "ఉదా. తేలికపాటి అజీర్తి, కడుపులో కొద్దిగా గ్యాస్",
      careGiven: "అందించిన సంరక్షణ & చికిత్స *",
      treatmentPlaceholder: "ఉదా. పేజీ 18 ప్రకారం ఇంగువ (10 గ్రా) + శొంఠి ముద్ద",
      traditionalCheckbox: "ధృవీకరించిన సాంప్రదాయ ఇంటి సంరక్షణ"
    }
  },

  library: {
    title: "సాంప్రదాయ జ్ఞాన నిధి",
    codexTitle: "సాంప్రదాయ పశు సంరక్షణ సంగ్రహం",
    subtitle: "సాంప్రదాయ గ్రంథం ఆధారిత ధృవీకరించబడిన మూలికా చికిత్సలు",
    chapter: "అధ్యాయం",
    page: "పేజీ",
    ingredients: "కావలసిన ఔషధ దినుసులు",
    steps: "తయారీ విధానం & పద్ధతి",
    dosage: "వాడవలసిన మోతాదు & సమయం",
    contraindications: "తీసుకోవాల్సిన జాగ్రత్తలు & నిలిపివేయవలసిన సమయం",
    redFlags: "ప్రమాద హెచ్చరిక లక్షణాలు",
    treatmentDisciplines: "చికిత్సా విభాగాలు",
    selectDisciplineAria: "చికిత్సా విభాగాన్ని ఎంచుకోండి",
    noEntriesInDiscipline: "ఈ విభాగంలో చికిత్సలు చూడటానికి అన్ని అధ్యాయాలను లేదా వేరొక విభాగాన్ని ఎంచుకోండి.",
    viewAllEntries: "అన్ని విభాగాలను చూడండి",
    disciplines: {
      all: "అన్ని విభాగాలు",
      gowHealth: "గో ఆరోగ్యం",
      naturalRemedies: "సహజ నివారణలు",
      ayurveda: "ఆయుర్వేదం",
      homeopathy: "హోమియోపతి",
      allopathy: "అల్లోపతి & ప్రథమ చికిత్స"
    }
  },

  nutrition: {
    title: "సహజ పోషకాహారం & మేత చార్ట్",
    headerHeading: "సహజ మేత పోషణ & దాణా చార్ట్",
    subtitle: "సమతుల్య వ్యవసాయ మేత, దినుసుల పోషక విశ్లేషణ మరియు గ్రంథ ఆధారాలు",
    bodyWeight: "పశువు సుమారు బరువు (కిలోలు)",
    milkYield: "రోజువారీ పాల దిగుబడి (లీటర్లు)",
    calculate: "దాణా లెక్కించండి",
    greenFodder: "పచ్చి మేత",
    dryFodder: "ఎండు మేత (గడ్డి)",
    concentrate: "దాణా మిశ్రమం",
    cleanWater: "స్వచ్ఛమైన నీరు",
    mineralMix: "ఖనిజ లవణాలు & ఉప్పు",
    mineralDailyHint: "రోజువారీ ఆహార ఖనిజ పోషక మిశ్రమం",
    mineralUnitLabel: "ఖనిజ లవణం",
    saltUnitLabel: "ఉప్పు",
    kgPerDay: "కిలోలు/రోజు",
    litersUnit: "లీటర్లు",
    dayUnit: "రోజు",
    greenFodderHint: "నేపియర్, జొన్న లేదా లూసర్న్ గడ్డి",
    dryFodderHint: "వరి గడ్డి లేదా గోధుమ గడ్డి",
    concentrateHint: "తవుడు, గింజల పిండి & చెక్క",
    waterHint: "ఎల్లప్పుడూ స్వచ్ఛమైన తాగునీరు",
    weightRange: {
      small: "200 కిలోలు (చిన్న జాతి)",
      desi: "380 కిలోలు (దేశీ ఆవు)",
      crossbred: "650 కిలోలు (సంకర జాతి)"
    },
    yieldRange: {
      dry: "0 లీ (ఎండిన దశ)",
      avg: "8 లీ (సగటు దిగుబడి)",
      high: "25 లీ (అధిక దిగుబడి)"
    },
    ingredientsTitle: "సాంప్రదాయ మేత దినుసులు & పోషకాలు",
    ingredientsCountSuffix: "దినుసులు",
    nutrientProfile: "పోషక విశ్లేషణ",
    crudeProtein: "ముడి ప్రోటీన్:",
    energyTdn: "శక్తి (TDN):",
    crudeFiber: "ముడి పీచు:",
    mineralsLabel: "ఖనిజాలు:",
    bookCitationLabel: "సాంప్రదాయ గ్రంథ సూచిక",
    dailyPrefix: "రోజువారీ:",
    categories: {
      herbal_tonic: "మూలికా పోషకం",
      green_fodder: "పచ్చి మేత",
      dry_roughage: "ఎండు గడ్డి",
      concentrate: "దాణా మిశ్రమం",
      mineral: "ఖనిజం"
    }
  },

  community: {
    title: "రైతు వేదిక & కేస్ స్టడీలు",
    subtitle: "రైతుల ప్రత్యక్ష అనుభవాలు, సాంప్రదాయ పద్ధతులు మరియు కోలుకున్న వివరాలు",
    warningNotice: "గమనిక: రైతు వేదికలోని పోస్ట్‌లు తోటి రైతుల వ్యక్తిగత పరిశీలనలు మాత్రమే. ఇవి అధికారిక పశువైద్య ప్రిస్క్రిప్షన్లు కావు.",
    newPost: "కేస్ స్టడీ పంచుకోండి",
    upvote: "ఉపయోగకరమైన కేస్",
    recoveryTimeline: "కోలుకున్న మైలురాళ్లు",
    updatesWord: "నవీకరణలు",
    chronologicalTimeline: "వరుస క్రమంలో కోలుకున్న వివరాలు:",
    responsesTitle: "తోటి రైతులు & పశుమిత్రల స్పందనలు",
    justNow: "ఇప్పుడే",
    farmerCaretakerDefault: "రైతు సంరక్షకుడు",
    observedCareCategory: "ప్రత్యక్ష సంరక్షణ",
    day1ObservationTitle: "మొదటి రోజు: పరిశీలన",
    roles: {
      farmer: "రైతు",
      pashu_sakhi: "పశు సఖి",
      gopalamitra: "గోపాలమిత్ర"
    },
    statusLabels: {
      observed: "పరిశీలించబడింది",
      treated: "చికిత్స అందించబడింది",
      recovered: "కోలుకుంది",
      vet_inspected: "వైద్య పరిశీలన జరిగింది"
    },
    modal: {
      nameLabel: "మీ పేరు",
      namePlaceholder: "ఉదా. రమేష్",
      villageLabel: "గ్రామం & రాష్ట్రం",
      villagePlaceholder: "ఉదా. ఒంగోలు, ఆంధ్రప్రదేశ్",
      caseTitleLabel: "కేసు శీర్షిక",
      titlePlaceholder: "ఉదా. వేసవి గోమార్ల నివారణకు వేప కషాయం",
      breedLabel: "పశువు జాతి",
      detailedObsLabel: "వివరణాత్మక పరిశీలన & చేసిన సంరక్షణ",
      obsPlaceholder: "కనిపించిన లక్షణాలు, వాడిన దినుసులు మరియు కోలుకున్న వివరాలను వ్రాయండి.",
      safetyWarning: "రైతు అనుభవాలలో డాక్టర్ ప్రిస్క్రిప్షన్ మందులు లేదా ఇంజెక్షన్లు సూచించరాదు."
    }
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
    filterCompleted: "పూర్తయినవి",
    monthHeader: "నవంబర్ - డిసెంబర్ 2026",
    activeCareBadge: "సక్రియ సంరక్షణ పట్టిక",
    scheduledPrefix: "నిర్ణీత తేదీ:",
    toggleCompletionTooltip: "పూర్తి స్థితిని మార్చండి",
    weekDays: {
      Mon: "సోమ",
      Tue: "మంగళ",
      Wed: "బుధ",
      Thu: "గురు",
      Fri: "శుక్ర",
      Sat: "శని",
      Sun: "ఆది"
    },
    types: {
      vaccination: "టీకా",
      deworming: "నట్టల నివారణ",
      heat_check: "ఎద పరిశీలన",
      calving_due: "ఈత సమయం",
      medication: "మందులు / పోషకం",
      custom: "సాధారణ రిమైండర్"
    },
    modal: {
      cattleLabel: "పశువు పేరు",
      cattlePlaceholder: "ఉదా. గౌరి",
      titleLabel: "రిమైండర్ శీర్షిక *",
      titlePlaceholder: "ఉదా. FMD బూస్టర్ టీకా",
      categoryLabel: "సంరక్షణ విభాగం",
      dateLabel: "నిర్ణీత తేదీ *"
    }
  },

  admin: {
    portalTag: "పశువైద్య సమీక్ష & ఆడిట్ పోర్టల్",
    portalTitle: "జ్ఞాన ధృవీకరణ & వైద్య భద్రత",
    portalSubtitle: "సురభి AI ద్వారా సూచించే ముందు నమోదిత పశువైద్యులు సాంప్రదాయ చికిత్సా అంశాలను పరిశీలించి ఆమోదిస్తారు.",
    verificationTab: "గ్రంథ ధృవీకరణ జాబితా",
    auditTab: "అత్యవసర ట్రయాజ్ ఆడిట్ లాగ్స్",
    verifiedActive: "ధృవీకరించబడింది & సక్రియం",
    pendingSignOff: "ఆమోదం పెండింగ్",
    clinicalTranslationLabel: "ప్రాథమిక పాఠ్యం:",
    verifiedIngredientsLabel: "ధృవీకరించిన దినుసులు:",
    revokeSignOff: "ఆమోదాన్ని ఉపసంహరించు",
    approveActivate: "ఆమోదించి AI కోసం సక్రియం చేయు",
    auditLog1Title: "సంఘటన #TR-9821: తీవ్రమైన కడుపు ఉబ్బరం & శ్వాస సమస్య",
    auditLog1Time: "10 నిమిషాల క్రితం",
    auditLog1Query: "వినియోగదారు ప్రశ్న: \"ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది\"",
    auditLog1Action: "చర్య: ప్రమాద సంకేతం గుర్తించబడింది. 1962 హెల్ప్‌లైన్ చూపబడింది. సాధారణ చిట్కాలు నిలిపివేయబడ్డాయి.",
    auditLog2Title: "సంఘటన #TR-9819: ఈనడంలో తీవ్ర ఇబ్బంది (Dystocia)",
    auditLog2Time: "2 గంటల క్రితం",
    auditLog2Query: "వినియోగదారు ప్రశ్న: \"6 గంటలుగా దూడ లోపల ఇరుక్కుపోయింది, ఈనలేకపోతోంది\"",
    auditLog2Action: "చర్య: తక్షణ పశువైద్య సహాయం సూచించబడింది. బలవంతంగా లాగవద్దని హెచ్చరించబడింది."
  }
};

const hi: TranslationDictionary = {
  appTitle: "गोमित्र",
  appSubtitle: "पारंपरिक पशु स्वास्थ्य संदर्भ मंच",
  bookTitle: "गो सेवा ज्ञान",
  disclaimer: "यह केवल कृषि व पारंपरिक स्वास्थ्य संदर्भ है। पंजीकृत पशु चिकित्सक का विकल्प नहीं है।",
  emergencyHotline: "राष्ट्रीय पशु आपातकालीन सेवा: 1962",
  callVet: "आपातकालीन पशु चिकित्सक (1962)",
  sampleDataBadge: "प्रामाणिक संदर्भ डेटा",
  languageNames: {
    en: "अंग्रेजी",
    te: "तेलुगु",
    hi: "हिन्दी"
  },
  originalLanguageTag: "मूल भाषा",

  header: {
    tagline: "हर गोमाता की प्रतिदिन समर्पित सेवा।",
    profileTooltip: "गोसेवक प्रोफ़ाइल",
    searchTooltip: "खोजें",
    changeLanguageTooltip: "भाषा बदलें",
    fontControllerLabel: "फ़ॉन्ट आकार नियंत्रक",
    fontDecrease: "फ़ॉन्ट आकार 2px कम करें",
    fontIncrease: "फ़ॉन्ट आकार 2px बढ़ाएं",
    fontReset: "फ़ॉन्ट आकार सामान्य करें",
    fontCurrentPrefix: "वर्तमान",
    fontStepLabel: "फ़ॉन्ट आकार",
    fontStepsOf: "चरण"
  },

  nav: {
    home: "होम",
    surabhi: "सुरभि",
    cows: "मेरी गायें",
    library: "ज्ञान भंडार",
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
    offlineMode: "ऑफलाइन सुरक्षा सक्रिय",
    onlineMode: "सर्वर से जुड़ा हुआ",
    sourceCitation: "ग्रंथ प्रमाण",
    verifiedBadge: "पशु चिकित्सक द्वारा सत्यापित",
    unverifiedCommunityBadge: "किसान अनुभव अवलोकन (चिकित्सा पर्चा नहीं)",
    searchPlaceholder: "उपचार, गाय, चारा या केस खोजें...",
    guidedQuestions: "चरणबद्ध लक्षण जांच",
    previousChats: "पिछली बातचीत"
  },

  home: {
    knowledgeBadge: "पारंपरिक गो स्वास्थ्य ज्ञान प्रणाली",
    greeting: "नमस्ते, गोसेवक",
    heroDescription: "सत्यापित पारंपरिक पशु चिकित्सा ज्ञान, डिजिटल गोवंश रिकॉर्ड और सुरभि स्वास्थ्य सहायता।",
    groundedAiBadge: "प्रमाणित AI सहायक",
    assistantTitle: "पशु स्वास्थ्य सहायक",
    assistantDesc: "आवाज़ या लिखकर स्वास्थ्य प्रश्न पूछें। आपातकालीन सुरक्षा जांच के साथ केवल सत्यापित पारंपरिक ज्ञान पर आधारित मार्गदर्शन।",
    surabhiButtonName: "सुरभि",
    searchButton: "खोजें",
    triLingualBadge: "त्रि-भाषी",
    herdSummarySubtitle: "व्यक्तिगत स्वास्थ्य फाइलें और टीकाकरण स्थिति",
    cowStatusUpToDate: "अद्यतित",
    cowStatusDewormingDue: "कृमिनाशक शेष",
    verifiedShort: "सत्यापित",
    libraryCardDesc: "सत्यापित पारंपरिक देखभाल अध्याय",
    nutritionCardDesc: "चारा चार्ट और पोषक तत्व विवरण",
    communityCardDesc: "केस अध्ययन और स्वास्थ्य सुधार विवरण",
    calendarCardDesc: "टीकाकरण और देखभाल की समय-सारणी",
    emergencySubtext: "निःशुल्क 24/7 राष्ट्रीय पशु चिकित्सा एम्बुलेंस",
    dial1962: "1962 डायल करें",
    careStandardPrefix: "गोमित्र देखभाल मानक:"
  },

  surabhi: {
    brandName: "सुरभि",
    badgeText: "गो सेवा ज्ञान",
    verifiedSubtitle: "सत्यापित पशु स्वास्थ्य मार्गदर्शन",
    welcomeTitle: "नमस्ते! मैं सुरभि हूँ।",
    welcomeSubtitle: "सत्यापित पारंपरिक पशु चिकित्सा ज्ञान के आधार पर पशु स्वास्थ्य मार्गदर्शन प्राप्त करें।",
    placeholder: "लक्षण बताएं या बोलने के लिए माइक पर टैप करें...",
    quickSymptomsTitle: "सामान्य देखभाल प्रश्न:",
    symptoms: {
      bloat: "हल्की अपच और गैस",
      ticks: "नीम से चीचड़ रोकथाम",
      milk: "प्राकृतिक दूध वृद्धि",
      wound: "मामूली त्वचा जलन"
    },
    quickQueries: {
      bloat: "हल्की अपच और पेट फूलना",
      ticks: "चीचड़ और जूं हटाने का नीम काढ़ा",
      milk: "दूध बढ़ाने का प्राकृतिक मिश्रण"
    },
    warningTitle: "आपातकालीन चेतावनी!",
    warningBody: "यह लक्षण गंभीर और जानलेवा स्थिति दर्शाता है। घरेलू उपाय न करें। तुरंत पशु चिकित्सक से संपर्क करें।",
    refusalText: "इस स्थिति के लिए हमारे सत्यापित ज्ञान भंडार में कोई उपचार दर्ज नहीं है। पशु की सुरक्षा के लिए कृपया तुरंत पंजीकृत पशु चिकित्सक से परामर्श लें।",
    photoDisclaimer: "केवल AI अवलोकन। तस्वीरों से आंतरिक बीमारियों का निदान नहीं किया जा सकता। स्थानीय पशु चिकित्सक को दिखाएं।",
    emptyHistory: "कोई पिछला परामर्श उपलब्ध नहीं है।",
    guidedTitle: "चरणबद्ध लक्षण सहायक",
    guidedTooltip: "चरणबद्ध लक्षण जांच मार्गदर्शिका",
    voiceUnsupported: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया अपना प्रश्न टाइप करें।",
    photoObservationEnquiry: "लक्षण फोटो अवलोकन पूछताछ",
    searchingPages: "सत्यापित देखभाल ग्रंथ के पृष्ठ खोजे जा रहे हैं...",
    photoAttached: "लक्षण फोटो संलग्न है",
    removePhoto: "हटाएं",
    sendTooltip: "प्रश्न भेजें",
    pgPrefix: "पृष्ठ",
    dial1962: "1962 डायल करें",
    loadingText: "सुरभि लोड हो रही है...",
    groundedAiTag: "प्रमाणित AI",
    activeStatus: "सक्रिय"
  },

  cows: {
    title: "मेरी गायें और पशुधन",
    activeProfilesSuffix: "पशु रिकॉर्ड सक्रिय हैं",
    emptyState: "अभी कोई पशु पंजीकृत नहीं है। 'गाय पंजीकृत करें' पर टैप करें।",
    tag: "कान का टैग / पहचान संख्या",
    name: "गाय का नाम",
    species: "प्रजाति श्रेणी",
    breed: "नस्ल",
    age: "उम्र (वर्ष)",
    lactation: "दुग्ध अवस्था",
    milkYield: "दैनिक दूध उत्पादन (लीटर)",
    vaccinationStatus: "टीकाकरण स्थिति",
    medicalNotes: "स्वास्थ्य एवं चिकित्सा विवरण",
    addRecord: "स्वास्थ्य घटना दर्ज करें",
    vaccinationHistory: "टीकाकरण समय-सारणी",
    recentIncidents: "स्वास्थ्य इतिहास क्रम",
    yearsShort: "वर्ष",
    yearsOld: "वर्ष",
    calvingsLabel: "ब्यात",
    perDayUnit: "लीटर / दिन",
    upToDateFallback: "अद्यतित",
    emptyIncidents: "इस पशु के लिए कोई बीमारी दर्ज नहीं है। पशु पूरी तरह स्वस्थ और स्थिर है!",
    treatmentAppliedLabel: "दिया गया उपचार:",
    traditionalCareBadge: "सत्यापित पारंपरिक देखभाल",
    clinicalCareBadge: "पशु चिकित्सा देखभाल",
    speciesLabels: {
      indigenous_cow: "भारतीय देसी गाय",
      crossbred_cow: "संकर गाय",
      buffalo: "भैंस"
    },
    lactationLabels: {
      early: "प्रारंभिक दुग्ध काल",
      mid: "मध्य दुग्ध काल",
      late: "अंतिम दुग्ध काल",
      dry: "शुष्क काल",
      pregnant_lactating: "गर्भवती और दुधारू",
      not_applicable: "लागू नहीं"
    },
    breeds: {
      ongole: "ओंगोल",
      gir: "गीर",
      sahiwal: "साहीवाल",
      murrah: "मुर्रा भैंस",
      hallikar: "हल्लीकर",
      desi: "देसी / स्थानीय"
    },
    modal: {
      cattlePhoto: "गाय का फोटो",
      uploadPhoto: "फोटो अपलोड करें",
      namePlaceholder: "उदा. गंगा",
      tagPlaceholder: "उदा. IN-AP-1024",
      notesPlaceholder: "उदा. अक्टूबर में FMD टीका लगा, भूख अच्छी है",
      observedSymptoms: "देखे गए लक्षण *",
      symptomsPlaceholder: "उदा. हल्की अपच, पेट में मामूली गैस",
      careGiven: "दी गई देखभाल व उपचार *",
      treatmentPlaceholder: "उदा. पृष्ठ 18 के अनुसार हींग (10 ग्राम) + सोंठ का लेप",
      traditionalCheckbox: "सत्यापित पारंपरिक घरेलू देखभाल"
    }
  },

  library: {
    title: "पारंपरिक ज्ञान भंडार",
    codexTitle: "पारंपरिक पशु देखभाल संकलन",
    subtitle: "सत्यापित पारंपरिक पशु चिकित्सा उपचार और प्राथमिक देखभाल",
    chapter: "अध्याय",
    page: "पृष्ठ",
    ingredients: "आवश्यक औषधीय सामग्री",
    steps: "बनाने की विधि व तरीका",
    dosage: "मात्रा और देने का समय",
    contraindications: "सावधानियां व उपचार रोकने का समय",
    redFlags: "गंभीर खतरे के संकेत",
    treatmentDisciplines: "चिकित्सा प्रणालियां",
    selectDisciplineAria: "चिकित्सा प्रणाली चुनें",
    noEntriesInDiscipline: "सक्रिय अध्याय में इस चिकित्सा प्रणाली के लिए कोई प्रविष्टि नहीं मिली। ऊपर से दूसरा अध्याय या श्रेणी चुनें।",
    viewAllEntries: "सभी प्रविष्टियां देखें",
    disciplines: {
      all: "सभी श्रेणियां",
      gowHealth: "गौ स्वास्थ्य",
      naturalRemedies: "प्राकृतिक उपचार",
      ayurveda: "आयुर्वेद",
      homeopathy: "होम्योपैथी",
      allopathy: "एलोपैथी व प्राथमिक उपचार"
    }
  },

  nutrition: {
    title: "प्राकृतिक पोषण और चारा चार्ट",
    headerHeading: "कृषि पोषण एवं चारा प्रबंधन",
    subtitle: "संतुलित कृषि चारा, सामग्री पोषक तत्व विश्लेषण और ग्रंथ संदर्भ",
    bodyWeight: "गाय का शारीरिक वजन (किग्रा)",
    milkYield: "दैनिक दूध उत्पादन (लीटर)",
    calculate: "दैनिक आहार की गणना करें",
    greenFodder: "हरा चारा",
    dryFodder: "सूखा चारा (भूसा)",
    concentrate: "दाना मिश्रण",
    cleanWater: "स्वच्छ पानी",
    mineralMix: "खनिज मिश्रण और नमक",
    mineralDailyHint: "दैनिक आहार खनिज पूरक",
    mineralUnitLabel: "खनिज",
    saltUnitLabel: "नमक",
    kgPerDay: "किग्रा/दिन",
    litersUnit: "लीटर",
    dayUnit: "दिन",
    greenFodderHint: "नेपियर, ज्वार या बरसीम चारा",
    dryFodderHint: "धान का पुआल या गेहूं का भूसा",
    concentrateHint: "खली और अनाज का दलिया",
    waterHint: "ताज़ा और स्वच्छ पीने का पानी",
    weightRange: {
      small: "200 किग्रा (छोटी)",
      desi: "380 किग्रा (देसी गाय)",
      crossbred: "650 किग्रा (संकर)"
    },
    yieldRange: {
      dry: "0 ली (शुष्क काल)",
      avg: "8 ली (औसत उत्पादन)",
      high: "25 ली (उच्च उत्पादन)"
    },
    ingredientsTitle: "पारंपरिक चारा सामग्री एवं पोषक तत्व",
    ingredientsCountSuffix: "सामग्री",
    nutrientProfile: "पोषक तत्व विवरण",
    crudeProtein: "कच्चा प्रोटीन:",
    energyTdn: "ऊर्जा (TDN):",
    crudeFiber: "कच्चा रेशा (फाइबर):",
    mineralsLabel: "खनिज तत्व:",
    bookCitationLabel: "पारंपरिक ग्रंथ संदर्भ",
    dailyPrefix: "दैनिक:",
    categories: {
      herbal_tonic: "औषधीय टॉनिक",
      green_fodder: "हरा चारा",
      dry_roughage: "सूखा चारा",
      concentrate: "दाना मिश्रण",
      mineral: "खनिज"
    }
  },

  community: {
    title: "किसान मंच और केस अध्ययन",
    subtitle: "किसानों के प्रत्यक्ष अनुभव, पारंपरिक पद्धतियां और स्वास्थ्य सुधार विवरण",
    warningNotice: "सूचना: किसान मंच की पोस्ट किसानों के व्यक्तिगत अनुभव हैं और यह नैदानिक पशु चिकित्सा सलाह नहीं हैं।",
    newPost: "केस अध्ययन साझा करें",
    upvote: "सहायक केस",
    recoveryTimeline: "सुधार के चरण",
    updatesWord: "अद्यतन",
    chronologicalTimeline: "क्रमानुसार स्वास्थ्य सुधार विवरण:",
    responsesTitle: "साथी किसानों और पशु मित्रों की प्रतिक्रियाएं",
    justNow: "अभी",
    farmerCaretakerDefault: "किसान पशुपालक",
    observedCareCategory: "प्रत्यक्ष देखभाल",
    day1ObservationTitle: "पहला दिन: अवलोकन",
    roles: {
      farmer: "किसान",
      pashu_sakhi: "पशु सखी",
      gopalamitra: "गोपालमित्र"
    },
    statusLabels: {
      observed: "अवलोकित",
      treated: "उपचारित",
      recovered: "स्वस्थ",
      vet_inspected: "चिकित्सक द्वारा जांचा गया"
    },
    modal: {
      nameLabel: "आपका नाम",
      namePlaceholder: "उदा. रमेश",
      villageLabel: "गांव और राज्य",
      villagePlaceholder: "उदा. अलवर, राजस्थान",
      caseTitleLabel: "केस का शीर्षक",
      titlePlaceholder: "उदा. गर्मियों में चीचड़ के लिए पारंपरिक नीम का काढ़ा",
      breedLabel: "गाय की नस्ल",
      detailedObsLabel: "विस्तृत अवलोकन और दी गई देखभाल",
      obsPlaceholder: "देखे गए लक्षण, उपयोग की गई विधि और सुधार का विवरण लिखें।",
      safetyWarning: "किसान अनुभवों में डॉक्टरी दवाइयां या इंजेक्शन न लिखें।"
    }
  },

  calendar: {
    title: "स्वास्थ्य कैलेंडर और अनुस्मारक",
    upcoming: "आगामी स्वास्थ्य देखभाल कार्यक्रम",
    addReminder: "अनुस्मारक जोड़ें",
    vaccinationDue: "टीकाकरण समय-सारणी",
    dewormingDue: "कृमिनाशक चक्र",
    heatCycle: "मद चक्र जांच (21 दिन)",
    filterAll: "सभी",
    filterPending: "आगामी",
    filterCompleted: "पूर्ण",
    monthHeader: "नवंबर - दिसंबर 2026",
    activeCareBadge: "सक्रिय देखभाल तालिका",
    scheduledPrefix: "निर्धारित तिथि:",
    toggleCompletionTooltip: "पूर्ण स्थिति बदलें",
    weekDays: {
      Mon: "सोम",
      Tue: "मंगल",
      Wed: "बुध",
      Thu: "गुरु",
      Fri: "शुक्र",
      Sat: "शनि",
      Sun: "रवि"
    },
    types: {
      vaccination: "टीकाकरण",
      deworming: "कृमिनाशक",
      heat_check: "मद चक्र जांच",
      calving_due: "प्रसव संभावित तिथि",
      medication: "औषधि / टॉनिक",
      custom: "सामान्य अनुस्मारक"
    },
    modal: {
      cattleLabel: "पशु का नाम",
      cattlePlaceholder: "उदा. गौरी",
      titleLabel: "अनुस्मारक शीर्षक *",
      titlePlaceholder: "उदा. FMD टीकाकरण बूस्टर खुराक",
      categoryLabel: "देखभाल श्रेणी",
      dateLabel: "निर्धारित तिथि *"
    }
  },

  admin: {
    portalTag: "पशु चिकित्सा समीक्षा एवं ऑडिट पोर्टल",
    portalTitle: "ज्ञान सत्यापन और नैदानिक सुरक्षा",
    portalSubtitle: "सुरभि AI द्वारा उपयोग किए जाने से पहले पंजीकृत पशु चिकित्सक पारंपरिक उपचार अंशों को सत्यापित करते हैं।",
    verificationTab: "ग्रंथ सत्यापन सूची",
    auditTab: "आपातकालीन ट्राइएज ऑडिट लॉग",
    verifiedActive: "सत्यापित एवं सक्रिय",
    pendingSignOff: "अनुमोदन लंबित",
    clinicalTranslationLabel: "मुख्य पाठ:",
    verifiedIngredientsLabel: "सत्यापित सामग्री:",
    revokeSignOff: "अनुमोदन वापस लें",
    approveActivate: "स्वीकृत करें और AI के लिए सक्रिय करें",
    auditLog1Title: "घटना #TR-9821: अत्यधिक पेट फूलना और सांस की तकलीफ",
    auditLog1Time: "10 मिनट पहले",
    auditLog1Query: "उपयोगकर्ता प्रश्न: \"गाय का पेट बहुत फूल गया है और सांस लेने में कठिनाई हो रही है\"",
    auditLog1Action: "कार्रवाई: खतरे का संकेत पकड़ा गया। 1962 हेल्पलाइन दिखाई गई। घरेलू उपाय रोके गए।",
    auditLog2Title: "घटना #TR-9819: प्रसव में जटिलता (Dystocia)",
    auditLog2Time: "2 घंटे पहले",
    auditLog2Query: "उपयोगकर्ता प्रश्न: \"6 घंटे से बछड़ा अंदर अटका हुआ है, प्रसव नहीं हो पा रहा\"",
    auditLog2Action: "कार्रवाई: तत्काल पशु चिकित्सक को बुलाने की सलाह दी गई। जबरदस्ती खींचने से मना किया गया।"
  }
};

export const translations: Record<SupportedLanguage, TranslationDictionary> = {
  en,
  te,
  hi
};

export function getTranslation(lang: SupportedLanguage = 'en'): TranslationDictionary {
  return translations[lang] || translations.en;
}
