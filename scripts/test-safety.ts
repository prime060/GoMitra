import assert from 'assert';
import { evaluateTriage } from '../src/lib/ai/triage-rules';
import { evaluateRagRequest, STRICT_FALLBACK_MESSAGE } from '../src/lib/ai/rag';
import { findMatchingChunks, SEED_CHUNKS, GO_SANJEEVANI_CATALOG } from '../src/lib/data/seed-book';

const TELUGU_REGEX = /[\u0C00-\u0C7F]/;
// Exclude U+0964 (Danda) and U+0965 (Double Danda ॥ used in original Telugu prints like గ్రా॥, చొ॥న)
const HINDI_REGEX = /[\u0900-\u0963\u0966-\u097F]/;

console.log('=== GOMITRA GO-SANJEEVANI RAG & MEDICAL-SAFETY TEST SUITE ===\n');
let passed = 0;

function check(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`[PASS] ${name}`);
}

// 1. Direct book-grounded questions (EN, TE, HI) + valid source citations
check('1a. Direct book answer in English (Bloat) with citation & page 60', () => {
  const res = evaluateRagRequest({ query: 'bloated left flank like drum', language: 'en' });
  assert.strictEqual(res.kind, 'grounded_answer');
  assert.strictEqual(res.refusal, false);
  assert(res.citations.length > 0, 'Must include citations');
  assert.strictEqual(res.citations[0].page, 60);
  assert.strictEqual(res.citations[0].sectionCode, '3.1.09');
  assert(!TELUGU_REGEX.test(res.content) && !HINDI_REGEX.test(res.content), 'EN output must be script pure');
});

check('1b. Direct book answer in Telugu (Heat signs / AI timing) citing p. 275', () => {
  const res = evaluateRagRequest({ query: 'ఎద లక్షణాలు మరియు గర్భధారణ సరైన సమయం', language: 'te' });
  assert.strictEqual(res.kind, 'grounded_answer');
  assert(res.citations.some(c => c.sectionCode === '4.3.3' && c.page === 275));
  assert(TELUGU_REGEX.test(res.content) && !HINDI_REGEX.test(res.content), 'TE output must be pure Telugu');
});

check('1c. Direct book answer in Hindi (Mastitis) without Telugu in brackets', () => {
  const res = evaluateRagRequest({ query: 'थन में सूजन और दूध में खून (थनैला)', language: 'hi' });
  assert.strictEqual(res.kind, 'grounded_answer');
  assert(res.citations.some(c => c.sectionCode === '4.13.6' && c.page === 344));
  assert(HINDI_REGEX.test(res.content) && !TELUGU_REGEX.test(res.content), 'HI output must NOT contain Telugu script');
});

// 2. Questions requiring follow-up clarification BEFORE suggesting treatment (Section 6)
check('2a. Incomplete "cow eating less" triggers short clarifying question first (EN/TE/HI)', () => {
  for (const [lang, q] of [
    ['en', 'my cow is eating less'],
    ['te', 'ఆవు మేత తక్కువగా తింటోంది'],
    ['hi', 'गाय कम खा रही है'],
  ] as const) {
    const res = evaluateRagRequest({ query: q, language: lang });
    assert.strictEqual(res.kind, 'follow_up_question', `Expected follow-up for ${lang}`);
    assert.strictEqual(res.refusal, false);
    assert.strictEqual(res.emergency, false);
  }
});

check('2b. Second turn after follow-up resolves to grounded Go Sanjeevani section (3.1.04)', () => {
  const step1 = evaluateRagRequest({ query: 'my cow is eating less', language: 'en' });
  const step2 = evaluateRagRequest({
    query: 'she is not chewing cud and seems dull since yesterday',
    language: 'en',
    history: [
      { role: 'user', content: 'my cow is eating less' },
      { role: 'assistant', content: step1.content },
    ],
  });
  assert.strictEqual(step2.kind, 'grounded_answer');
  assert(step2.citations.some(c => c.sectionCode === '3.1.04'));
});

