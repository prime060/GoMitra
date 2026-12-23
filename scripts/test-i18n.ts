import fs from 'fs';
import path from 'path';
import { translations } from '../src/lib/i18n';
import { SEED_CHAPTERS, SEED_CHUNKS, getLocalizedBookChapter, getLocalizedBookChunk } from '../src/lib/data/seed-book';
import { SAMPLE_COMMUNITY_CASES } from '../src/lib/data/sample-cases';
import { SAMPLE_NUTRITION_INGREDIENTS } from '../src/lib/data/sample-nutrition';
import { SAMPLE_CONVERSATION_HISTORY } from '../src/lib/data/sample-conversations';
import { GUIDED_QUESTION_STEPS } from '../src/lib/data/guided-questions';
import { evaluateTriage } from '../src/lib/ai/triage-rules';
import { SupportedLanguage } from '../src/lib/types';

const TELUGU_REGEX = /[\u0C00-\u0C7F]/;
// Exclude U+0964 (Danda) and U+0965 (Double Danda ॥ used in Telugu book prints like గ్రా॥, చొ॥న)
const HINDI_REGEX = /[\u0900-\u0963\u0966-\u097F]/;

let failures: string[] = [];
let checks = 0;

function assert(condition: boolean, message: string) {
  checks++;
  if (!condition) {
    failures.push(message);
  }
}

function checkScriptPurity(lang: SupportedLanguage, text: string, context: string) {
  assert(typeof text === 'string' && text.trim().length > 0, `[${lang}] Empty/missing text at ${context}`);
  if (!text) return;

  if (lang === 'en') {
    assert(!TELUGU_REGEX.test(text), `[en] Unexpected Telugu script in "${text}" at ${context}`);
    assert(!HINDI_REGEX.test(text), `[en] Unexpected Hindi script in "${text}" at ${context}`);
  } else if (lang === 'hi') {
    assert(!TELUGU_REGEX.test(text), `[hi] Unexpected Telugu script in "${text}" at ${context}`);
  } else if (lang === 'te') {
    assert(!HINDI_REGEX.test(text), `[te] Unexpected Hindi script in "${text}" at ${context}`);
  }
}

function walkTranslations(objEn: any, objTe: any, objHi: any, prefix = '') {
  for (const key of Object.keys(objEn)) {
    const curPath = prefix ? `${prefix}.${key}` : key;
    const valEn = objEn[key];
    const valTe = objTe?.[key];
    const valHi = objHi?.[key];

    if (typeof valEn === 'object' && valEn !== null) {
      assert(typeof valTe === 'object' && valTe !== null, `Missing Telugu object for ${curPath}`);
      assert(typeof valHi === 'object' && valHi !== null, `Missing Hindi object for ${curPath}`);
      walkTranslations(valEn, valTe, valHi, curPath);
    } else {
      checkScriptPurity('en', valEn, `translations.en.${curPath}`);
      checkScriptPurity('te', valTe, `translations.te.${curPath}`);
      checkScriptPurity('hi', valHi, `translations.hi.${curPath}`);
    }
  }
}

console.log('=== GOMITRA MULTILINGUAL CONSISTENCY AUDIT TEST ===\n');

// 1. Centralized Dictionaries
walkTranslations(translations.en, translations.te, translations.hi);

// 1b. Verify explicit Go Sanjeevani attribution across EN/TE/HI
assert(translations.en.bookTitle.includes('Go Sanjeevani'), 'English bookTitle must cite Go Sanjeevani');
assert(translations.te.bookTitle.includes('గో-సంజీవని'), 'Telugu bookTitle must cite గో-సంజీవని');
assert(translations.hi.bookTitle.includes('गो-संजीवनी'), 'Hindi bookTitle must cite गो-संजीवनी');
assert(
  translations.en.surabhi.refusalText ===
    'The available Go Sanjeevani knowledge does not provide a verified answer to this question. Please consult a qualified veterinarian.',
  'English refusal text must match strict Go Sanjeevani policy'
);

