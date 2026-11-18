import { BookChapter, BookChunk } from '../types';

export const SEED_CHAPTERS: BookChapter[] = [
  {
    id: "ch-1",
    chapter_number: 1,
    title_te: "జీర్ణకోశ సంబంధిత చికిత్సలు",
    title_en: "Digestive Disorders and Natural Relief",
    title_hi: "पाचन संबंधी विकार और प्राकृतिक उपचार",
    description: "Traditional remedies for cattle indigestion, mild tympany, loss of appetite, and loose stools.",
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
    page_start: 131,
    page_end: 160
  },
  {
    id: "ch-5",
    chapter_number: 5,
    title_te: "సహాయక సంరక్షణ మరియు హోమియోపతి మార్గదర్శకాలు",
    title_en: "Supportive Care and Homeopathic Indications",
    title_hi: "सहायक देखभाल और होम्योपैथी दिशानिर्देश",
    description: "Gentle non-invasive supportive indications for mild muscular fatigue, minor trauma, and heat stress in cattle.",
    page_start: 161,
    page_end: 185
  }
];

export const SEED_CHUNKS: BookChunk[] = [
  {
    id: "chunk-101",
    chapter_id: "ch-1",
    section_title: "సాధారణ కడుపు ఉబ్బరం మరియు అజీర్తి నివారణ (Mild Bloat & Indigestion)",
    page_number: 18,
    content_te: "పశువు మేత మేయకపోవడం, కడుపు కొద్దిగా ఉబ్బడం మరియు నెమరు వేయడం మందగించినప్పుడు ప్రాథమిక సాంప్రదాయ చికిత్స: ఇంగువ (10 గ్రాములు), శొంఠి పొడి (25 గ్రాములు), మిరియాలు (10 గ్రాములు), సైంధవ లవణం (20 గ్రాములు), తాజా తమలపాకులు (5 సంఖ్య). అన్నింటినీ మెత్తగా నూరి బెల్లం లేదా అరటిపండుతో కలిపి ముద్దగా చేసి నాలుకపై రాయాలి. పశువును నెమ్మదిగా నడిపించాలి.",
    content_en: "For initial mild indigestion, dullness, mild abdominal fullness, and reduced rumination: Take 10g Asafoetida (Hing), 25g Dry Ginger Powder (Sonth), 10g Black Pepper, 20g Rock Salt, and 5 fresh Betel Leaves. Grind together into a paste, blend with 50g jaggery, and administer gently onto the tongue. Keep the animal standing and walk slowly for 15 minutes.",
    content_hi: "हल्की अपच, पेट में मामूली गैस और जुगाली कम होने पर: 10 ग्राम हींग, 25 ग्राम सोंठ, 10 ग्राम काली मिर्च, 20 ग्राम सेंधा नमक और 5 ताजे पान के पत्ते। सबको पीसकर 50 ग्राम गुड़ में मिलाकर लड्डू बनाकर जीभ पर लगाएं। पशु को धीरे-धीरे टहलाएं।",
    symptoms_addressed: ["mild bloat", "loss of rumination", "indigestion", "anorexia", "కడుపు ఉబ్బరం", "నెమరు", "అజీర్తి", "पेट फूलना", "अपच"],
    target_conditions: ["Mild Tympany", "Simple Indigestion"],
    ingredients: [
      "Asafoetida / Hing (10g)",
      "Dry Ginger / Sonth (25g)",
      "Black Pepper (10g)",
      "Rock Salt (20g)",
      "Fresh Betel Leaves (5 pcs)",
      "Organic Jaggery (50g)"
    ],
    preparation_steps: [
      "Grind black pepper and dry ginger into a fine powder.",
      "Crush betel leaves and blend with asafoetida and rock salt.",
      "Mix thoroughly with jaggery to form a sticky paste bolus."
    ],
    dosage_and_administration: "Administer orally as a bolus onto the tongue. Repeat once after 4 hours if slight bloating persists. Maximum 2 doses.",
    contraindications: "Never drench liquid into the throat when animal is struggling (risk of fatal aspiration pneumonia). Do not give if cow cannot stand.",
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
    page_number: 52,
    content_te: "పశువుల ఒంటిపై గోమార్లు, పేలు ఉన్నప్పుడు సహజ వేప కషాయం: తాజా వేప ఆకులు 1 కేజీ, వెల్లుల్లి రెబ్బలు 100 గ్రాములు, పసుపు 50 గ్రాములు, కర్పూరం 10 గ్రాములు. వేప ఆకులను 5 లీటర్ల నీటిలో సగం అయ్యే వరకు మరిగించాలి. చల్లారిన తర్వాత పసుపు, కర్పూరం కలపాలి. ఈ ద్రవాన్ని గుడ్డతో పశువు చర్మంపై ఎదురు దిశలో రుద్దాలి. కళ్లు మరియు నోటిలోకి పోకుండా జాగ్రత్త వహించాలి.",
    content_en: "For external control of cattle ticks and lice without chemical poisoning: Take 1 kg fresh Neem leaves, 100g Garlic cloves, 50g Turmeric powder, and 10g Camphor. Boil neem leaves in 5 litres of water until reduced by half. Allow to cool. Add turmeric, crushed garlic, and camphor. Sponge onto animal coat against hair direction. Avoid contact with eyes and nostrils.",
    content_hi: "पशुओं पर चीचड़, जूं और पिस्सू नियंत्रण के लिए: 1 किलो ताजी नीम की पत्तियां, 100 ग्राम लहसुन, 50 ग्राम हल्दी और 10 ग्राम कपूर। नीम की पत्तियों को 5 लीटर पानी में आधा रहने तक उबालें। ठंडा होने पर लहसुन, हल्दी और कपूर मिलाएं। कपड़े से पशु के शरीर पर लगाएं।",
    symptoms_addressed: ["ticks", "lice", "skin itching", "hair loss", "గోమార్లు", "పేలు", "చర్మ దురద", "चीचड़", "जूं"],
    target_conditions: ["Ectoparasite Infestation", "Tick Infestation", "Lice Infestation"],
    ingredients: [
      "Fresh Neem Leaves (1 kg)",
      "Garlic Cloves (100g)",
      "Turmeric Powder (50g)",
      "Natural Camphor (10g)",
      "Clean Water (5 Litres)"
    ],
    preparation_steps: [
      "Boil neem leaves in 5L clean water until the liquid turns dark green and reduces to 2.5L.",
      "Filter the liquid and allow to cool to room temperature.",
      "Stir in turmeric powder and dissolved camphor crystals."
    ],
    dosage_and_administration: "Apply externally using a clean cotton cloth once daily in the morning for 3 consecutive days. Keep animal in sun to dry.",
    contraindications: "External application only. Do not let liquid enter eyes, ears, or fresh open deep wounds.",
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
    page_number: 95,
    content_te: "ఈనిన 15 రోజుల తర్వాత ఆరోగ్యకరమైన ఆవులలో పాల ఉత్పత్తి సహజంగా మెరుగుపరచుటకు సాంప్రదాయ మిశ్రమం: మొలకెత్తిన మెంతులు (150 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు), జీలకర్ర (25 గ్రాములు), బెల్లం (100 గ్రాములు), ఉడికించిన బియ్యపు గంజి (2 లీటర్లు). మెంతులను మెత్తగా ఉడికించి బెల్లం, శతావరి మరియు జీలకర్ర పొడి కలిపి చల్లారిన గంజిలో పోసి సాయంత్రం వేళ ఇవ్వాలి. 10 రోజుల పాటు ఇవ్వవచ్చు.",
    content_en: "To naturally support milk letdown and quality after calving: Sprouted Fenugreek seeds (150g), Shatavari powder (Asparagus racemosus 25g), Cumin seeds (25g), Jaggery (100g), Boiled Rice gruel (2 Litres). Boil fenugreek seeds until soft. Blend with jaggery, cumin powder, and Shatavari. Mix into cooled rice gruel and feed once daily in the evening for 10-14 days.",
    content_hi: "ब्यात के बाद दूध की प्राकृतिक वृद्धि के लिए: अंकुरित मेथी (150 ग्राम), शतावरी चूर्ण (25 ग्राम), जीरा (25 ग्राम), गुड़ (100 ग्राम), चावल की कांजी (2 लीटर)। मेथी को उबालकर गुड़, जीरा और शतावरी मिलाएं। चावल के मांड में मिलाकर शाम को दें।",
    symptoms_addressed: ["low milk yield", "milk drop", "post-calving recovery", "పాల తగ్గుదల", "బలహీనత", "दूध कम होना"],
    target_conditions: ["Lactation Enhancement", "Post-Calving Vitality"],
    ingredients: [
      "Sprouted Fenugreek / Menthulu (150g)",
      "Shatavari Powder (25g)",
      "Cumin Seeds / Jeera (25g)",
      "Organic Jaggery (100g)",
      "Rice Gruel / Ganji (2 Litres)"
    ],
    preparation_steps: [
      "Soak and sprout fenugreek seeds overnight, then simmer until soft.",
      "Coarsely crush cumin seeds and warm lightly.",
      "Dissolve jaggery into warm boiled rice gruel and stir in all herbal powders."
    ],
    dosage_and_administration: "Feed lukewarm in a clean trough once daily in the evening after milking for 10 to 14 days.",
    contraindications: "Do not feed during pregnancy trimesters (especially before calving). Only suitable for lactating cows in stable health.",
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
    page_number: 135,
    content_te: "పొదుగు ఎర్రబడి గట్టిపడటం, పాలు తీసేటప్పుడు నొప్పి, పాలలో రక్తపు చారలు లేదా పెరుగు వంటి గడ్డలు రావడం తీవ్రమైన పొదుగు వాపు (Mastitis) లక్షణం. ఇది బ్యాక్టీరియా సంక్రమణ వలన వస్తుంది. దీనికి ఏ విధమైన ఇంటి చిట్కాలు సరిపోవు! వెంటనే నమోదిత పశువైద్యుడి చేత యాంటీబయాటిక్స్ మరియు చికిత్స చేయించాలి. ప్రాథమికంగా: దూడను పాలు తాగనివ్వకూడదు, పొదుగును గోరువెచ్చని నీటితో కడిగి శుభ్రమైన గుడ్డతో తుడవాలి.",
    content_en: "When the udder is hot, rock-hard, tender to touch, or milk shows clots, watery yellow fluid, or blood: This is acute Mastitis, a bacterial infection. Home remedies cannot cure bacterial mastitis! Immediate veterinary antibiotic and anti-inflammatory therapy is mandatory. First-aid hygiene: Completely strip out infected milk safely away from shed floor, wash teats with mild antiseptic warm water, prevent calf suckling, and summon a veterinarian.",
    content_hi: "थन का गर्म होना, पत्थर जैसा सख्त होना, दूध में खून या थक्के आना तीव्र थनैला (मैस्टाइटिस) का लक्षण है। घरेलू नुस्खे से इसका इलाज न करें! तुरंत पशु चिकित्सक से संपर्क करें। प्रभावित थन का दूध पूरी तरह निकाल दें और साफ रखें।",
    symptoms_addressed: ["hard udder", "blood in milk", "swollen teats", "mastitis", "పొదుగు వాపు", "పాలలో రక్తం", "थन में सूजन"],
    target_conditions: ["Acute Mastitis", "Bacterial Udder Infection"],
    ingredients: [
      "Clean Lukewarm Water",
      "Mild Antiseptic / Potassium Permanganate (1:1000 mild rinse)",
      "Clean Cotton Towel"
    ],
    preparation_steps: [
      "Isolate the cow from the milking queue.",
      "Gently strip all infected secretions into a container with disinfectant (never on the shed floor).",
      "Call the nearest veterinary officer immediately."
    ],
    dosage_and_administration: "Maintain strict hygiene. Administer medical treatments strictly under veterinary supervision.",
    contraindications: "NEVER apply hot irritants, caustic pastes, or inject substances into the teat orifice without a vet.",
    red_flag_triggers: [
      "High fever above 104°F",
      "Cow refusing to stand up",
      "Cold/blackened teat tissue (Gangrenous Mastitis)"
    ],
    is_verified: true
  },
  {
    id: "chunk-501",
    chapter_id: "ch-5",
    section_title: "నడక శ్రమ, స్వల్ప బెణుకు మరియు కండరాల అలసటకు సహాయక సంరక్షణ (Muscular Fatigue & Sprain Support)",
    page_number: 168,
    content_te: "ఎక్కువ దూరం నడవడం లేదా బరువు లాగడం వలన పశువులలో కండరాల నొప్పి, స్వల్ప బెణుకు వచ్చినప్పుడు సాంప్రదాయ విశ్రాంతి మరియు సహాయక హోమియోపతి మార్గదర్శకాలు: పశువుకు శుభ్రమైన ఎండుగడ్డి పరిచి చల్లని నీడలో విశ్రాంతి ఇవ్వాలి. వాపు ఉన్న భాగంలో గోరువెచ్చని నీటి కాపడం పెట్టాలి.",
    content_en: "For muscular stiffness, fatigue after plowing or walking, and minor non-fracture joint soreness: Ensure soft dry bedding, shaded rest, and gentle warm fomentation. Supportive veterinary homeopathic Arnica 200C (4-5 pills dissolved in clean water or over jaggery) or topical camphor oil massage helps comfort. Never force the animal to walk if limping severely.",
    content_hi: "चलने या मेहनत के बाद मांसपेशियों में अकड़न और मामूली मोच में: पशु को सूखी घास पर छायादार स्थान पर विश्राम दें। सिकाई करें और पशु चिकित्सक के परामर्श से अर्निका 200C या कपूर तेल की मालिश करें।",
    symptoms_addressed: ["joint pain", "sprain", "fatigue", "muscle stiffness", "బెణుకు", "కండరాల నొప్పి", "మోచేతి వాపు", "मोच", "अकड़न"],
    target_conditions: ["Muscular Sprain", "Fatigue & Stiffness", "Mild Joint Soreness"],
    ingredients: [
      "Arnica Montana 200C (supportive)",
      "Camphor Oil / Sesame Oil (Warm massage)",
      "Clean Warm Water Compress"
    ],
    preparation_steps: [
      "Give the cow full rest on a soft, clean dry surface.",
      "Gently apply warm water compress with a clean cotton towel to the affected limb.",
      "Administer supportive dose as guided by qualified ethnoveterinary practitioner."
    ],
    dosage_and_administration: "External warm fomentation twice daily. Supportive oral pellets given with small jaggery piece for 2 days.",
    contraindications: "If the limb is swollen with abnormal angle, dangling, or crepitus (bone crunch sound), suspect fracture: DO NOT move, immobilize with bamboo splint and summon vet.",
    red_flag_triggers: [
      "Bone fracture or inability to bear any weight",
      "Severe joint puncture with pus discharge",
      "Cow recumbent for over 12 hours (Downer Cow)"
    ],
    is_verified: true
  }
];

export function findMatchingChunks(query: string): BookChunk[] {
  const q = query.toLowerCase();
  return SEED_CHUNKS.filter(chunk => {
    const textMatch = 
      chunk.content_en.toLowerCase().includes(q) ||
      chunk.content_te.toLowerCase().includes(q) ||
      chunk.content_hi.toLowerCase().includes(q) ||
      chunk.section_title.toLowerCase().includes(q);

    const symptomMatch = chunk.symptoms_addressed.some(s => q.includes(s.toLowerCase()) || s.toLowerCase().includes(q));
    const conditionMatch = chunk.target_conditions.some(c => q.includes(c.toLowerCase()));
    const ingredientMatch = chunk.ingredients.some(i => q.includes(i.toLowerCase()));

    return textMatch || symptomMatch || conditionMatch || ingredientMatch;
  });
}
