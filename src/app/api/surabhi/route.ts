import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { evaluateTriage } from '@/lib/ai/triage-rules';
import { buildSurabhiPrompt } from '@/lib/ai/prompts';
import { findMatchingChunks, getLocalizedBookChunk } from '@/lib/data/seed-book';
import { SupportedLanguage, BookChunk } from '@/lib/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { getTranslation } from '@/lib/i18n';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, language = 'en' } = body as {
      query: string;
      language: SupportedLanguage;
      imageUrl?: string;
    };

    const t = getTranslation(language);

    if (!query || query.trim().length === 0) {
      const emptyErrors: Record<SupportedLanguage, string> = {
        en: "Query is required",
        te: "దయచేసి మీ ప్రశ్నను నమోదు చేయండి",
        hi: "कृपया अपना प्रश्न दर्ज करें"
      };
      return NextResponse.json({ error: emptyErrors[language] || emptyErrors.en }, { status: 400 });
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

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('book_chunks')
          .select('*')
          .eq('is_verified', true)
          .limit(3);

        if (!error && data && data.length > 0) {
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
      return NextResponse.json({
        content: t.surabhi.refusalText,
        citations: [],
        refusal: true,
        emergency: false
      });
    }

    // STEP 4: AI Generation Grounded in Traditional Care Base
    const apiKey = process.env.GEMINI_API_KEY;
    const citations = matchedChunks.map(c => {
      const localizedChunk = getLocalizedBookChunk(c, language);
      return {
        bookName: t.bookTitle,
        chapter: c.chapter_id,
        page: c.page_number,
        sectionTitle: localizedChunk.sectionTitle
      };
    });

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
    const localizedPrimary = getLocalizedBookChunk(primaryChunk, language);

    const labels = {
      ingredients: t.library.ingredients,
      steps: t.library.steps,
      dosage: t.library.dosage,
      precautions: t.library.contraindications,
      sourceLine:
        language === 'te'
          ? `మూలం: ${t.bookTitle}, ${t.library.page} ${primaryChunk.page_number}`
          : language === 'hi'
          ? `स्रोत: ${t.bookTitle}, ${t.library.page} ${primaryChunk.page_number}`
          : `Source: ${t.bookTitle}, ${t.library.page} ${primaryChunk.page_number}`
    };

    const formattedResponse = `
${localizedPrimary.content}

📋 **${labels.ingredients}:**
${localizedPrimary.ingredients.map(i => `• ${i}`).join('\n')}

🥣 **${labels.steps}:**
${localizedPrimary.preparationSteps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

⚖️ **${labels.dosage}:**
${localizedPrimary.dosage}

⚠️ **${labels.precautions}:**
${localizedPrimary.contraindications}

📖 *${labels.sourceLine}*
`.trim();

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
