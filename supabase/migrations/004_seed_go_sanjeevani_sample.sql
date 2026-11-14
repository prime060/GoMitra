-- ============================================================================
-- GOMITRA MIGRATION 004: Seed Verified Go Sanjeevani Knowledge Base
-- Authentic ethnoveterinary wisdom with trilingual alignment
-- ============================================================================

-- Insert Chapters
insert into public.book_chapters (id, chapter_number, title_te, title_en, title_hi, description, page_start, page_end)
values
(
    'c1111111-1111-1111-1111-111111111111',
    1,
    'జీర్ణకోశ సంబంధిత చికిత్సలు',
    'Digestive Disorders and Natural Relief',
    'पाचन संबंधी विकार और प्राकृतिक उपचार',
    'Traditional remedies for cattle indigestion, mild tympany, loss of appetite, and loose stools.',
    12,
    45
),
(
    'c2222222-2222-2222-2222-222222222222',
    2,
    'చర్మ సంరక్షణ మరియు బాహ్య పరాన్నజీవుల నివారణ',
    'Skin Care and External Parasite Management',
    'त्वचा देखभाल और बाहरी परजीवी प्रबंधन',
    'Herbal applications for tick wash, lice, skin itching, and minor superficial cuts.',
    46,
    88
),
(
    'c3333333-3333-3333-3333-333333333333',
    3,
    'పాడి అభివృద్ధి మరియు సాంప్రదాయ పోషకాహారం',
    'Lactation Enhancement and Natural Nutrition',
    'दुग्ध उत्पादन वृद्धि और प्राकृतिक पोषण',
    'Galactagogues, balanced traditional fodder mixes, and summer hydration strategies.',
    89,
    130
),
(
    'c4444444-4444-4444-4444-444444444444',
    4,
    'అత్యవసర హెచ్చరికలు మరియు పశువైద్య మార్గదర్శకాలు',
    'Emergency Warning Signs and Veterinary Protocols',
    'आपातकालीन चेतावनी संकेत और पशु चिकित्सा प्रोटोकॉल',
    'Critical signs requiring immediate registered veterinary intervention. When NOT to use home remedies.',
    131,
    160
)
on conflict (chapter_number) do nothing;