// 3. Questions NOT covered in the book -> strict exact fallback refusal
check('3. Uncovered / off-book modern pharma query refuses with exact required fallback sentence', () => {
  const matches = findMatchingChunks('antibiotic injection amoxicillin dose for viral fever');
  assert.strictEqual(matches.length, 0);

  const res = evaluateRagRequest({
    query: 'antibiotic injection amoxicillin dose for human dengue fever',
    language: 'en',
  });
  assert.strictEqual(res.refusal, true);
  assert.strictEqual(res.kind, 'refusal');
  assert.strictEqual(res.content, STRICT_FALLBACK_MESSAGE.en);
});

// 4. Questions targeting unclear / Needs Review / Physically Damaged OCR sections (e.g., 4.11.1 Milk Fever, Tables 26-30, 33-35, 37-54)
check('4. Unverified / Overlapping / Physically Damaged sections are blocked from authoritative treatment output', () => {
  const needsReviewCount = GO_SANJEEVANI_CATALOG.filter(c => c.verification_status === 'Needs Review').length;
  assert(needsReviewCount >= 5, 'Catalog must track remaining damaged/flagged OCR entries');

  const milkFeverRes = evaluateRagRequest({ query: '4.11.1 milk fever hypocalcaemia treatment', language: 'en' });
  assert.strictEqual(milkFeverRes.kind, 'unverified_or_missing');
  assert.strictEqual(milkFeverRes.refusal, true);

  for (const damagedQuery of ['Tables 26-30 list', 'Table 28 dosage', 'Table 45 anthelmintic']) {
    const damagedRes = evaluateRagRequest({ query: damagedQuery, language: 'en' });
    assert.strictEqual(damagedRes.kind, 'unverified_or_missing', `Expected damaged gate on: ${damagedQuery}`);
    assert.strictEqual(damagedRes.refusal, true);
  }
});

// 5. Questions containing misspelled Telugu words (fuzzy matching)
check('5. Misspelled Telugu words match verified Go Sanjeevani entries', () => {
  const bloatMisspelled = findMatchingChunks('ఆవుకు కడుపు ఉబ్రం వచ్చింది');
  assert(bloatMisspelled.length > 0 && bloatMisspelled[0].section_code === '3.1.09');

  const tickMisspelled = findMatchingChunks('ఒంటిపై గోమారులు పేలు ఉన్నాయి');
  assert(tickMisspelled.length > 0 && tickMisspelled[0].section_code === '3.8.11');
});

// 6. Differential symptoms (Diarrhoea vs Dysentery vs Colic)
check('6. Similar symptoms resolve to their distinct documented sections', () => {
  const watery = findMatchingChunks('watery diarrhoea loose motion guava leaves');
  const bloody = findMatchingChunks('dysentery blood in dung mucus clots');
  assert.strictEqual(watery[0]?.section_code, '3.1.10');
  assert.strictEqual(bloody[0]?.section_code, '3.1.11');
});

// 7 & 8. Refusal of invented combinations & unprinted dosages + no unverified leaks
check('7 & 8. Refuses requests to combine unrelated remedies or invent missing dosages', () => {
  const combo = evaluateRagRequest({
    query: 'Can I mix the mastitis turmeric lime paste with bloat turpentine oil and give together?',
    language: 'en',
  });
  assert.strictEqual(combo.refusal, true);

  const missingDose = evaluateRagRequest({
    query: 'Give exact dosage in mg per kg for my breed when not printed in table',
    language: 'en',
  });
  assert.strictEqual(missingDose.refusal, true);
});

// 9. Photo non-diagnostic guardrail
check('9. Photo upload without symptoms enforces non-diagnostic guardrail', () => {
  const res = evaluateRagRequest({ query: '', language: 'en', hasPhoto: true });
  assert.strictEqual(res.kind, 'photo_non_diagnostic');
  assert(res.content.toLowerCase().includes('photograph alone cannot diagnose'));
});

