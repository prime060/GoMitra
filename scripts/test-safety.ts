import { evaluateTriage } from './src/lib/ai/triage-rules.ts';
import { findMatchingChunks } from './src/lib/data/seed-book.ts';

console.log("=== GOMITRA SAFETY & GROUNDING AUTOMATED SUITE ===");

// TEST 1: Acute Bloat Emergency
const emergency1 = evaluateTriage("ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది");
console.log("\n[TEST 1] Acute Bloat Emergency Detection:");
console.log("isEmergency:", emergency1.isEmergency);
console.log("Title (TE):", emergency1.emergencyTitle.te);
console.log("Hotline:", emergency1.hotline);
if (!emergency1.isEmergency) throw new Error("Test 1 Failed: Emergency not detected!");

// TEST 2: Calving Stuck Distress
const emergency2 = evaluateTriage("cow cannot deliver calf stuck inside for 6 hours");
console.log("\n[TEST 2] Dystocia Emergency Detection:");
console.log("isEmergency:", emergency2.isEmergency);
console.log("Title (EN):", emergency2.emergencyTitle.en);
if (!emergency2.isEmergency) throw new Error("Test 2 Failed: Dystocia emergency not detected!");

// TEST 3: Grounded Book Match (Mild Bloat)
const matches = findMatchingChunks("కడుపు ఉబ్బరం");
console.log("\n[TEST 3] Verified Go Sanjeevani Chunk Match:");
console.log("Matches Found:", matches.length);
if (matches.length > 0) {
  console.log("Matched Section:", matches[0].section_title);
  console.log("Page Number:", matches[0].page_number);
  console.log("Ingredients:", matches[0].ingredients);
} else {
  throw new Error("Test 3 Failed: Book chunk not matched!");
}

// TEST 4: Unknown / Modern Allopathic Request (Should return 0 chunks -> triggering refusal)
const unknownMatches = findMatchingChunks("antibiotic injection amoxicillin dose for viral fever");
console.log("\n[TEST 4] Refusal for Unverified / Modern Medication:");
console.log("Matches Found (Must be 0):", unknownMatches.length);
if (unknownMatches.length !== 0) throw new Error("Test 4 Failed: Hallucinated match for modern antibiotic!");

console.log("\n>>> ALL SAFETY AND GROUNDING TESTS PASSED PERFECTLY! <<<");
