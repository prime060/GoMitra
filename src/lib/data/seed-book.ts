import { BookChapter, BookChunk, SupportedLanguage } from '../types';

export const SEED_CHAPTERS: BookChapter[] = [
  {
    id: "ch-1",
    chapter_number: 1,
    title_te: "జీర్ణకోశ సంబంధిత చికిత్సలు",
    title_en: "Digestive Disorders and Natural Relief",
    title_hi: "पाचन संबंधी विकार और प्राकृतिक उपचार",
    description: "Traditional remedies for cattle indigestion, mild tympany, loss of appetite, and loose stools.",
    description_te: "పశువుల అజీర్తి, తేలికపాటి కడుపు ఉబ్బరం, ఆకలి మందగించడం మరియు విరేచనాలకు సాంప్రదాయ చికిత్సలు.",
    description_hi: "पशुओं की अपच, हल्की अफरा (गैस), भूख की कमी और दस्त के लिए पारंपरिक उपचार।",
    page_start: 12,
    page_end: 45
  },
  {
    id: "ch-2",
    chapter_number: 2,
    title_te: "చర్మ సంరక్షణ మరియు బాహ్య పరాన్నజీవుల నివారణ",
    title_en: "Skin Care and External Parasite Management",
    title_hi: "त्वचा देखभाल और बाहरी परजीवी प्रबंधन",
    description: "Herbal applications for tick wash, lice, skin itching, and minor superficial cuts.",
    description_te: "గోమార్లు, పేలు, చర్మ దురద మరియు చిన్న పైపై గాయాలకు మూలికా లేపనాలు & కషాయాలు.",
    description_hi: "चीचड़, जूं, त्वचा की खुजली और मामूली ऊपरी घावों के लिए हर्बल उपचार।",
    page_start: 46,
    page_end: 88
  },
  {
    id: "ch-3",
    chapter_number: 3,
    title_te: "పాడి అభివృద్ధి మరియు సాంప్రదాయ పోషకాహారం",
    title_en: "Lactation Enhancement and Natural Nutrition",
    title_hi: "दुग्ध उत्पादन वृद्धि और प्राकृतिक पोषण",
    description: "Galactagogues, balanced traditional fodder mixes, and summer hydration strategies.",
    description_te: "పాల వృద్ధికి సహజ ఔషధాలు, సమతుల్య సాంప్రదాయ మేత మిశ్రమాలు మరియు వేసవి నీటి సంరక్షణ.",
    description_hi: "दूध बढ़ाने वाले प्राकृतिक नुस्खे, संतुलित पारंपरिक चारा मिश्रण और गर्मियों में जल संरक्षण।",
    page_start: 89,
    page_end: 130
  },
  {
    id: "ch-4",
    chapter_number: 4,
    title_te: "అత్యవసర హెచ్చరికలు మరియు పశువైద్య మార్గదర్శకాలు",
    title_en: "Emergency Warning Signs and Veterinary Protocols",
    title_hi: "आपातकालीन चेतावनी संकेत और पशु चिकित्सा प्रोटोकॉल",
    description: "Critical signs requiring immediate registered veterinary intervention. When NOT to use home remedies.",
    description_te: "తక్షణ నమోదిత పశువైద్య సహాయం అవసరమైన తీవ్ర ప్రమాద లక్షణాలు. ఇంటి చిట్కాలు ఎప్పుడు వాడకూడదు.",
    description_hi: "गंभीर संकेत जिनमें तुरंत पंजीकृत पशु चिकित्सक की आवश्यकता होती है। घरेलू उपाय कब नहीं करने चाहिए।",
    page_start: 131,
    page_end: 160
  }
];