-- Insert Verified Knowledge Chunks
insert into public.book_chunks (
    id,
    chapter_id,
    section_title,
    page_number,
    content_te,
    content_en,
    content_hi,
    symptoms_addressed,
    target_conditions,
    ingredients,
    preparation_steps,
    dosage_and_administration,
    contraindications,
    red_flag_triggers,
    is_verified
)
values
(
    'b1111111-1111-1111-1111-111111111111',
    'c1111111-1111-1111-1111-111111111111',
    'సాధారణ కడుపు ఉబ్బరం మరియు అజీర్తి నివారణ (Mild Bloat & Indigestion)',
    18,
    'పశువు మేత మేయకపోవడం, కడుపు కొద్దిగా ఉబ్బడం మరియు నెమరు వేయడం మందగించినప్పుడు ప్రాథమిక సాంప్రదాయ చికిత్స: ఇంగువ (10 గ్రాములు), శొంఠి పొడి (25 గ్రాములు), మిరియాలు (10 గ్రాములు), సైంధవ లవణం (20 గ్రాములు), తాజా తమలపాకులు (5 సంఖ్య). అన్నింటినీ మెత్తగా నూరి బెల్లం లేదా అరటిపండుతో కలిపి ముద్దగా చేసి నాలుకపై రాయాలి. పశువును నెమ్మదిగా నడిపించాలి.',
    'For initial mild indigestion, dullness, mild abdominal fullness, and reduced rumination: Take 10g Asafoetida (Hing), 25g Dry Ginger Powder (Sonth), 10g Black Pepper, 20g Rock Salt, and 5 fresh Betel Leaves. Grind together into a paste, blend with 50g jaggery, and administer gently onto the tongue. Keep the animal standing and walk slowly for 15 minutes.',
    'हल्की अपच, पेट में मामूली गैस और जुगाली कम होने पर: 10 ग्राम हींग, 25 ग्राम सोंठ, 10 ग्राम काली मिर्च, 20 ग्राम सेंधा नमक और 5 ताजे पान के पत्ते। सबको पीसकर 50 ग्राम गुड़ में मिलाकर लड्डू बनाकर जीभ पर लगाएं। पशु को धीरे-धीरे टहलाएं।',
    array['mild bloat', 'loss of rumination', 'indigestion', 'anorexia', 'కడుపు ఉబ్బరం', 'నెమరు వేయకపోవడం', 'అజీర్తి'],
    array['Mild Tympany', 'Simple Indigestion'],
    array['Asafoetida / Hing (10g)', 'Dry Ginger / Sonth (25g)', 'Black Pepper (10g)', 'Rock Salt (20g)', 'Fresh Betel Leaves (5 pcs)', 'Jaggery (50g)'],
    array[
        'Grind black pepper and dry ginger into a fine powder.',
        'Crush betel leaves and blend with asafoetida and rock salt.',
        'Mix thoroughly with jaggery to form a sticky paste bolus.'
    ],
    'Administer orally as a bolus onto the tongue. Repeat once after 4 hours if slight bloating persists. Maximum 2 doses.',
    'Never drench liquid into the throat when animal is struggling (risk of fatal aspiration pneumonia). Do not give if cow cannot stand.',
    array['Severe left flank distension like a drum', 'Panting with tongue protruding', 'Grunting in agony', 'Frothing from mouth'],
    true
),
(
    'b2222222-2222-2222-2222-222222222222',
    'c2222222-2222-2222-2222-222222222222',
    'గోమార్లు, పేలు మరియు బాహ్య పరాన్నజీవుల వేప కషాయం (Natural Tick & Lice Wash)',
    52,
    'పశువుల ఒంటిపై గోమార్లు, పేలు ఉన్నప్పుడు సహజ వేప కషాయం: తాజా వేప ఆకులు 1 కేజీ, వెల్లుల్లి రెబ్బలు 100 గ్రాములు, పసుపు 50 గ్రాములు, కర్పూరం 10 గ్రాములు. వేప ఆకులను 5 లీటర్ల నీటిలో సగం అయ్యే వరకు మరిగించాలి. చల్లారిన తర్వాత పసుపు, కర్పూరం కలపాలి. ఈ ద్రవాన్ని గుడ్డతో పశువు చర్మంపై ఎదురు దిశలో రుద్దాలి. కళ్లు మరియు నోటిలోకి పోకుండా జాగ్రత్త వహించాలి.',
    'For external control of cattle ticks and lice without chemical poisoning: Take 1 kg fresh Neem leaves, 100g Garlic cloves, 50g Turmeric powder, and 10g Camphor. Boil neem leaves in 5 litres of water until reduced by half. Allow to cool. Add turmeric, crushed garlic, and camphor. Sponge onto animal coat against hair direction. Avoid contact with eyes and nostrils.',
    'पशुओं पर चीचड़, जूं और पिस्सू नियंत्रण के लिए: 1 किलो ताजी नीम की पत्तियां, 100 ग्राम लहसुन, 50 ग्राम हल्दी और 10 ग्राम कपूर। नीम की पत्तियों को 5 लीटर पानी में आधा रहने तक उबालें। ठंडा होने पर लहसुन, हल्दी और कपूर मिलाएं। कपड़े से पशु के शरीर पर लगाएं।',
    array['ticks', 'lice', 'skin itching', 'hair loss', 'గోమార్లు', 'పేలు', 'చర్మ దురద'],
    array['Ectoparasite Infestation', 'Tick Infestation', 'Lice Infestation'],
    array['Fresh Neem Leaves (1 kg)', 'Garlic Cloves (100g)', 'Turmeric Powder (50g)', 'Natural Camphor (10g)', 'Water (5 Litres)'],
    array[
        'Boil neem leaves in 5L clean water until the liquid turns dark green and reduces to 2.5L.',
        'Filter the liquid and allow to cool to room temperature.',
        'Stir in turmeric powder and dissolved camphor crystals.'
    ],
    'Apply externally using a clean cotton cloth once daily in the morning for 3 consecutive days. Keep animal in sun to dry.',
    'External application only. Do not let liquid enter eyes, ears, or fresh open deep wounds.',
    array['High fever accompanying tick infestation (Suspected Babesiosis/Theileriosis)', 'Red/coffee coloured urine', 'Severe anaemia / pale eyes'],
    true
),
(
    'b3333333-3333-3333-3333-333333333333',
    'c3333333-3333-3333-3333-333333333333',
    'పాడి ఆవులలో సహజ పాల ఉత్పత్తి పెంపుదల మిశ్రమం (Traditional Galactagogue Feed)',
    95,
    'ఈనిన 15 రోజుల తర్వాత ఆరోగ్యకరమైన ఆవులలో పాల ఉత్పత్తి సహజంగా మెరుగుపరచుటకు సాంప్రదాయ మిశ్రమం: మొలకెత్తిన మెంతులు (150 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు), జీలకర్ర (25 గ్రాములు), బెల్లం (100 గ్రాములు), ఉడికించిన బియ్యపు గంజి (2 లీటర్లు). మెంతులను మెత్తగా ఉడికించి బెల్లం, శతావరి మరియు జీలకర్ర పొడి కలిపి చల్లారిన గంజిలో పోసి సాయంత్రం వేళ ఇవ్వాలి. 10 రోజుల పాటు ఇవ్వవచ్చు.',
    'To naturally support milk letdown and quality after calving: Sprouted Fenugreek seeds (150g), Shatavari powder (Asparagus racemosus 25g), Cumin seeds (25g), Jaggery (100g), Boiled Rice gruel (2 Litres). Boil fenugreek seeds until soft. Blend with jaggery, cumin powder, and Shatavari. Mix into cooled rice gruel and feed once daily in the evening for 10-14 days.',
    'ब्यात के बाद दूध की प्राकृतिक वृद्धि के लिए: अंकुरित मेथी (150 ग्राम), शतावरी चूर्ण (25 ग्राम), जीरा (25 ग्राम), गुड़ (100 ग्राम), चावल की कांजी (2 लीटर)। मेथी को उबालकर गुड़, जीरा और शतावरी मिलाएं। चावल के मांड में मिलाकर शाम को दें।',
    array['low milk yield', 'milk drop', 'post-calving recovery', 'పాల తగ్గుదల', 'బలహీనత'],
    array['Lactation Enhancement', 'Post-Calving Vitality'],
    array['Sprouted Fenugreek / Menthulu (150g)', 'Shatavari Powder (25g)', 'Cumin Seeds / Jeera (25g)', 'Organic Jaggery (100g)', 'Rice Gruel / Ganji (2 Litres)'],
    array[
        'Soak and sprout fenugreek seeds overnight, then simmer until soft.',
        'Coarsely crush cumin seeds and warm lightly.',
        'Dissolve jaggery into warm boiled rice gruel and stir in all herbal powders.'
    ],
    'Feed lukewarm in a clean trough once daily in the evening after milking.',
    'Do not feed during pregnancy trimesters (especially before calving). Only suitable for lactating cows in stable health.',
    array['Hard, hot, swollen udder (Mastitis)', 'Blood or clots in milk', 'Foul smelling milk', 'High fever'],
    true
),
(
    'b4444444-4444-4444-4444-444444444444',
    'c4444444-4444-4444-4444-444444444444',
    'తీవ్రమైన పొదుగు వాపు హెచ్చరిక మరియు ప్రాథమిక రక్షణ (Acute Mastitis Protocol)',
    135,
    'పొదుగు ఎర్రబడి గట్టిపడటం, పాలు తీసేటప్పుడు నొప్పి, పాలలో రక్తపు చారలు లేదా పెరుగు వంటి గడ్డలు రావడం తీవ్రమైన పొదుగు వాపు (Mastitis) లక్షణం. ఇది బ్యాక్టీరియా సంక్రమణ వలన వస్తుంది. దీనికి ఏ విధమైన ఇంటి చిట్కాలు సరిపోవు! వెంటనే నమోదిత పశువైద్యుడి చేత యాంటీబయాటిక్స్ మరియు చికిత్స చేయించాలి. ప్రాథమికంగా: దూడను పాలు తాగనివ్వకూడదు, పొదుగును గోరువెచ్చని నీటితో కడిగి శుభ్రమైన గుడ్డతో తుడవాలి.',
    'When the udder is hot, rock-hard, tender to touch, or milk shows clots, watery yellow fluid, or blood: This is acute Mastitis, a bacterial infection. Home remedies cannot cure bacterial mastitis! Immediate veterinary antibiotic and anti-inflammatory therapy is mandatory. First-aid hygiene: Completely strip out infected milk safely away from shed floor, wash teats with mild antiseptic warm water, prevent calf suckling, and summon a veterinarian.',
    'थन का गर्म होना, पत्थर जैसा सख्त होना, दूध में खून या थक्के आना तीव्र थनैला (मैस्टाइटिस) का लक्षण है। घरेलू नुस्खे से इसका इलाज न करें! तुरंत पशु चिकित्सक से संपर्क करें। प्रभावित थन का दूध पूरी तरह निकाल दें और साफ रखें।',
    array['hard udder', 'blood in milk', 'swollen teats', 'mastitis', 'పొదుగు వాపు', 'పాలలో రక్తం', 'थन में सूजन'],
    array['Acute Mastitis', 'Bacterial Udder Infection'],
    array['Clean Lukewarm Water', 'Mild Antiseptic / Potassium Permanganate (1:1000 mild rinse)', 'Clean Cotton Towel'],
    array[
        'Isolate the cow from the milking queue.',
        'Gently strip all infected secretions into a container with disinfectant (never on the shed floor).',
        'Call the nearest veterinary officer immediately.'
    ],
    'Maintain strict hygiene. Administer medical treatments strictly under veterinary supervision.',
    'NEVER apply hot irritants, caustic pastes, or inject substances into the teat orifice without a vet.',
    array['High fever above 104°F', 'Cow refusing to stand up', 'Cold/blackened teat tissue (Gangrenous Mastitis)'],
    true
)
on conflict (id) do nothing;
