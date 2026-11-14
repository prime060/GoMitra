import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { evaluateTriage } from '@/lib/ai/triage-rules';
import { buildSurabhiPrompt } from '@/lib/ai/prompts';
import { findMatchingChunks, SEED_CHUNKS } from '@/lib/data/seed-book';
import { SupportedLanguage, BookChunk } from '@/lib/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, language = 'en', imageUrl } = body as {
      query: string;
      language: SupportedLanguage;
      imageUrl?: string;
    };

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // STEP 1: Emergency Triage Interceptor (Safety First)
    const triage = evaluateTriage(query);
    if (triage.isEmergency) {
      return NextResponse.json({
        content: triage.recommendedAction[language] || triage.recommendedAction.en,
        triageAlert: triage,
        citations: [],
        refusal: false,
        emergency: true
      });
    }

    // STEP 2: Grounded Chunk Retrieval
    let matchedChunks: BookChunk[] = [];

    // Attempt Supabase pgvector search if configured
    if (isSupabaseConfigured && supabase) {
      try {
        // In full vector mode, we would call match_book_chunks RPC
        const { data, error } = await supabase
          .from('book_chunks')
          .select('*')
          .eq('is_verified', true)
          .limit(3);

        if (!error && data && data.length > 0) {
          // If vector RPC available, use it; otherwise fallback to local verified matching
          matchedChunks = findMatchingChunks(query);
        } else {
          matchedChunks = findMatchingChunks(query);
        }
      } catch (err) {
        console.warn("Falling back to local verified seed chunks:", err);
        matchedChunks = findMatchingChunks(query);
      }
    } else {
      matchedChunks = findMatchingChunks(query);
    }

    // STEP 3: Strict Grounding Check & Refusal Protocol
    if (matchedChunks.length === 0) {
      const refusalMessages = {
        en: "Go Sanjeevani does not contain verified treatment for this specific condition. To protect the health of your animal, please consult your nearest local veterinarian or veterinary dispensary immediately.",
        te: "ఈ సమస్యకు సంబంధించి 'గో సంజీవని' గ్రంథంలో ఎలాంటి చికిత్స నమోదు కాలేదు. పశువు ఆరోగ్య రక్షణ దృష్ట్యా దయచేసి వెంటనే మీ సమీప పశువైద్యుడిని సంప్రదించండి.",
        hi: "इस समस्या के संबंध में 'गो संजीवनी' ग्रंथ में कोई उपचार दर्ज नहीं है। पशु के स्वास्थ्य हित में कृपया तुरंत अपने निकटतम पशु चिकित्सक से संपर्क करें।"
      };

      return NextResponse.json({
        content: refusalMessages[language] || refusalMessages.en,
        citations: [],
        refusal: true,
        emergency: false
      });
    }

    // STEP 4: AI Generation Grounded in Go Sanjeevani
    const apiKey = process.env.GEMINI_API_KEY;
    const citations = matchedChunks.map(c => ({
      bookName: "Go Sanjeevani",
      chapter: c.chapter_id,
      page: c.page_number,
      sectionTitle: c.section_title
    }));

    if (apiKey && apiKey !== 'your-gemini-api-key-here') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = buildSurabhiPrompt(query, matchedChunks, language);
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        return NextResponse.json({
          content: responseText,
          citations,
          refusal: false,
          emergency: false
        });
      } catch (geminiError) {
        console.error("Gemini API error, falling back to structured verified book template:", geminiError);
      }
    }

    // Direct Structured Grounded Fallback (when API key is pending or network is offline)
    const primaryChunk = matchedChunks[0];
    const textContent = language === 'te' 
      ? primaryChunk.content_te 
      : language === 'hi' 
      ? primaryChunk.content_hi 
      : primaryChunk.content_en;

    const formattedResponse = `
${textContent}

📋 **${language === 'te' ? 'కావలసిన ఔషధ దినుసులు' : language === 'hi' ? 'आवश्यक सामग्री' : 'Ingredients'}:**
${primaryChunk.ingredients.map(i => `• ${i}`).join('\n')}

🥣 **${language === 'te' ? 'తయారీ విధానం' : language === 'hi' ? 'बनाने की विधि' : 'Preparation Steps'}:**
${primaryChunk.preparation_steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

⚖️ **${language === 'te' ? 'మోతాదు' : language === 'hi' ? 'मात्रा' : 'Dosage'}:**
${primaryChunk.dosage_and_administration}

⚠️ **${language === 'te' ? 'జాగ్రత్తలు' : language === 'hi' ? 'सावधानियां' : 'Precautions'}:**
${primaryChunk.contraindications}

📖 *Source: Go Sanjeevani, Page ${primaryChunk.page_number}*
`;

    return NextResponse.json({
      content: formattedResponse,
      citations,
      refusal: false,
      emergency: false
    });

  } catch (error) {
    console.error("Error in /api/surabhi:", error);
    return NextResponse.json(
      { error: "Internal processing error occurred" },
      { status: 500 }
    );
  }
}