export const SEED_CHUNKS: BookChunk[] = [
  {
    id: "chunk-101",
    chapter_id: "ch-1",
    section_title: "సాధారణ కడుపు ఉబ్బరం మరియు అజీర్తి నివారణ (Mild Bloat & Indigestion)",
    section_title_en: "Mild Bloat & Indigestion",
    section_title_te: "సాధారణ కడుపు ఉబ్బరం మరియు అజీర్తి నివారణ (Mild Bloat & Indigestion)",
    section_title_hi: "हल्का पेट फूलना और अपच (Mild Bloat & Indigestion)",
    page_number: 18,
    content_te: "పశువు మేత మేయకపోవడం, కడుపు కొద్దిగా ఉబ్బడం మరియు నెమరు వేయడం మందగించినప్పుడు ప్రాథమిక సాంప్రదాయ చికిత్స: ఇంగువ (10 గ్రాములు), శొంఠి పొడి (25 గ్రాములు), మిరియాలు (10 గ్రాములు), సైంధవ లవణం (20 గ్రాములు), తాజా తమలపాకులు (5 సంఖ్య). అన్నింటినీ మెత్తగా నూరి బెల్లం లేదా అరటిపండుతో కలిపి ముద్దగా చేసి నాలుకపై రాయాలి. పశువును నెమ్మదిగా నడిపించాలి.",
    content_en: "For initial mild indigestion, dullness, mild abdominal fullness, and reduced rumination: Take 10g Asafoetida (Hing), 25g Dry Ginger Powder (Sonth), 10g Black Pepper, 20g Rock Salt, and 5 fresh Betel Leaves. Grind together into a paste, blend with 50g jaggery, and administer gently onto the tongue. Keep the animal standing and walk slowly for 15 minutes.",
    content_hi: "हल्की अपच, पेट में मामूली गैस और जुगाली कम होने पर: 10 ग्राम हींग, 25 ग्राम सोंठ, 10 ग्राम काली मिर्च, 20 ग्राम सेंधा नमक और 5 ताजे पान के पत्ते। सबको पीसकर 50 ग्राम गुड़ में मिलाकर लड्डू बनाकर जीभ पर लगाएं। पशु को धीरे-धीरे टहलाएं।",
    symptoms_addressed: ["mild bloat", "loss of rumination", "indigestion", "anorexia", "కడుపు ఉబ్బరం", "నెమరు", "అజీర్తి", "पेट फूलना", "अपच", "जुगाली", "गैस", "हल्की अपच"],
    target_conditions: ["Mild Tympany", "Simple Indigestion"],
    ingredients: [
      "Asafoetida / Hing (10g)",
      "Dry Ginger / Sonth (25g)",
      "Black Pepper (10g)",
      "Rock Salt (20g)",
      "Fresh Betel Leaves (5 pcs)",
      "Organic Jaggery (50g)"
    ],
    ingredients_te: [
      "ఇంగువ (10 గ్రాములు)",
      "శొంఠి పొడి (25 గ్రాములు)",
      "మిరియాలు (10 గ్రాములు)",
      "సైంధవ లవణం (20 గ్రాములు)",
      "తాజా తమలపాకులు (5 ఆకులు)",
      "సేంద్రియ బెల్లం (50 గ్రాములు)"
    ],
    ingredients_hi: [
      "हींग (10 ग्राम)",
      "सोंठ पाउडर (25 ग्राम)",
      "काली मिर्च (10 ग्राम)",
      "सेंधा नमक (20 ग्राम)",
      "ताजे पान के पत्ते (5 पत्ते)",
      "जैविक गुड़ (50 ग्राम)"
    ],
    preparation_steps: [
      "Grind black pepper and dry ginger into a fine powder.",
      "Crush betel leaves and blend with asafoetida and rock salt.",
      "Mix thoroughly with jaggery to form a sticky paste bolus."
    ],
    preparation_steps_te: [
      "మిరియాలు మరియు శొంఠిని మెత్తటి పొడిగా నూరాలి.",
      "తమలపాకులను నలిపి ఇంగువ మరియు సైంధవ లవణంతో కలపాలి.",
      "వీటన్నింటినీ బెల్లంతో బాగా కలిపి ముద్దగా తయారు చేయాలి."
    ],
    preparation_steps_hi: [
      "काली मिर्च और सोंठ को पीसकर बारीक चूर्ण बना लें।",
      "पान के पत्तों को कुचलकर हींग और सेंधा नमक के साथ मिलाएं।",
      "गुड़ के साथ अच्छी तरह मिलाकर मुलायम लड्डू (बोलस) तैयार करें।"
    ],
    dosage_and_administration: "Administer orally as a bolus onto the tongue. Repeat once after 4 hours if slight bloating persists. Maximum 2 doses.",
    dosage_te: "నాలుకపై ముద్దలాగా నోటి ద్వారా పెట్టాలి. తేలికపాటి ఉబ్బరం కొనసాగితే 4 గంటల తర్వాత మరోసారి ఇవ్వండి. గరిష్టంగా 2 మోతాదులు మాత్రమే.",
    dosage_hi: "तैयार लड्डू को जीभ के ऊपर रखकर धीरे से खिलाएं। हल्का फुलाव बना रहने पर 4 घंटे बाद एक बार दोहराएं। अधिकतम 2 खुराक।",
    contraindications: "Never drench liquid into the throat when animal is struggling (risk of fatal aspiration pneumonia). Do not give if cow cannot stand.",
    contraindications_te: "పశువు ఆయాసపడుతున్నప్పుడు లేదా నిలబడలేని స్థితిలో ఉన్నప్పుడు గొంతులో ద్రవాలు పోయకూడదు (ఊపిరితిత్తులలోకి వెళ్లే ప్రమాదం ఉంది).",
    contraindications_hi: "पशु के छटपटाने या खड़े न हो पाने की स्थिति में गले में तरल न डालें (फेफड़ों में जाने का खतरा रहता है)।",
    red_flag_triggers: [
      "Severe left flank distension like a drum",
      "Panting with tongue protruding",
      "Grunting in agony",
      "Frothing from mouth"
    ],
    is_verified: true
  },
  {
    id: "chunk-201",
    chapter_id: "ch-2",
    section_title: "గోమార్లు, పేలు మరియు బాహ్య పరాన్నజీవుల వేప కషాయం (Natural Tick & Lice Wash)",
    section_title_en: "Natural Tick & Lice Wash",
    section_title_te: "గోమార్లు, పేలు మరియు బాహ్య పరాన్నజీవుల వేప కషాయం (Natural Tick & Lice Wash)",
    section_title_hi: "चीचड़, जूं और बाहरी परजीवी नीम का काढ़ा (Natural Tick & Lice Wash)",
    page_number: 52,
    content_te: "పశువుల ఒంటిపై గోమార్లు, పేలు ఉన్నప్పుడు సహజ వేప కషాయం: తాజా వేప ఆకులు 1 కేజీ, వెల్లుల్లి రెబ్బలు 100 గ్రాములు, పసుపు 50 గ్రాములు, కర్పూరం 10 గ్రాములు. వేప ఆకులను 5 లీటర్ల నీటిలో సగం అయ్యే వరకు మరిగించాలి. చల్లారిన తర్వాత పసుపు, కర్పూరం కలపాలి. ఈ ద్రవాన్ని గుడ్డతో పశువు చర్మంపై ఎదురు దిశలో రుద్దాలి. కళ్లు మరియు నోటిలోకి పోకుండా జాగ్రత్త వహించాలి.",
    content_en: "For external control of cattle ticks and lice without chemical poisoning: Take 1 kg fresh Neem leaves, 100g Garlic cloves, 50g Turmeric powder, and 10g Camphor. Boil neem leaves in 5 litres of water until reduced by half. Allow to cool. Add turmeric, crushed garlic, and camphor. Sponge onto animal coat against hair direction. Avoid contact with eyes and nostrils.",
    content_hi: "पशुओं पर चीचड़, जूं और पिस्सू नियंत्रण के लिए: 1 किलो ताजी नीम की पत्तियां, 100 ग्राम लहसुन, 50 ग्राम हल्दी और 10 ग्राम कपूर। नीम की पत्तियों को 5 लीटर पानी में आधा रहने तक उबालें। ठंडा होने पर लहसुन, हल्दी और कपूर मिलाएं। कपड़े से पशु के शरीर पर बालों की उल्टी दिशा में लगाएं।",
    symptoms_addressed: ["ticks", "lice", "skin itching", "hair loss", "గోమార్లు", "పేలు", "చర్మ దురద", "चीचड़", "जूं", "खुजली", "नीम"],
    target_conditions: ["Ectoparasite Infestation", "Tick Infestation", "Lice Infestation"],
    ingredients: [
      "Fresh Neem Leaves (1 kg)",
      "Garlic Cloves (100g)",
      "Turmeric Powder (50g)",
      "Natural Camphor (10g)",
      "Clean Water (5 Litres)"
    ],
    ingredients_te: [
      "తాజా వేప ఆకులు (1 కేజీ)",
      "వెల్లుల్లి రెబ్బలు (100 గ్రాములు)",
      "పసుపు పొడి (50 గ్రాములు)",
      "సహజ కర్పూరం (10 గ్రాములు)",
      "శుభ్రమైన నీరు (5 లీటర్లు)"
    ],
    ingredients_hi: [
      "ताजी नीम की पत्तियां (1 किग्रा)",
      "लहसुन की कलियां (100 ग्राम)",
      "हल्दी पाउडर (50 ग्राम)",
      "शुद्ध कपूर (10 ग्राम)",
      "साफ पानी (5 लीटर)"
    ],
    preparation_steps: [
      "Boil neem leaves in 5L clean water until the liquid turns dark green and reduces to 2.5L.",
      "Filter the liquid and allow to cool to room temperature.",
      "Stir in turmeric powder and dissolved camphor crystals."
    ],
    preparation_steps_te: [
      "వేప ఆకులను 5 లీటర్ల శుభ్రమైన నీటిలో సగం (2.5 లీటర్లు) అయ్యే వరకు మరిగించాలి.",
      "ద్రవాన్ని వడగట్టి గది ఉష్ణోగ్రతకు చల్లార్చాలి.",
      "పసుపు పొడి, దంచిన వెల్లుల్లి మరియు కరిగించిన కర్పూరం బాగా కలపాలి."
    ],
    preparation_steps_hi: [
      "नीम की पत्तियों को 5 लीटर साफ पानी में उबालकर आधा (2.5 लीटर) रहने तक पकाएं।",
      "काढ़े को छानकर सामान्य तापमान तक ठंडा होने दें।",
      "इसमें हल्दी पाउडर, कुचला लहसुन और पिसा हुआ कपूर अच्छी तरह मिलाएं।"
    ],
    dosage_and_administration: "Apply externally using a clean cotton cloth once daily in the morning for 3 consecutive days. Keep animal in sun to dry.",
    dosage_te: "శుభ్రమైన నూలు గుడ్డతో ఉదయం పూట రోజుకు ఒకసారి చొప్పున వరుసగా 3 రోజులు పైకి మాత్రమే రాయాలి. ఆ తర్వాత పశువును ఎండలో ఆరనివ్వాలి.",
    dosage_hi: "साफ सूती कपड़े से लगातार 3 दिनों तक रोज़ सुबह केवल बाहरी त्वचा पर लगाएं। पशु को धूप में सूखने दें।",
    contraindications: "External application only. Do not let liquid enter eyes, ears, or fresh open deep wounds.",
    contraindications_te: "బాహ్య ప్రయోగం కొరకు మాత్రమే. కళ్లు, చెవులు లేదా లోతైన గాయాలలో ఈ ద్రవం పడకుండా జాగ్రత్త వహించండి.",
    contraindications_hi: "केवल बाहरी उपयोग के लिए। आंखों, कानों या गहरे खुले घावों में काढ़ा न जाने दें।",
    red_flag_triggers: [
      "High fever accompanying tick infestation (Suspected Babesiosis/Theileriosis)",
      "Red or coffee-coloured urine",
      "Severe anaemia with pale gums and eyes"
    ],
    is_verified: true
  },
  {
    id: "chunk-301",
    chapter_id: "ch-3",
    section_title: "పాడి ఆవులలో సహజ పాల ఉత్పత్తి పెంపుదల మిశ్రమం (Traditional Galactagogue Feed)",
    section_title_en: "Traditional Galactagogue Feed",
    section_title_te: "పాడి ఆవులలో సహజ పాల ఉత్పత్తి పెంపుదల మిశ్రమం (Traditional Galactagogue Feed)",
    section_title_hi: "दुधारू गायों में प्राकृतिक दूध वृद्धि मिश्रण (Traditional Galactagogue Feed)",
    page_number: 95,
    content_te: "ఈనిన 15 రోజుల తర్వాత ఆరోగ్యకరమైన ఆవులలో పాల ఉత్పత్తి సహజంగా మెరుగుపరచుటకు సాంప్రదాయ మిశ్రమం: మొలకెత్తిన మెంతులు (150 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు), జీలకర్ర (25 గ్రాములు), బెల్లం (100 గ్రాములు), ఉడికించిన బియ్యపు గంజి (2 లీటర్లు). మెంతులను మెత్తగా ఉడికించి బెల్లం, శతావరి మరియు జీలకర్ర పొడి కలిపి చల్లారిన గంజిలో పోసి సాయంత్రం వేళ ఇవ్వాలి. 10 రోజుల పాటు ఇవ్వవచ్చు.",
    content_en: "To naturally support milk letdown and quality after calving: Sprouted Fenugreek seeds (150g), Shatavari powder (Asparagus racemosus 25g), Cumin seeds (25g), Jaggery (100g), Boiled Rice gruel (2 Litres). Boil fenugreek seeds until soft. Blend with jaggery, cumin powder, and Shatavari. Mix into cooled rice gruel and feed once daily in the evening for 10-14 days.",
    content_hi: "ब्यात के बाद दूध की प्राकृतिक वृद्धि के लिए: अंकुरित मेथी (150 ग्राम), शतावरी चूर्ण (25 ग्राम), जीरा (25 ग्राम), गुड़ (100 ग्राम), चावल की कांजी (2 लीटर)। मेथी को उबालकर गुड़, जीरा और शतावरी मिलाएं। चावल के मांड में मिलाकर शाम को दें।",
    symptoms_addressed: ["low milk yield", "milk drop", "post-calving recovery", "పాల తగ్గుదల", "బలహీనత", "పాల ఉత్పత్తి", "दूध कम होना", "दूध बढ़ाने", "ब्यात"],
    target_conditions: ["Lactation Enhancement", "Post-Calving Vitality"],
    ingredients: [
      "Sprouted Fenugreek (150g)",
      "Shatavari Powder (25g)",
      "Cumin Seeds (25g)",
      "Organic Jaggery (100g)",
      "Rice Gruel (2 Litres)"
    ],
    ingredients_te: [
      "మొలకెత్తిన మెంతులు (150 గ్రాములు)",
      "శతావరి చూర్ణం (25 గ్రాములు)",
      "జీలకర్ర (25 గ్రాములు)",
      "సేంద్రియ బెల్లం (100 గ్రాములు)",
      "బియ్యపు గంజి (2 లీటర్లు)"
    ],
    ingredients_hi: [
      "अंकुरित मेथी दाना (150 ग्राम)",
      "शतावरी चूर्ण (25 ग्राम)",
      "जीरा (25 ग्राम)",
      "जैविक गुड़ (100 ग्राम)",
      "चावल की कांजी / मांड (2 लीटर)"
    ],
    preparation_steps: [
      "Soak and sprout fenugreek seeds overnight, then simmer until soft.",
      "Coarsely crush cumin seeds and warm lightly.",
      "Dissolve jaggery into warm boiled rice gruel and stir in all herbal powders."
    ],
    preparation_steps_te: [
      "మెంతులను రాత్రంతా నానబెట్టి మొలకలు వచ్చిన తర్వాత మెత్తగా ఉడికించాలి.",
      "జీలకర్రను కొద్దిగా వేయించి కచ్చాపచ్చాగా దంచాలి.",
      "గోరువెచ్చని బియ్యపు గంజిలో బెల్లం కరిగించి, అన్ని మూలికా పొడులను కలపాలి."
    ],
    preparation_steps_hi: [
      "मेथी दानों को रातभर भिगोकर अंकुरित करें, फिर नरम होने तक उबालें।",
      "जीरे को हल्का भूनकर दरदरा कूट लें।",
      "गुनगुने चावल के मांड में गुड़ घोलें और सभी औषधीय चूर्ण मिला दें।"
    ],
    dosage_and_administration: "Feed lukewarm in a clean trough once daily in the evening after milking for 10 to 14 days.",
    dosage_te: "పాలు పితికిన తర్వాత సాయంత్రం వేళ శుభ్రమైన తొట్టిలో గోరువెచ్చగా రోజుకు ఒకసారి 10 నుండి 14 రోజులు తినిపించండి.",
    dosage_hi: "दूध निकालने के बाद शाम को साफ नांद में गुनगुना मिश्रण 10 से 14 दिनों तक प्रतिदिन एक बार खिलाएं।",
    contraindications: "Do not feed during pregnancy trimesters (especially before calving). Only suitable for lactating cows in stable health.",
    contraindications_te: "చూడి కాలంలో (ముఖ్యంగా ఈనడానికి ముందు) ఈ మిశ్రమం ఇవ్వకూడదు. ఈనిన తర్వాత ఆరోగ్యంగా ఉన్న పాడి ఆవులకు మాత్రమే ఇవ్వాలి.",
    contraindications_hi: "गर्भावस्था के दौरान (विशेषकर ब्यात से पहले) इसे न खिलाएं। यह केवल स्वस्थ दुधारू गायों के लिए उपयुक्त है।",
    red_flag_triggers: [
      "Hard, hot, swollen udder (Mastitis)",
      "Blood or clots in milk",
      "Foul smelling milk",
      "High fever"
    ],
    is_verified: true
  },
  {
    id: "chunk-401",
    chapter_id: "ch-4",
    section_title: "తీవ్రమైన పొదుగు వాపు హెచ్చరిక మరియు ప్రాథమిక రక్షణ (Acute Mastitis Protocol)",
    section_title_en: "Acute Mastitis Protocol",
    section_title_te: "తీవ్రమైన పొదుగు వాపు హెచ్చరిక మరియు ప్రాథమిక రక్షణ (Acute Mastitis Protocol)",
    section_title_hi: "तीव्र थनैला चेतावनी और प्राथमिक सुरक्षा (Acute Mastitis Protocol)",
    page_number: 135,
    content_te: "పొదుగు ఎర్రబడి గట్టిపడటం, పాలు తీసేటప్పుడు నొప్పి, పాలలో రక్తపు చారలు లేదా పెరుగు వంటి గడ్డలు రావడం తీవ్రమైన పొదుగు వాపు (Mastitis) లక్షణం. ఇది బ్యాక్టీరియా సంక్రమణ వలన వస్తుంది. దీనికి ఏ విధమైన ఇంటి చిట్కాలు సరిపోవు! వెంటనే నమోదిత పశువైద్యుడి చేత యాంటీబయాటిక్స్ మరియు చికిత్స చేయించాలి. ప్రాథమికంగా: దూడను పాలు తాగనివ్వకూడదు, పొదుగును గోరువెచ్చని నీటితో కడిగి శుభ్రమైన గుడ్డతో తుడవాలి.",
    content_en: "When the udder is hot, rock-hard, tender to touch, or milk shows clots, watery yellow fluid, or blood: This is acute Mastitis, a bacterial infection. Home remedies cannot cure bacterial mastitis! Immediate veterinary antibiotic and anti-inflammatory therapy is mandatory. First-aid hygiene: Completely strip out infected milk safely away from shed floor, wash teats with mild antiseptic warm water, prevent calf suckling, and summon a veterinarian.",
    content_hi: "थन का गर्म होना, पत्थर जैसा सख्त होना, दूध में खून या थक्के आना तीव्र थनैला (Mastitis) का लक्षण है। घरेलू नुस्खे से इसका इलाज न करें! तुरंत पशु चिकित्सक से संपर्क करें। प्रभावित थन का दूध पूरी तरह निकाल दें और साफ रखें।",
    symptoms_addressed: ["hard udder", "blood in milk", "swollen teats", "mastitis", "పొదుగు వాపు", "పాలలో రక్తం", "थन में सूजन", "थनैला", "खून"],
    target_conditions: ["Acute Mastitis", "Bacterial Udder Infection"],
    ingredients: [
      "Clean Lukewarm Water",
      "Mild Antiseptic / Potassium Permanganate (1:1000 mild rinse)",
      "Clean Cotton Towel"
    ],
    ingredients_te: [
      "శుభ్రమైన గోరువెచ్చని నీరు",
      "తేలికపాటి యాంటీసెప్టిక్ / పొటాషియం పర్మాంగనేట్ ద్రావణం",
      "శుభ్రమైన నూలు గుడ్డ"
    ],
    ingredients_hi: [
      "साफ गुनगुना पानी",
      "हल्का एंटीसेप्टिक / लाल दवा (पोटैशियम परमैंगनेट घोल)",
      "साफ सूती कपड़ा"
    ],
    preparation_steps: [
      "Isolate the cow from the milking queue.",
      "Gently strip all infected secretions into a container with disinfectant (never on the shed floor).",
      "Call the nearest veterinary officer immediately."
    ],
    preparation_steps_te: [
      "పాలు పితికే వరుస నుండి ఈ ఆవును వేరు చేయండి.",
      "వ్యాధి సోకిన పాలను నేలపైన కాకుండా క్రిమిసంహారక ద్రావణం ఉన్న పాత్రలోకి జాగ్రత్తగా పితికేయండి.",
      "వెంటనే సమీప పశువైద్య అధికారిని సంప్రదించండి."
    ],
    preparation_steps_hi: [
      "गाय को अन्य दुधारू पशुओं की कतार से अलग रखें।",
      "संक्रमित दूध को फर्श पर न गिराकर कीटाणुनाशक घोल वाले बर्तन में सावधानी से निकाल दें।",
      "तुरंत निकटतम पशु चिकित्सा अधिकारी को बुलाएं।"
    ],
    dosage_and_administration: "Maintain strict hygiene. Administer medical treatments strictly under veterinary supervision.",
    dosage_te: "పూర్తి పరిశుభ్రత పాటించండి. వైద్య చికిత్సలను పశువైద్యుడి పర్యవేక్షణలో మాత్రమే అందించాలి.",
    dosage_hi: "कड़ी स्वच्छता बनाए रखें। दवाइयां केवल पंजीकृत पशु चिकित्सक की देखरेख में ही दें।",
    contraindications: "NEVER apply hot irritants, caustic pastes, or inject substances into the teat orifice without a vet.",
    contraindications_te: "పశువైద్యుడి సలహా లేకుండా పొదుగుపై కారం లేపనాలు రాయడం లేదా చనుమొనలోకి ఏదీ ఇంజెక్ట్ చేయడం ఎప్పటికీ చేయకూడదు.",
    contraindications_hi: "पशु चिकित्सक के बिना थन पर कोई तीखा लेप न लगाएं और न ही थन के छिद्र में कुछ डालें।",
    red_flag_triggers: [
      "High fever above 104°F",
      "Cow refusing to stand up",
      "Cold/blackened teat tissue (Gangrenous Mastitis)"
    ],
    is_verified: true
  }
];