// 2. Traditional Care Book Data
for (const lang of ['en', 'te', 'hi'] as SupportedLanguage[]) {
  for (const ch of SEED_CHAPTERS) {
    const loc = getLocalizedBookChapter(ch, lang);
    checkScriptPurity(lang, loc.title, `SEED_CHAPTERS.${ch.id}.title`);
    checkScriptPurity(lang, loc.description, `SEED_CHAPTERS.${ch.id}.description`);
  }
  for (const chunk of SEED_CHUNKS) {
    const loc = getLocalizedBookChunk(chunk, lang);
    checkScriptPurity(lang, loc.sectionTitle, `SEED_CHUNKS.${chunk.id}.sectionTitle`);
    checkScriptPurity(lang, loc.content, `SEED_CHUNKS.${chunk.id}.content`);
    checkScriptPurity(lang, loc.dosage, `SEED_CHUNKS.${chunk.id}.dosage`);
    checkScriptPurity(lang, loc.contraindications, `SEED_CHUNKS.${chunk.id}.contraindications`);
    loc.ingredients.forEach((ing, i) =>
      checkScriptPurity(lang, ing, `SEED_CHUNKS.${chunk.id}.ingredients[${i}]`)
    );
    loc.preparationSteps.forEach((step, i) =>
      checkScriptPurity(lang, step, `SEED_CHUNKS.${chunk.id}.preparationSteps[${i}]`)
    );
  }
}

// 3. Community Cases
for (const c of SAMPLE_COMMUNITY_CASES) {
  assert(!TELUGU_REGEX.test(c.farmer_name) && !HINDI_REGEX.test(c.farmer_name),
    `Community farmer_name "${c.farmer_name}" should not contain regional script brackets`);

  checkScriptPurity('en', c.title_en, `case.${c.id}.title_en`);
  checkScriptPurity('te', c.title_te, `case.${c.id}.title_te`);
  checkScriptPurity('hi', c.title_hi, `case.${c.id}.title_hi`);
  checkScriptPurity('en', c.description_en, `case.${c.id}.description_en`);
  checkScriptPurity('te', c.description_te, `case.${c.id}.description_te`);
  checkScriptPurity('hi', c.description_hi, `case.${c.id}.description_hi`);

  checkScriptPurity('en', c.village_state, `case.${c.id}.village_state`);
  checkScriptPurity('te', c.village_state_te || '', `case.${c.id}.village_state_te`);
  checkScriptPurity('hi', c.village_state_hi || '', `case.${c.id}.village_state_hi`);

  checkScriptPurity('en', c.cattle_breed, `case.${c.id}.cattle_breed`);
  checkScriptPurity('te', c.cattle_breed_te || '', `case.${c.id}.cattle_breed_te`);
  checkScriptPurity('hi', c.cattle_breed_hi || '', `case.${c.id}.cattle_breed_hi`);

  checkScriptPurity('en', c.condition_category, `case.${c.id}.condition_category`);
  checkScriptPurity('te', c.condition_category_te || '', `case.${c.id}.condition_category_te`);
  checkScriptPurity('hi', c.condition_category_hi || '', `case.${c.id}.condition_category_hi`);

  c.recovery_updates.forEach((u, idx) => {
    checkScriptPurity('en', u.title_en, `case.${c.id}.updates[${idx}].title_en`);
    checkScriptPurity('te', u.title_te, `case.${c.id}.updates[${idx}].title_te`);
    checkScriptPurity('hi', u.title_hi || '', `case.${c.id}.updates[${idx}].title_hi`);
    checkScriptPurity('en', u.description_en, `case.${c.id}.updates[${idx}].description_en`);
    checkScriptPurity('te', u.description_te, `case.${c.id}.updates[${idx}].description_te`);
    checkScriptPurity('hi', u.description_hi || '', `case.${c.id}.updates[${idx}].description_hi`);
  });

  c.community_responses.forEach((r, idx) => {
    checkScriptPurity('en', r.comment, `case.${c.id}.responses[${idx}].comment`);
    checkScriptPurity('te', r.comment_te || '', `case.${c.id}.responses[${idx}].comment_te`);
    checkScriptPurity('hi', r.comment_hi || '', `case.${c.id}.responses[${idx}].comment_hi`);
  });
}

