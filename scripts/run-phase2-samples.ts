import { ingestPdfBatchToRegistry } from '../src/lib/library/ingestion-manager';

function printUsageAndSummary(label: string, res: ReturnType<typeof ingestPdfBatchToRegistry>) {
  const r = res.report;
  console.log(`\n=== ${label} ===`);
  console.log(`Book ID: ${r.bookId}`);
  console.log(`Job Status: ${r.jobStatus} | Interrupted: ${r.interrupted}`);
  console.log(`Last Completed PDF Page: ${r.lastCompletedPdfPage} / ${r.totalPdfPages}`);
  console.log(`Pages Processed This Run: ${r.pagesProcessedThisRun}`);
  console.log(`Staged Candidate Passages (inactive/NEEDS_REVIEW): ${r.stagedPassagesCount}`);
  console.log(`Failed Pages: [${r.failedPages.join(', ')}] | Duplicate Pages: [${r.duplicatePages.join(', ')}]`);
  console.log(`Peak Worker RSS: ${r.peakRssMb} MB | Elapsed: ${r.elapsedSeconds}s`);
  console.log(`External API Calls: ${r.externalApiCalls} | Est. External Cost: $${r.estimatedExternalCostUsd.toFixed(4)}`);

  const book = res.state.books.find(b => b.book_id === r.bookId);
  console.log(
    `Registry Book State: ocr=${book?.ocr_status}, approval=${book?.approval_status}, activeForRag=${book?.is_active_for_rag}`
  );

  console.log('\nPage-by-Page Results:');
  for (const rp of r.rawPages) {
    const qtyCount = (rp.detected_quantities || []).length;
    const uncertainQty = (rp.detected_quantities || []).filter(q => q.uncertain).map(q => q.raw_text);
    const previewSnippet = (rp.extracted_text || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    console.log(
      `  PDF p.${rp.pdf_page_number}${rp.split_half && rp.split_half !== 'full' ? ` (${rp.split_half})` : ''} | ` +
        `Printed p.${rp.printed_page_number ?? 'missing'} | Method: ${rp.extraction_method} | ` +
        `Rot: ${rp.detected_orientation_deg}° | Conf: ${rp.ocr_confidence ?? 'n/a'} | Status: ${rp.review_status} | ` +
        `Qtys: ${qtyCount}${uncertainQty.length > 0 ? ` (uncertain: ${uncertainQty.join(', ')})` : ''} | ` +
        `Flags: [${rp.ocr_flags.join(', ')}] | Text(${rp.extracted_text.length}ch): "${previewSnippet}"`
    );
  }
}

function main() {
  const vetyPath = 'C:\\Users\\GURUJI1\\Downloads\\VetyLecturewriteup.pdf';
  const gaushalaPath = 'C:\\Users\\GURUJI1\\Downloads\\gaushala.pdf';

  console.log('1) Processing full small PDF: VetyLecturewriteup.pdf (~11 pages)...');
  const vetyRes = ingestPdfBatchToRegistry({
    pdfPath: vetyPath,
    bookId: 'book-vety-lecture-2019',
    title: 'ASCI Dairy Farmer Compendium — Ayurveda Practices in Dairy Animals',
    author: 'Dr. Santosh Mane & Gajaramala Amit (GADVASU / CCRAS)',
    publisher: 'Guru Angad Dev Veterinary & Animal Sciences University (Ludhiana)',
    originalLanguage: 'mixed',
    speciesCovered: ['indigenous_cow', 'crossbred_cow', 'cattle_general', 'buffalo'],
    topics: ['Ayurvedic Practices', 'Anorexia', 'Bloat', 'Constipation', 'Diarrhoea', 'Milk Yield'],
    sourceType: 'mixed',
    batchSize: 5,
    startPage: 1,
    maxPages: 15,
  });
  printUsageAndSummary('VetyLecturewriteup.pdf (Complete 11 Pages)', vetyRes);

  console.log('\n2) Running STRICTLY LIMITED 15-page sample of gaushala.pdf with Interruption + Resume + Failed Page Retry...');
  // Step A: Batch 1 (pages 1–5) + simulated interrupt right after page 5
  const gStepA = ingestPdfBatchToRegistry({
    pdfPath: gaushalaPath,
    bookId: 'book-gaushala-manual',
    title: 'GAUSHALA — Composite Manual on Gaushala Management',
    author: 'Dr. Sujoy Khanna, Maneka Sanjay Gandhi, Meenakshee Awasthi',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
    topics: ['Gaushala Management', 'Housing Facilities', 'Cattle Health'],
    sourceType: 'mixed',
    batchSize: 5,
    startPage: 1,
    maxPages: 15,
    simulateInterruptAfter: 5,
  });
  console.log(
    `  [Step A Interrupted Check] status=${gStepA.report.jobStatus}, interrupted=${gStepA.report.interrupted}, lastCompleted=${gStepA.report.lastCompletedPdfPage}, peakRss=${gStepA.report.peakRssMb}MB`
  );

  // Step B: Resume from page 6 up to page 15 ONLY (10 more pages -> 15 total!), injecting a simulated failure on page 9
  const gStepB = ingestPdfBatchToRegistry({
    pdfPath: gaushalaPath,
    bookId: 'book-gaushala-manual',
    title: 'GAUSHALA — Composite Manual on Gaushala Management',
    author: 'Dr. Sujoy Khanna, Maneka Sanjay Gandhi, Meenakshee Awasthi',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
    topics: ['Gaushala Management', 'Housing Facilities', 'Cattle Health'],
    sourceType: 'mixed',
    batchSize: 5,
    startPage: 1,
    maxPages: 10, // From page 6 -> page 15 (strict 15-page ceiling!)
    resume: true,
    simulateFailPages: [9],
  });
  console.log(
    `  [Step B Resumed w/ Simulated Failure] status=${gStepB.report.jobStatus}, lastCompleted=${gStepB.report.lastCompletedPdfPage}, failedPages=[${gStepB.report.failedPages.join(',')}], peakRss=${gStepB.report.peakRssMb}MB`
  );

  // Step C: Retry ONLY failed page 9
  const gStepC = ingestPdfBatchToRegistry({
    pdfPath: gaushalaPath,
    bookId: 'book-gaushala-manual',
    title: 'GAUSHALA — Composite Manual on Gaushala Management',
    author: 'Dr. Sujoy Khanna, Maneka Sanjay Gandhi, Meenakshee Awasthi',
    originalLanguage: 'en',
    speciesCovered: ['indigenous_cow', 'crossbred_cow', 'cattle_general'],
    topics: ['Gaushala Management', 'Housing Facilities', 'Cattle Health'],
    sourceType: 'mixed',
    batchSize: 5,
    retryFailed: true,
  });

  printUsageAndSummary('gaushala.pdf (15-Page Limited Sample: Pages 1–15 Only)', gStepC);
}

main();