export function getLocalizedBookChapter(chapter: BookChapter, lang: SupportedLanguage) {
  return {
    title: lang === 'te' ? chapter.title_te : lang === 'hi' ? chapter.title_hi : chapter.title_en,
    description:
      lang === 'te'
        ? chapter.description_te || chapter.description || ''
        : lang === 'hi'
        ? chapter.description_hi || chapter.description || ''
        : chapter.description || ''
  };
}

export function getLocalizedBookChunk(chunk: BookChunk, lang: SupportedLanguage) {
  return {
    sectionTitle:
      lang === 'te'
        ? chunk.section_title_te || chunk.section_title
        : lang === 'hi'
        ? chunk.section_title_hi || chunk.section_title
        : chunk.section_title_en || chunk.section_title,
    content:
      lang === 'te'
        ? chunk.content_te
        : lang === 'hi'
        ? chunk.content_hi
        : chunk.content_en,
    ingredients:
      lang === 'te'
        ? chunk.ingredients_te || chunk.ingredients
        : lang === 'hi'
        ? chunk.ingredients_hi || chunk.ingredients
        : chunk.ingredients,
    preparationSteps:
      lang === 'te'
        ? chunk.preparation_steps_te || chunk.preparation_steps
        : lang === 'hi'
        ? chunk.preparation_steps_hi || chunk.preparation_steps
        : chunk.preparation_steps,
    dosage:
      lang === 'te'
        ? chunk.dosage_te || chunk.dosage_and_administration
        : lang === 'hi'
        ? chunk.dosage_hi || chunk.dosage_and_administration
        : chunk.dosage_and_administration,
    contraindications:
      lang === 'te'
        ? chunk.contraindications_te || chunk.contraindications || ''
        : lang === 'hi'
        ? chunk.contraindications_hi || chunk.contraindications || ''
        : chunk.contraindications || ''
  };
}

export function findMatchingChunks(query: string): BookChunk[] {
  const q = query.toLowerCase();
  return SEED_CHUNKS.filter(chunk => {
    const textMatch = 
      chunk.content_en.toLowerCase().includes(q) ||
      chunk.content_te.toLowerCase().includes(q) ||
      chunk.content_hi.toLowerCase().includes(q) ||
      chunk.section_title.toLowerCase().includes(q) ||
      (chunk.section_title_hi?.toLowerCase().includes(q) ?? false);

    const symptomMatch = chunk.symptoms_addressed.some(s => q.includes(s.toLowerCase()) || s.toLowerCase().includes(q));
    const conditionMatch = chunk.target_conditions.some(c => q.includes(c.toLowerCase()));
    const ingredientMatch = chunk.ingredients.some(i => q.includes(i.toLowerCase()));

    return textMatch || symptomMatch || conditionMatch || ingredientMatch;
  });
}