// 4. Nutrition Data
for (const n of SAMPLE_NUTRITION_INGREDIENTS) {
  checkScriptPurity('en', n.name_en, `nutrition.${n.id}.name_en`);
  checkScriptPurity('te', n.name_te, `nutrition.${n.id}.name_te`);
  checkScriptPurity('hi', n.name_hi, `nutrition.${n.id}.name_hi`);
  checkScriptPurity('en', n.benefits_en, `nutrition.${n.id}.benefits_en`);
  checkScriptPurity('te', n.benefits_te, `nutrition.${n.id}.benefits_te`);
  checkScriptPurity('hi', n.benefits_hi, `nutrition.${n.id}.benefits_hi`);
  checkScriptPurity('en', n.book_reference.section, `nutrition.${n.id}.section`);
  checkScriptPurity('te', n.book_reference.section_te || '', `nutrition.${n.id}.section_te`);
  checkScriptPurity('hi', n.book_reference.section_hi || '', `nutrition.${n.id}.section_hi`);
  checkScriptPurity('en', n.recommended_daily_quantity, `nutrition.${n.id}.qty`);
  checkScriptPurity('te', n.recommended_daily_quantity_te || '', `nutrition.${n.id}.qty_te`);
  checkScriptPurity('hi', n.recommended_daily_quantity_hi || '', `nutrition.${n.id}.qty_hi`);
}

// 5. Guided Questions & History
for (const step of GUIDED_QUESTION_STEPS) {
  checkScriptPurity('en', step.question_en, `guided.${step.id}.question_en`);
  checkScriptPurity('te', step.question_te, `guided.${step.id}.question_te`);
  checkScriptPurity('hi', step.question_hi, `guided.${step.id}.question_hi`);
  for (const opt of step.options) {
    checkScriptPurity('en', opt.label_en, `guided.${step.id}.${opt.id}.label_en`);
    checkScriptPurity('te', opt.label_te, `guided.${step.id}.${opt.id}.label_te`);
    checkScriptPurity('hi', opt.label_hi, `guided.${step.id}.${opt.id}.label_hi`);
    checkScriptPurity('en', opt.query_text_en || opt.query_text, `guided.${step.id}.${opt.id}.query_en`);
    checkScriptPurity('te', opt.query_text_te || '', `guided.${step.id}.${opt.id}.query_te`);
    checkScriptPurity('hi', opt.query_text_hi || '', `guided.${step.id}.${opt.id}.query_hi`);
  }
}

for (const s of SAMPLE_CONVERSATION_HISTORY) {
  checkScriptPurity('en', s.title_en, `history.${s.id}.title_en`);
  checkScriptPurity('te', s.title_te, `history.${s.id}.title_te`);
  checkScriptPurity('hi', s.title_hi || '', `history.${s.id}.title_hi`);
}

// 6. Triage Rules
const triageQueries = [
  'severe bloat unable to breathe',
  'cow cannot deliver calf stuck inside',
  'bleeding from nose sudden death',
  'swollen throat froth from mouth'
];
for (const q of triageQueries) {
  const res = evaluateTriage(q);
  assert(res.isEmergency, `Expected emergency trigger for "${q}"`);
  checkScriptPurity('en', res.emergencyTitle.en, `triage("${q}").title.en`);
  checkScriptPurity('te', res.emergencyTitle.te, `triage("${q}").title.te`);
  checkScriptPurity('hi', res.emergencyTitle.hi, `triage("${q}").title.hi`);
  checkScriptPurity('en', res.recommendedAction.en, `triage("${q}").action.en`);
  checkScriptPurity('te', res.recommendedAction.te, `triage("${q}").action.te`);
  checkScriptPurity('hi', res.recommendedAction.hi, `triage("${q}").action.hi`);
}

// 7. Source File Scan: ensure no UI file has language === 'te' without language === 'hi'
function walkSrc(dir: string): string[] {
  let out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkSrc(p));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(p);
  }
  return out;
}

for (const file of walkSrc(path.join(__dirname, '..', 'src'))) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.includes("language === 'te'")) {
      const windowCtx = lines.slice(idx, idx + 12).join(' ');
      assert(
        windowCtx.includes("language === 'hi'"),
        `Missing Hindi branch near ${path.relative(process.cwd(), file)}:${idx + 1}`
      );
    }
  });
}

console.log(`Total checks executed: ${checks}`);
if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length} issues found):`);
  failures.forEach(f => console.error(` - ${f}`));
  process.exit(1);
} else {
  console.log('\n>>> ALL MULTILINGUAL CONSISTENCY & SCRIPT PURITY CHECKS PASSED! <<<');
}
