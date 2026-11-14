import { CommunityCase } from '../types';

export const SAMPLE_COMMUNITY_CASES: CommunityCase[] = [
  {
    id: "case-1",
    farmer_name: "Venkateswarlu Naidu (వెంకటేశ్వర్లు)",
    village_state: "Chilakaluripet, Palnadu District, AP",
    title_en: "Managing skin tick infestation on Ongole cow using neem & camphor wash",
    title_te: "ఒంగోలు ఆవుపై గోమార్ల సమస్యను వేప & కర్పూర కషాయంతో తగ్గించిన అనుభవం",
    title_hi: "नीम और कपूर के काढ़े से ओंगोल गाय पर चीचड़ों का सुरक्षित निवारण",
    description_en: "My 4-year-old indigenous cow had severe tick clusters behind the ears and inner thighs causing restlessness and tail swishing. We prepared the natural boiled neem leaf wash as referenced in Go Sanjeevani Page 52.",
    description_te: "మా 4 ఏళ్ల ఒంగోలు ఆవు చెవుల వెనుక మరియు కాళ్ల తొడల మధ్య విపరీతంగా గోమార్లు పట్టి పశువు నిలకడగా ఉండలేకపోయింది. గో సంజీవని పేజీ 52 ఆధారంగా వేప ఆకులు, పసుపు, కర్పూరం ద్రావణం తయారుచేసి స్పాంజ్ చేసాము.",
    description_hi: "मेरी 4 वर्षीय ओंगोल गाय के कानों के पीछे चीचड़ चिपक गए थे। गो संजीवनी पृष्ठ 52 के अनुसार नीम की पत्तियों और कपूर के काढ़े से स्पंज किया।",
    photo_url: "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80",
    cattle_breed: "Ongole Desi Cow (ఒంగోలు)",
    condition_category: "External Parasites / Ticks",
    helpful_votes: 38,
    created_at: "3 days ago",
    is_sample_data: true,
    recovery_updates: [
      {
        day_number: 1,
        title_en: "Day 1: Sponge Application",
        title_te: "మొదటి రోజు: వేప కషాయం ప్రయోగం",
        description_en: "Boiled 1kg fresh neem leaves down to 2.5L, mixed with 50g turmeric and 10g natural camphor. Sponged reverse to hair direction.",
        description_te: "వేప ఆకులను బాగా మరిగించి, పసుపు మరియు కర్పూరం కలిపి ఉదయం పూట ఒంటిపై గుడ్డతో తుడిచాము.",
        status: "treated"
      },
      {
        day_number: 3,
        title_en: "Day 3: Ticks Detaching",
        title_te: "మూడవ రోజు: గోమార్లు రాలిపోవడం",
        description_en: "More than 80% of ticks dried up and fell off naturally. Coat irritation reduced noticeably.",
        description_te: "80 శాతానికి పైగా గోమార్లు వాడిపోయి రాలిపోయాయి. ఆవు దురద తగ్గి ప్రశాంతంగా నెమరు వేసింది.",
        status: "observed"
      },
      {
        day_number: 6,
        title_en: "Day 6: Paravet Inspection",
        title_te: "ఆరవ రోజు: పశుమిత్ర పరిశీలన",
        description_en: "Local veterinary assistant (Gopalamitra) confirmed skin was clean with no open tick wounds or fever.",
        description_te: "స్థానిక గోపాలమిత్ర వచ్చి పరిశీలించి ఎలాంటి జ్వరం లేదా ఇన్ఫెక్షన్ లేదని ధృవీకరించారు.",
        status: "vet_inspected"
      }
    ],
    community_responses: [
      {
        author: "M. Ramana Rao",
        role: "gopalamitra",
        comment: "Excellent practice. Always make sure the solution does not drip into the cow's eyes.",
        time_ago: "2 days ago"
      },
      {
        author: "Kalyani Devi",
        role: "pashu_sakhi",
        comment: "We followed the same recipe in our village dairy self-help group with good success.",
        time_ago: "1 day ago"
      }
    ]
  },
  {
    id: "case-2",
    farmer_name: "Surendra Yadav (సురేంద్ర యాదవ్)",
    village_state: "Alwar, Rajasthan",
    title_en: "Early relief for mild indigestion & gas after sudden green sorghum feeding",
    title_te: "పచ్చి జొన్న మేత తిని కడుపుబ్బరం వచ్చినప్పుడు శొంఠి-ఇంగువ ముద్దతో ఉపశమనం",
    title_hi: "हरा ज्वार खाने से हल्की गैस और अपच में हींग-सोंठ के लड्डू से लाभ",
    description_en: "After consuming young rain-fed green fodder, our Gir cow stopped chewing the cud and had slight left-flank fullness. As she was calm and breathing normally without distress, we applied the Go Sanjeevani Page 18 bolus.",
    description_te: "వర్షం తర్వాత పచ్చి జొన్న మేత ఎక్కువగా తిని గీర్ ఆవు నెమరు వేయడం ఆపేసింది. కడుపు కొద్దిగా ఉబ్బింది. శ్వాస సాధారణంగానే ఉన్నందున గో సంజీవని పేజీ 18 లోని ఇంగువ, శొంఠి, తమలపాకుల ముద్దను నాలుకపై రాశాము.",
    description_hi: "बारिश के बाद हरा ज्वार खाने से गाय ने जुगाली बंद कर दी थी। कोई सांस की तकलीफ नहीं थी, इसलिए गो संजीवनी पृष्ठ 18 के अनुसार हींग, सोंठ और पान के पत्तों का पेस्ट दिया।",
    photo_url: "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80",
    cattle_breed: "Gir Cow (గీర్)",
    condition_category: "Mild Digestive Gas / Bloat",
    helpful_votes: 29,
    created_at: "5 days ago",
    is_sample_data: true,
    recovery_updates: [
      {
        day_number: 1,
        title_en: "Hour 0: Bolus Administration",
        title_te: "మొదటి గంట: ఇంగువ ముద్ద ఇవ్వడం",
        description_en: "Administered 10g asafoetida + 25g dry ginger powder + 5 fresh betel leaves in 50g jaggery. Walked cow slowly for 15 minutes.",
        description_te: "ఇంగువ, శొంఠి, తమలపాకుల మిశ్రమాన్ని బెల్లంతో కలిపి నాలుకపై రాసి 15 నిమిషాలు నెమ్మదిగా నడిపించాము.",
        status: "treated"
      },
      {
        day_number: 1,
        title_en: "Hour 4: Rumination Resumed",
        title_te: "4 గంటల తర్వాత: నెమరు ప్రారంభం",
        description_en: "Gas passed, left flank softened, and cow began chewing cud again. Water offered with rock salt.",
        description_te: "కడుపు ఉబ్బరం తగ్గి సాధారణ స్థితికి వచ్చింది. నెమరు వేయడం మొదలుపెట్టింది.",
        status: "recovered"
      }
    ],
    community_responses: [
      {
        author: "Dr. B. Prasad",
        role: "farmer",
        comment: "Crucial rule: If the cow starts groaning or breathing with tongue out, never wait for home remedies—call vet immediately.",
        time_ago: "4 days ago"
      }
    ]
  }
];
