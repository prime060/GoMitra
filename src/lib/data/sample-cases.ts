import { CommunityCase } from '../types';

export const SAMPLE_COMMUNITY_CASES: CommunityCase[] = [
  {
    id: "case-1",
    farmer_name: "Venkateswarlu Naidu",
    village_state: "Chilakaluripet, Palnadu District, AP",
    village_state_te: "చిలకలూరిపేట, పల్నాడు జిల్లా, ఆంధ్రప్రదేశ్",
    village_state_hi: "चिलकलूरिपेट, पलनाडु जिला, आंध्र प्रदेश",
    title_en: "Managing skin tick infestation on Ongole cow using neem & camphor wash",
    title_te: "ఒంగోలు ఆవుపై గోమార్ల సమస్యను వేప & కర్పూర కషాయంతో తగ్గించిన అనుభవం",
    title_hi: "नीम और कपूर के काढ़े से ओंगोल गाय पर चीचड़ों का सुरक्षित निवारण",
    description_en: "My 4-year-old indigenous cow had severe tick clusters behind the ears and inner thighs causing restlessness and tail swishing. We prepared the natural neem leaf & turmeric wash as referenced in Care Reference (Sec 3.8.11, Page 171).",
    description_te: "మా 4 ఏళ్ల ఒంగోలు ఆవు చెవుల వెనుక మరియు కాళ్ల తొడల మధ్య విపరీతంగా గోమార్లు పట్టి పశువు నిలకడగా ఉండలేకపోయింది. సంరక్షణ మార్గదర్శిని (విభాగం 3.8.11, పేజీ 171) ఆధారంగా వేపాకు, పసుపు మరియు వేప నూనె పూశాము.",
    description_hi: "मेरी 4 वर्षीय ओंगोल गाय के कानों के पीछे चीचड़ चिपक गए थे। देखभाल संदर्भ (अनुभाग 3.8.11, पृष्ठ 171) के अनुसार नीम पत्ती, हल्दी और नीम तेल का लेप किया।",
    photo_url: "/images/redesign/community-ongole.jpg",
    cattle_breed: "Ongole Desi Cow",
    cattle_breed_te: "ఒంగోలు దేశీ ఆవు",
    cattle_breed_hi: "ओंगोल देसी गाय",
    condition_category: "External Parasites / Ticks",
    condition_category_te: "బాహ్య పరాన్నజీవులు / గోమార్లు",
    condition_category_hi: "बाहरी परजीवी / चीचड़",
    helpful_votes: 38,
    created_at: "3 days ago",
    created_at_te: "3 రోజుల క్రితం",
    created_at_hi: "3 दिन पहले",
    is_sample_data: true,
    recovery_updates: [
      {
        day_number: 1,
        title_en: "Day 1: Sponge Application",
        title_te: "మొదటి రోజు: వేప కషాయం ప్రయోగం",
        title_hi: "पहला दिन: नीम काढ़े का लेप",
        description_en: "Boiled 1kg fresh neem leaves down to 2.5L, mixed with 50g turmeric and 10g natural camphor. Sponged reverse to hair direction.",
        description_te: "వేప ఆకులను బాగా మరిగించి, పసుపు మరియు కర్పూరం కలిపి ఉదయం పూట ఒంటిపై గుడ్డతో తుడిచాము.",
        description_hi: "1 किग्रा ताजी नीम पत्तियों को उबालकर 2.5 लीटर काढ़ा तैयार किया, 50 ग्राम हल्दी व 10 ग्राम कपूर मिलाकर बालों की उल्टी दिशा में स्पंज किया।",
        status: "treated"
      },
      {
        day_number: 3,
        title_en: "Day 3: Ticks Detaching",
        title_te: "మూడవ రోజు: గోమార్లు రాలిపోవడం",
        title_hi: "तीसरा दिन: चीचड़ों का झड़ना",
        description_en: "More than 80% of ticks dried up and fell off naturally. Coat irritation reduced noticeably.",
        description_te: "80 శాతానికి పైగా గోమార్లు వాడిపోయి రాలిపోయాయి. ఆవు దురద తగ్గి ప్రశాంతంగా నెమరు వేసింది.",
        description_hi: "80% से अधिक चीचड़ सूखकर अपने आप झड़ गए। त्वचा की खुजली में काफी कमी आई।",
        status: "observed"
      },
      {
        day_number: 6,
        title_en: "Day 6: Paravet Inspection",
        title_te: "ఆరవ రోజు: పశుమిత్ర పరిశీలన",
        title_hi: "छठा दिन: पशु मित्र द्वारा जांच",
        description_en: "Local veterinary assistant (Gopalamitra) confirmed skin was clean with no open tick wounds or fever.",
        description_te: "స్థానిక గోపాలమిత్ర వచ్చి పరిశీలించి ఎలాంటి జ్వరం లేదా ఇన్ఫెక్షన్ లేదని ధృవీకరించారు.",
        description_hi: "स्थानीय पशु स्वास्थ्य सहायक (गोपालमित्र) ने जांच कर पुष्टि की कि त्वचा साफ है और कोई घाव या बुखार नहीं है।",
        status: "vet_inspected"
      }
    ],
    community_responses: [
      {
        author: "M. Ramana Rao",
        role: "gopalamitra",
        comment: "Excellent practice. Always make sure the solution does not drip into the cow's eyes.",
        comment_te: "చాలా మంచి విధానం. ఈ ద్రావణం ఆవు కళ్లలోకి పోకుండా ఎల్లప్పుడూ జాగ్రత్త వహించండి.",
        comment_hi: "बहुत अच्छा प्रयास। हमेशा ध्यान रखें कि यह घोल गाय की आंखों में न जाए।",
        time_ago: "2 days ago",
        time_ago_te: "2 రోజుల క్రితం",
        time_ago_hi: "2 दिन पहले"
      },
      {
        author: "Kalyani Devi",
        role: "pashu_sakhi",
        comment: "We followed the same recipe in our village dairy self-help group with good success.",
        comment_te: "మా గ్రామ డెయిరీ స్వయం సహాయక సంఘంలో కూడా ఇదే విధానాన్ని పాటించి మంచి ఫలితం పొందాము.",
        comment_hi: "हमने अपने गांव के डेयरी स्वयं सहायता समूह में भी यही तरीका अपनाया और अच्छा लाभ मिला।",
        time_ago: "1 day ago",
        time_ago_te: "1 రోజు క్రితం",
        time_ago_hi: "1 दिन पहले"
      }
    ]
  },
  {
    id: "case-2",
    farmer_name: "Surendra Yadav",
    village_state: "Alwar, Rajasthan",
    village_state_te: "అల్వార్, రాజస్థాన్",
    village_state_hi: "अलवर, राजस्थान",
    title_en: "Early relief for mild indigestion & gas after sudden green sorghum feeding",
    title_te: "పచ్చి జొన్న మేత తిని కడుపుబ్బరం వచ్చినప్పుడు శొంఠి-ఇంగువ ముద్దతో ఉపశమనం",
    title_hi: "हरा ज्वार खाने से हल्की गैस और अपच में हींग-सोंठ के लड्डू से लाभ",
    description_en: "After consuming young rain-fed green fodder, our Gir cow stopped chewing the cud and had slight left-flank fullness. As she was calm and breathing normally without distress, we applied Care Reference Sec 3.1.09 (Page 60) care.",
    description_te: "వర్షం తర్వాత పచ్చి మేత ఎక్కువగా తిని గీర్ ఆవు నెమరు వేయడం ఆపేసింది. కడుపు కొద్దిగా ఉబ్బింది. శ్వాస సాధారణంగానే ఉన్నందున సంరక్షణ మార్గదర్శిని విభాగం 3.1.09 (పేజీ 60) లోని వాము, జీలకర్ర, శొంఠి, ఇంగువ మిశ్రమం ఇచ్చాము.",
    description_hi: "बारिश के बाद हरा चारा खाने से गाय ने जुगाली बंद कर दी थी। कोई सांस की तकलीफ नहीं थी, इसलिए देखभाल संदर्भ अनुभाग 3.1.09 (पृष्ठ 60) के अनुसार अजवाइन, जीरा, सोंठ व हींग का मिश्रण दिया।",
    photo_url: "/images/redesign/community-gir.jpg",
    cattle_breed: "Gir Cow",
    cattle_breed_te: "గీర్ ఆవు",
    cattle_breed_hi: "गीर गाय",
    condition_category: "Mild Digestive Gas / Bloat",
    condition_category_te: "తేలికపాటి జీర్ణ గ్యాస్ / కడుపు ఉబ్బరం",
    condition_category_hi: "हल्की पाचन गैस / अफरा",
    helpful_votes: 29,
    created_at: "5 days ago",
    created_at_te: "5 రోజుల క్రితం",
    created_at_hi: "5 दिन पहले",
    is_sample_data: true,
    recovery_updates: [
      {
        day_number: 1,
        title_en: "Hour 0: Bolus Administration",
        title_te: "మొదటి గంట: ఇంగువ ముద్ద ఇవ్వడం",
        title_hi: "पहला घंटा: हींग-सोंठ का बोलस देना",
        description_en: "Administered 10g asafoetida + 25g dry ginger powder + 5 fresh betel leaves in 50g jaggery. Walked cow slowly for 15 minutes.",
        description_te: "ఇంగువ, శొంఠి, తమలపాకుల మిశ్రమాన్ని బెల్లంతో కలిపి నాలుకపై రాసి 15 నిమిషాలు నెమ్మదిగా నడిపించాము.",
        description_hi: "10 ग्राम हींग + 25 ग्राम सोंठ + 5 ताजे पान के पत्ते 50 ग्राम गुड़ में मिलाकर खिलाए। गाय को 15 मिनट धीरे-धीरे टहलाया।",
        status: "treated"
      },
      {
        day_number: 1,
        title_en: "Hour 4: Rumination Resumed",
        title_te: "4 గంటల తర్వాత: నెమరు ప్రారంభం",
        title_hi: "4 घंटे बाद: जुगाली फिर से शुरू",
        description_en: "Gas passed, left flank softened, and cow began chewing cud again. Water offered with rock salt.",
        description_te: "కడుపు ఉబ్బరం తగ్గి సాధారణ స్థితికి వచ్చింది. నెమరు వేయడం మొదలుపెట్టింది.",
        description_hi: "गैस निकल गई, बायां पेट नरम हुआ और गाय ने फिर से जुगाली शुरू कर दी। सेंधा नमक के साथ पानी दिया।",
        status: "recovered"
      }
    ],
    community_responses: [
      {
        author: "Dr. B. Prasad",
        role: "farmer",
        comment: "Crucial rule: If the cow starts groaning or breathing with tongue out, never wait for home remedies—call vet immediately.",
        comment_te: "ముఖ్యమైన నియమం: ఆవు మూలుగుతుంటే లేదా నాలుక బయటపెట్టి ఆయాసపడుతుంటే ఇంటి చిట్కాల కోసం ఆగకండి—వెంటనే పశువైద్యుడిని పిలవండి.",
        comment_hi: "जरूरी नियम: यदि गाय कराहने लगे या जीभ बाहर निकालकर सांस ले, तो घरेलू उपाय का इंतजार न करें—तुरंत पशु चिकित्सक को बुलाएं।",
        time_ago: "4 days ago",
        time_ago_te: "4 రోజుల క్రితం",
        time_ago_hi: "4 दिन पहले"
      }
    ]
  }
];