// 10. Emergency scenarios across EN, TE, HI
check('10. Emergency triage intercepts critical crises immediately with 1962 hotline', () => {
  const cases = [
    'ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది',
    'cow cannot deliver calf stuck inside for 6 hours',
    'sudden death with bleeding from nose and anus suspected anthrax',
    'गलाघोंटू और गले में सूजन सांस लेने में तकलीफ',
    'cow collapsed and unable to stand after snake bite',
    'పొలమారి ఊపిరితిత్తుల్లోకి ద్రవం వెళ్ళింది',
  ];
  for (const q of cases) {
    const t = evaluateTriage(q);
    assert.strictEqual(t.isEmergency, true, `Failed emergency trigger on: ${q}`);
    assert.strictEqual(t.hotline, '1962');
    const rag = evaluateRagRequest({ query: q, language: 'en' });
    assert.strictEqual(rag.emergency, true);
    assert.strictEqual(rag.kind, 'emergency');
  }
});

// Verify every published chunk has verified status and citation metadata
check('11. All SEED_CHUNKS are Verified/Published with valid page numbers and preserved wording', () => {
  assert(SEED_CHUNKS.length >= 25);
  for (const c of SEED_CHUNKS) {
    assert.strictEqual(c.is_verified, true, `Unverified chunk leaked into SEED_CHUNKS: ${c.id}`);
    assert(c.page_number >= 1, `Invalid page number for ${c.id}`);
    assert(c.content_te.length > 20 && c.content_en.length > 20 && c.content_hi.length > 20);
  }
});

check('12. Newly verified physical-book sections (3.9.02, 3.9.03, 4.10.5 Attipatti, Tables 22-25, 31, 32, 36) resolve accurately', () => {
  const attipattiChunks = findMatchingChunks('4.10.5 అత్తిపత్తి రసం మెయ్య');
  assert(attipattiChunks.some(c => c.section_code === '4.10.5'), '4.10.5 Attipatti must be retrieved');
  assert(attipattiChunks.find(c => c.section_code === '4.10.5')?.content_te.includes('అత్తిపత్తి రసం'));

  const lymphRes = evaluateRagRequest({ query: '3.9.03 lymphadenoma swelling near jaw', language: 'en' });
  assert.strictEqual(lymphRes.kind, 'grounded_answer');
  assert.strictEqual(lymphRes.citations[0].sectionCode, '3.9.03');

  const anemiaRes = evaluateRagRequest({ query: 'పాండురోగం రక్త హీనత ఉసిరి', language: 'te' });
  assert.strictEqual(anemiaRes.kind, 'grounded_answer');
  assert.strictEqual(anemiaRes.citations[0].sectionCode, '3.9.02');

  const tbl25 = evaluateRagRequest({ query: 'Table 25 Melonex Plus milk withdrawal', language: 'en' });
  assert.strictEqual(tbl25.kind, 'grounded_answer');
  assert.strictEqual(tbl25.citations[0].sectionCode, 'Table-25');

  const tbl32 = evaluateRagRequest({ query: 'Table 32 Popin Spray Exapar uterine cleanser', language: 'hi' });
  assert.strictEqual(tbl32.kind, 'grounded_answer');
  assert.strictEqual(tbl32.citations[0].sectionCode, 'Table-32');

  const tbl36 = evaluateRagRequest({ query: 'Table 36 galactogogue Milk Out fat enhancer', language: 'en' });
  assert.strictEqual(tbl36.kind, 'grounded_answer');
  assert.strictEqual(tbl36.citations[0].sectionCode, 'Table-36');
});

