import { NutritionIngredient } from '../types';

export const SAMPLE_NUTRITION_INGREDIENTS: NutritionIngredient[] = [
  {
    id: "nut-1",
    name_en: "Sprouted Fenugreek (Menthulu)",
    name_te: "మొలకెత్తిన మెంతులు (Menthulu)",
    name_hi: "अंकुरित मेथी (Methi)",
    category: "herbal_tonic",
    photo_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80",
    benefits_en: "Rich in diosgenin and soluble mucilage. Aids digestive motility and post-calving natural milk letdown.",
    benefits_te: "డయొస్జెనిన్ మరియు సహజ పీచు సమృద్ధిగా ఉంటుంది. ఈనిన ఆవులలో జీర్ణక్రియను మెరుగుపరిచి పాల ఉత్పత్తిని సహజంగా పెంచుతుంది.",
    benefits_hi: "पाचन शक्ति सुधारता है और ब्यात के बाद प्राकृतिक रूप से दूध की मात्रा और गुणवत्ता बढ़ाता है।",
    nutrients: {
      crude_protein: "26.2%",
      energy_tdn: "72.0%",
      fiber: "7.8%",
      minerals: "Calcium 0.35%, Phosphorus 0.42%"
    },
    book_reference: {
      book_title: "Go Sanjeevani",
      chapter_number: 3,
      page_number: 95,
      section: "పాడి ఆవుల సహజ పోషణ (Lactation Nutrition)"
    },
    recommended_daily_quantity: "150g boiled with rice gruel & jaggery",
    is_sample_data: true
  },
  {
    id: "nut-2",
    name_en: "Fresh Neem Foliage (Vepa Aakulu)",
    name_te: "తాజా వేప ఆకులు (Vepa Aakulu)",
    name_hi: "ताजी नीम की पत्तियां",
    category: "herbal_tonic",
    photo_url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
    benefits_en: "Contains azadirachtin and bitter triterpenoids. Traditional external sponge wash for cattle ticks, lice and skin care.",
    benefits_te: "అజాడిరాక్టిన్ మరియు యాంటీసెప్టిక్ గుణాలు కలిగి ఉంటుంది. గోమార్లు, పేలు మరియు చర్మ వ్యాధుల బాహ్య నివారణకు ప్రసిద్ధం.",
    benefits_hi: "चीचड़, जूं और त्वचा संबंधी विकारों के सुरक्षित और विष-मुक्त बाहरी उपचार के लिए सर्वोत्तम।",
    nutrients: {
      crude_protein: "14.5%",
      energy_tdn: "56.0%",
      fiber: "18.2%",
      minerals: "Calcium 1.45%, Natural Tannins"
    },
    book_reference: {
      book_title: "Go Sanjeevani",
      chapter_number: 2,
      page_number: 52,
      section: "బాహ్య పరాన్నజీవుల వేప కషాయం (Neem Decoction)"
    },
    recommended_daily_quantity: "1 kg boiled in 5L water for external sponge application",
    is_sample_data: true
  },
  {
    id: "nut-3",
    name_en: "Hybrid Napier Green Grass",
    name_te: "హైబ్రిడ్ నేపియర్ పచ్చిగడ్డి",
    name_hi: "हाइब्रिड नेपियर हरा चारा",
    category: "green_fodder",
    photo_url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
    benefits_en: "Juicy, palatable perennial green forage. Provides moisture, beta-carotene (Vitamin A) and promotes active rumination.",
    benefits_te: "రసభరితమైన పచ్చిమేత. పశువులకు విటమిన్-A, జీర్ణక్రియకు కావలసిన తేమ అందించి నెమరు వేయడాన్ని ప్రేరేపిస్తుంది.",
    benefits_hi: "पोषक और रसीला हरा चारा जो पशुओं के पाचन और दुग्ध उत्पादन को स्थिर रखता है।",
    nutrients: {
      crude_protein: "9.5%",
      energy_tdn: "58.0%",
      fiber: "30.5%",
      minerals: "Calcium 0.55%, Potassium 1.8%"
    },
    book_reference: {
      book_title: "Go Sanjeevani",
      chapter_number: 3,
      page_number: 102,
      section: "పచ్చిమేత మరియు ఎండుమేత సమతుల్యత (Fodder Balance)"
    },
    recommended_daily_quantity: "20 - 25 kg daily per adult cow",
    is_sample_data: true
  },
  {
    id: "nut-4",
    name_en: "Sun-Cured Paddy Straw (Vari Gaddi)",
    name_te: "ఎండిన వరి గడ్డి (Vari Gaddi)",
    name_hi: "सूखा धान का पुआल (भूसा)",
    category: "dry_roughage",
    photo_url: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80",
    benefits_en: "Essential dietary roughage. Provides neutral detergent fiber (NDF) critical for optimal rumen pH and milk fat percentage.",
    benefits_te: "జీర్ణవ్యవస్థలో కడుపులోని ఆమ్లతను సమతుల్యంగా ఉంచడానికి మరియు పాలలోని వెన్న శాతాన్ని పెంచడానికి ముఖ్యం.",
    benefits_hi: "रूमेन के स्वास्थ्य और दूध में फैट (वसा) का प्रतिशत बनाए रखने के लिए आवश्यक सूखा रेशा।",
    nutrients: {
      crude_protein: "3.5%",
      energy_tdn: "42.0%",
      fiber: "38.0%",
      minerals: "Silica 12.0%, Calcium 0.18%"
    },
    book_reference: {
      book_title: "Go Sanjeevani",
      chapter_number: 3,
      page_number: 104,
      section: "ఎండు గడ్డి సమతుల్య నిర్వహణ"
    },
    recommended_daily_quantity: "4 - 6 kg daily per adult cow",
    is_sample_data: true
  },
  {
    id: "nut-5",
    name_en: "Organic Jaggery & Rice Bran Mash",
    name_te: "సేంద్రియ బెల్లం మరియు తవుడు మిశ్రమం",
    name_hi: "जैविक गुड़ और चोकर का मिश्रण",
    category: "concentrate",
    photo_url: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=600&q=80",
    benefits_en: "Rapidly available carbohydrate energy and iron. Calms postpartum cows, combats ketosis and replenishes mineral reserves.",
    benefits_te: "శరీరానికి తక్షణ శక్తిని, ఇనుమును అందిస్తుంది. ఈనిన పశువులలో అలసట తగ్గించి రక్తహీనత రాకుండా కాపాడుతుంది.",
    benefits_hi: "तुरंत ऊर्जा और आयरन प्रदान करता है। कमजोरी और खनिज की कमी को रोकता है।",
    nutrients: {
      crude_protein: "11.0%",
      energy_tdn: "78.0%",
      fiber: "12.0%",
      minerals: "Iron 140 mg/kg, Magnesium, Potassium"
    },
    book_reference: {
      book_title: "Go Sanjeevani",
      chapter_number: 3,
      page_number: 112,
      section: "ఈనిన పశువుల పోషకాహార మిశ్రమం"
    },
    recommended_daily_quantity: "100g Jaggery + 1.5kg de-oiled bran mash",
    is_sample_data: true
  }
];