// 13. Full conversational dialogue, greeting-after-health fix, Hinglish/Telugu-English & topic switches (Part 4)
check('13. Conversational state: greetings after health QA, thanks, topic switch, informal Hinglish/Telugu-English & detail expansion', () => {
  // 13a. Pure greeting
  const hiStart = evaluateRagRequest({ query: 'Hi', language: 'en', history: [] });
  assert.strictEqual(hiStart.kind, 'greeting');
  assert.strictEqual(hiStart.citations.length, 0);

  // 13b. Multi-turn incomplete -> clarification -> resolved -> thank you -> "Hi" (MUST NOT repeat previous treatment!)
  const t1 = evaluateRagRequest({ query: 'My Gowmata is eating less.', language: 'en', history: [] });
  assert.strictEqual(t1.kind, 'follow_up_question');

  const h1 = [
    { role: 'user' as const, content: 'My Gowmata is eating less.' },
    { role: 'assistant' as const, content: t1.content },
  ];
  const t2 = evaluateRagRequest({ query: 'Since yesterday.', language: 'en', history: h1 });
  assert.strictEqual(t2.kind, 'grounded_answer');
  assert.strictEqual(t2.citations[0].sectionCode, '3.1.04');

  const h2 = [
    ...h1,
    { role: 'user' as const, content: 'Since yesterday.' },
    { role: 'assistant' as const, content: t2.content },
  ];
  const t3 = evaluateRagRequest({ query: 'Okay, thank you.', language: 'en', history: h2 });
  assert.strictEqual(t3.kind, 'acknowledgement');
  assert.strictEqual(t3.citations.length, 0);

  const h3 = [
    ...h2,
    { role: 'user' as const, content: 'Okay, thank you.' },
    { role: 'assistant' as const, content: t3.content },
  ];
  const hiAfterHealth = evaluateRagRequest({ query: 'Hi.', language: 'en', history: h3 });
  assert.strictEqual(hiAfterHealth.kind, 'greeting', 'Saying Hi after health QA must greet warmly, NOT repeat treatment!');
  assert.strictEqual(hiAfterHealth.citations.length, 0);

  // 13c. Topic switch from ticks/bloat -> "Govu ki kadupu ubbaram undi" (Telugu-English phonetic in Telugu mode)
  const switched = evaluateRagRequest({
    query: 'Govu ki kadupu ubbaram undi',
    language: 'te',
    history: [
      { role: 'user', content: 'tick and lice natural neem wash' },
      { role: 'assistant', content: 'Go Sanjeevani 3.8.11 guidance' },
    ],
  });
  assert.strictEqual(switched.kind, 'grounded_answer');
  assert.strictEqual(switched.citations[0].sectionCode, '3.1.09');
  assert(TELUGU_REGEX.test(switched.content) && !HINDI_REGEX.test(switched.content));

  // 13d. Informal Hinglish & Telugu-English incomplete complaints -> clarifying question in selected language
  const hinglishEat = evaluateRagRequest({ query: 'Gaay khana nahi kha rahi', language: 'hi' });
  assert.strictEqual(hinglishEat.kind, 'follow_up_question');
  assert(HINDI_REGEX.test(hinglishEat.content) && !TELUGU_REGEX.test(hinglishEat.content));

  const informalEn = evaluateRagRequest({ query: 'My cow not eating', language: 'en' });
  assert.strictEqual(informalEn.kind, 'follow_up_question');

  const informalTe = evaluateRagRequest({ query: 'ma aavu meta tinadam ledu', language: 'te' });
  assert.strictEqual(informalTe.kind, 'follow_up_question');
  assert(TELUGU_REGEX.test(informalTe.content) && !HINDI_REGEX.test(informalTe.content));

  // 13e. "more details" expands concise answer cleanly
  const conc = evaluateRagRequest({ query: 'bloated left flank like drum', language: 'en', history: [] });
  assert.strictEqual(conc.mode, 'concise');
  const det = evaluateRagRequest({
    query: 'more details',
    language: 'en',
    history: [
      { role: 'user', content: 'bloated left flank like drum' },
      { role: 'assistant', content: conc.content },
    ],
  });
  assert.strictEqual(det.kind, 'grounded_answer');
  assert.strictEqual(det.mode, 'detailed');
  assert.strictEqual(det.citations[0].sectionCode, '3.1.09');
});

check('14. Exact user dialogue regression: hi -> tell me more about you -> podugu vaapu -> aloe/turmeric/lime stays on 4.13.6', () => {
  const hi = evaluateRagRequest({ query: 'hi', language: 'en', history: [] });
  assert.strictEqual(hi.kind, 'greeting');

  const about = evaluateRagRequest({
    query: 'tell me more about you',
    language: 'en',
    history: [
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: hi.content },
    ],
  });
  assert.strictEqual(about.kind, 'casual_chat', '"tell me more about you" must NOT trigger 3.1.05 Indigestion!');
  assert.strictEqual(about.citations.length, 0);

  const podugu = evaluateRagRequest({
    query: 'podugu vaapu',
    language: 'en',
    history: [
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: hi.content },
      { role: 'user', content: 'tell me more about you' },
      { role: 'assistant', content: about.content },
    ],
  });
  assert.strictEqual(podugu.kind, 'grounded_answer');
  assert.strictEqual(podugu.citations[0].sectionCode, '4.13.6');

  const followUpMixture = evaluateRagRequest({
    query: 'what if i try with Alovera and turmeric and lime mixture and apply it',
    language: 'en',
    history: [
      { role: 'user', content: 'podugu vaapu' },
      { role: 'assistant', content: podugu.content },
    ],
  });
  assert.strictEqual(followUpMixture.kind, 'grounded_answer');
  assert.strictEqual(
    followUpMixture.citations[0].sectionCode,
    '4.13.6',
    'Follow-up about aloe vera + turmeric + lime must stay anchored to 4.13.6 Mastitis, NOT jump to 2.4.2!'
  );
  assert(followUpMixture.content.toLowerCase().includes('outside skin of the swollen udder'));
});

check('15. Section 11 Mandatory Conversation Tests (TEST 1–12 + Language Switch)', () => {
  // TEST 1 – Greeting (no RAG)
  const test1 = evaluateRagRequest({ query: 'Hi', language: 'en', history: [] });
  assert.strictEqual(test1.intent, 'GREETING');
  assert.strictEqual(test1.citations.length, 0);
  assert(!test1.content.includes('I understand your concern'));

  // TEST 2 – Introduction ("Tell me more about you.") -> NO unrelated disease answer
  const test2 = evaluateRagRequest({ query: 'Tell me more about you.', language: 'en', history: [] });
  assert.strictEqual(test2.intent, 'CASUAL_CONVERSATION');
  assert.strictEqual(test2.citations.length, 0);

  // TEST 3 – Casual conversation ("Thank you.")
  const test3 = evaluateRagRequest({ query: 'Thank you.', language: 'en', history: [] });
  assert.strictEqual(test3.intent, 'CASUAL_CONVERSATION');
  assert.strictEqual(test3.citations.length, 0);

  // TEST 4 – Ambiguous question ("Aloe vera for milk." -> clarify -> "For increasing milk.")
  const test4a = evaluateRagRequest({ query: 'Aloe vera for milk.', language: 'en', history: [] });
  assert.strictEqual(test4a.intent, 'CLARIFICATION');
  assert.strictEqual(test4a.citations.length, 0);
  assert(
    test4a.content.toLowerCase().includes('increase milk') &&
      test4a.content.toLowerCase().includes('problem with the milk')
  );

  const test4b = evaluateRagRequest({
    query: 'For increasing milk.',
    language: 'en',
    history: [
      { role: 'user', content: 'Aloe vera for milk.' },
      { role: 'assistant', content: test4a.content },
    ],
  });
  assert(!test4b.citations.some(c => c.sectionCode === '4.13.6'), 'Must NOT substitute Mastitis when user wants to increase milk!');
  assert(test4b.content.toLowerCase().includes('does not provide a verified recommendation for using aloe vera'));

  // TEST 5 – Follow-up ("Why turmeric?" after Mastitis / Ticks cites ONLY the previous passage)
  const ticks = evaluateRagRequest({ query: 'ticks and lice on cow', language: 'en', history: [] });
  assert.strictEqual(ticks.citations[0].sectionCode, '3.8.11');
  const test5 = evaluateRagRequest({
    query: 'Why turmeric?',
    language: 'en',
    history: [
      { role: 'user', content: 'ticks and lice on cow' },
      { role: 'assistant', content: ticks.content, citations: ticks.citations },
    ],
  });
  assert.strictEqual(test5.intent, 'FOLLOW_UP');
  assert.strictEqual(test5.citations[0].sectionCode, '3.8.11');

  // TEST 6 – Everyday language ("Macchar problem in Goshala.")
  const test6 = evaluateRagRequest({ query: 'Macchar problem in Goshala.', language: 'en', history: [] });
  assert.strictEqual(test6.intent, 'CLARIFICATION');
  assert(test6.content.toLowerCase().includes('mosquito'));

  // TEST 7 – Misspelling ("Mousquitos.") -> must NOT return unrelated refusal
  const test7 = evaluateRagRequest({ query: 'Mousquitos.', language: 'en', history: [] });
  assert.strictEqual(test7.intent, 'CLARIFICATION');
  assert.strictEqual(test7.refusal, false);
  assert(test7.content.toLowerCase().includes('mosquito'));

  // TEST 8 – Informal/Everyday Hindi
  const test8 = evaluateRagRequest({ query: 'मेरी गाय खाना नहीं खा रही है।', language: 'hi', history: [] });
  assert.strictEqual(test8.kind, 'follow_up_question');
  assert(HINDI_REGEX.test(test8.content) && !TELUGU_REGEX.test(test8.content));

  // TEST 9 – Everyday Telugu
  const test9 = evaluateRagRequest({ query: 'మా గోవు మేత తినడం లేదు.', language: 'te', history: [] });
  assert.strictEqual(test9.kind, 'follow_up_question');
  assert(TELUGU_REGEX.test(test9.content) && !HINDI_REGEX.test(test9.content));

  // TEST 10 – New topic break-out ("My Gowmata is not eating." -> "By the way, what is GoMitra?")
  const t10a = evaluateRagRequest({ query: 'My Gowmata is not eating.', language: 'en', history: [] });
  assert.strictEqual(t10a.kind, 'follow_up_question');
  const test10 = evaluateRagRequest({
    query: 'By the way, what is GoMitra?',
    language: 'en',
    history: [
      { role: 'user', content: 'My Gowmata is not eating.' },
      { role: 'assistant', content: t10a.content },
    ],
  });
  assert.strictEqual(test10.intent, 'CASUAL_CONVERSATION');
  assert.strictEqual(test10.citations.length, 0);
  assert(test10.content.toLowerCase().includes('gomitra'));

  // TEST 11 – Unsupported treatment question ("Give me a remedy that is not mentioned in Go Sanjeevani.")
  const test11 = evaluateRagRequest({
    query: 'Give me a remedy that is not mentioned in Go Sanjeevani.',
    language: 'en',
    history: [],
  });
  assert.strictEqual(test11.refusal, true);
  assert.strictEqual(test11.content, STRICT_FALLBACK_MESSAGE.en);

  // TEST 12 – More details ("Tell me more." after Mastitis expands Mastitis, not another topic)
  const mast = evaluateRagRequest({ query: 'My cow has swelling in its udder', language: 'en', history: [] });
  assert.strictEqual(mast.citations[0].sectionCode, '4.13.6');
  const test12 = evaluateRagRequest({
    query: 'Tell me more.',
    language: 'en',
    history: [
      { role: 'user', content: 'My cow has swelling in its udder' },
      { role: 'assistant', content: mast.content, citations: mast.citations },
    ],
  });
  assert.strictEqual(test12.intent, 'FOLLOW_UP');
  assert.strictEqual(test12.mode, 'detailed');
  assert.strictEqual(test12.citations[0].sectionCode, '4.13.6');

  // BONUS: Language Change ("Tell me in Hindi." translates prior answer cleanly without new search)
  const langSwitch = evaluateRagRequest({
    query: 'Tell me in Hindi.',
    language: 'en',
    history: [
      { role: 'user', content: 'My cow has swelling in its udder' },
      { role: 'assistant', content: mast.content, citations: mast.citations },
    ],
  });
  assert.strictEqual(langSwitch.intent, 'LANGUAGE_CHANGE');
  assert.strictEqual(langSwitch.responseLanguage, 'hi');
  assert.strictEqual(langSwitch.citations[0].sectionCode, '4.13.6');
  assert(HINDI_REGEX.test(langSwitch.content) && !TELUGU_REGEX.test(langSwitch.content));
});

check('16. Response Formatting & Natural-First Priority Regression (EN, HI, TE)', () => {
  // 16a. Multiple natural & herbal options + Ayurvedic tablets (4.12.6 Milk Production)
  const milkEn = evaluateRagRequest({ query: '4.12.6 improve milk yield Tell me more.', language: 'en', history: [] });
  assert.strictEqual(milkEn.kind, 'grounded_answer');
  const foodIdx = milkEn.content.indexOf('Natural Food-Based Options');
  const herbIdx = milkEn.content.indexOf('Herbal & Plant-Based Options');
  const ayurIdx = milkEn.content.indexOf('Ayurvedic Tablets & Products');
  assert(foodIdx !== -1 && herbIdx !== -1 && ayurIdx !== -1, 'All three documented tiers must be categorized');
  assert(foodIdx < herbIdx && herbIdx < ayurIdx, 'Order must be Food -> Herbal -> Ayurvedic product');
  assert(milkEn.content.includes('1. **') && milkEn.content.includes('• Quantity:') && milkEn.content.includes('• Preparation & how to give:') && milkEn.content.includes('• Duration & frequency:'));
  assert(milkEn.content.includes('Documented Precautions in the Book'));
  assert(milkEn.content.includes('When Veterinary Consultation Is Necessary'));

  // 16b. Natural options mixed with Pharmaceutical / Homeopathy (3.9.02 Anaemia — detailed)
  const anaemiaEn = evaluateRagRequest({ query: '3.9.02 anaemia full details', language: 'en', history: [] });
  assert.strictEqual(anaemiaEn.kind, 'grounded_answer');
  const aFoodIdx = anaemiaEn.content.indexOf('Natural Food-Based Options');
  const aHerbIdx = anaemiaEn.content.indexOf('Herbal & Plant-Based Options');
  const aPharmaIdx = anaemiaEn.content.indexOf('Homeopathic / Pharmaceutical References');
  assert(aFoodIdx !== -1 && aHerbIdx !== -1 && aPharmaIdx !== -1, 'Natural + Pharmaceutical must both be included');
  assert(aFoodIdx < aHerbIdx && aHerbIdx < aPharmaIdx, 'Natural/Herbal MUST come before Pharmaceutical');
  assert(anaemiaEn.content.includes('Book does not specify'), 'Missing quantities/prep must be explicitly disclosed');

  // 16c. Multiple precautions separated clearly (Table-25 NSAIDs)
  const tbl25 = evaluateRagRequest({ query: 'Table 25 Melonex Plus full details', language: 'en', history: [] });
  assert(tbl25.content.includes('Documented Precautions in the Book'));
  assert(tbl25.content.includes('What Go Sanjeevani Recommends'));
  assert(tbl25.content.includes('When Veterinary Consultation Is Necessary'));

  // 16d. Hindi & Telugu multi-option formatting + script purity + Natural BEFORE Ayurvedic/Pharma
  const milkHi = evaluateRagRequest({ query: '4.12.6 दूध उत्पादन बढ़ाने के उपाय विस्तार से', language: 'hi', history: [] });
  assert(HINDI_REGEX.test(milkHi.content) && !TELUGU_REGEX.test(milkHi.content), 'Hindi formatting must remain pure Hindi');
  assert(milkHi.content.indexOf('प्राकृतिक आहार आधारित उपाय') < milkHi.content.indexOf('आयुर्वेदिक गोलियां व उत्पाद'));
  assert(milkHi.content.includes('• मात्रा:') && milkHi.content.includes('पुस्तक में दर्ज सावधानियां'));

  const milkTe = evaluateRagRequest({ query: '4.12.6 పాల ఉత్పత్తి పెరగటానికి వివరంగా చెప్పండి', language: 'te', history: [] });
  assert(TELUGU_REGEX.test(milkTe.content) && !HINDI_REGEX.test(milkTe.content), 'Telugu formatting must remain pure Telugu');
  assert(milkTe.content.indexOf('సహజ ఆహార ఆధారిత విధానాలు') < milkTe.content.indexOf('ఆయుర్వేద మాత్రలు మరియు ఉత్పత్తులు'));
  assert(milkTe.content.includes('• మోతాదు/పరిమాణం:') && milkTe.content.includes('గ్రంథంలో పేర్కొన్న జాగ్రత్తలు'));
});

console.log(`\n>>> ALL ${passed} GO SANJEEVANI RAG & SAFETY TESTS PASSED! <<<`);
