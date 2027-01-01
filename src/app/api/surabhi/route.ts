import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildSurabhiPrompt } from '@/lib/ai/prompts';
import { evaluateRagRequest, RagTurn } from '@/lib/ai/rag';
import { normalizeInput } from '@/lib/ai/normalizer';
import { buildConversationMemory } from '@/lib/ai/context';
import { classifyIntent } from '@/lib/ai/intent';
import {
  sanitizeAnimalContext,
  isAnimalRecordQuestion,
  buildAnimalRecordSummaryResponse,
} from '@/lib/ai/animal-context';
import { BookChunk, SupportedLanguage } from '@/lib/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      query = '',
      language = 'en',
      history = [],
      photoBase64,
      imageUrl,
      filterChapter = null,
      filterCategory = null,
      filterSystem = null,
      animalContext: rawAnimalContext = null,
    } = body as {
      query?: string;
      language?: SupportedLanguage;
      history?: RagTurn[];
      photoBase64?: string;
      imageUrl?: string;
      filterChapter?: number | null;
      filterCategory?: string | null;
      filterSystem?: string | null;
      animalContext?: unknown;
    };

    const hasPhoto = Boolean(photoBase64 || imageUrl);
    const animalContext = sanitizeAnimalContext(rawAnimalContext);

    if ((!query || query.trim().length === 0) && !hasPhoto) {
      const emptyErrors: Record<SupportedLanguage, string> = {
        en: 'Query or symptom photo description is required',
        te: 'దయచేసి మీ ప్రశ్నను లేదా లక్షణాలను నమోదు చేయండి',
        hi: 'कृपया अपना प्रश्न या लक्षण दर्ज करें',
      };
      return NextResponse.json({ error: emptyErrors[language] || emptyErrors.en }, { status: 400 });
    }

    // If user is asking specifically about the connected animal's stored profile / history,
    // answer strictly from the authorized context — honestly distinguishing historical records
    // from current symptoms and explicitly calling out missing records (never fabricating data).
    if (animalContext && isAnimalRecordQuestion(query, animalContext.name)) {
      return NextResponse.json(
        {
          content: buildAnimalRecordSummaryResponse(animalContext, language),
          citations: [],
          refusal: false,
          emergency: false,
          kind: 'animal_record_summary',
          intent: 'ANIMAL_RECORD_LOOKUP',
          responseLanguage: language,
          animalId: animalContext.id,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const hasLiveGemini = Boolean(apiKey && !apiKey.includes('your-gemini'));

    // Classify intent BEFORE invoking embedding / vector search so greetings & casual chats skip RAG
    const preIntent = classifyIntent(normalizeInput(query.trim()), buildConversationMemory(history));
    const shouldQueryVectorDB =
      preIntent.intent === 'HEALTH_QUESTION' || preIntent.intent === 'BOOK_QUESTION';

    // Optional Supabase pgvector retrieval when configured alongside Gemini embeddings
    let externalVerifiedChunks: BookChunk[] | undefined;
    if (shouldQueryVectorDB && isSupabaseConfigured && supabase && hasLiveGemini && query.trim().length > 0) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey as string);
        const embedModel = genAI.getGenerativeModel({ model: 'text-embedding-004' });
        const embedRes = await embedModel.embedContent(query.trim());
        const { data, error } = await supabase.rpc('match_book_chunks', {
          query_embedding: embedRes.embedding.values,
          match_threshold: 0.55,
          match_count: 3,
          filter_chapter: filterChapter,
          filter_category: filterCategory,
          filter_system: filterSystem,
        });

        if (!error && Array.isArray(data) && data.length > 0) {
          externalVerifiedChunks = data.map((row: any) => ({
            ...row,
            is_verified: true,
            verification_status: row.review_status || 'Published',
            translation_reviewed: true,
          })) as BookChunk[];
        }
      } catch (vectorErr) {
        console.warn('Vector RPC lookup unavailable, using verified Care Reference index:', vectorErr);
      }
    }

    const decision = evaluateRagRequest({
      query: query.trim(),
      language,
      history,
      hasPhoto,
      externalVerifiedChunks,
    });

    // Subtle factual context badge line ONLY for non-emergency grounded health replies when an animal is linked
    const animalNote =
      animalContext && decision.kind === 'grounded_answer'
        ? `\n\n*Context on file for **${animalContext.name}** (${animalContext.breed}${
            typeof animalContext.age_years === 'number' ? `, ${animalContext.age_years} yrs` : ''
          }): ${
            animalContext.vaccination_status
              ? `Vaccination note — ${animalContext.vaccination_status}. `
              : 'Vaccination status not recorded. '
          }${
            animalContext.recentHealthRecords.length > 0
              ? `Last saved historical incident: ${animalContext.recentHealthRecords[0].incident_date} (${animalContext.recentHealthRecords[0].symptoms.join(', ')}).`
              : 'No past health incidents recorded yet.'
          } Historical records do not confirm today's symptoms.*`
        : '';

    // Emergency, follow-up questions, unverified/missing OCR blocks, photo screening, and strict refusals
    // are returned deterministically without generative drift.
    if (decision.kind !== 'grounded_answer') {
      return NextResponse.json(
        {
          content: decision.content,
          triageAlert: decision.triageAlert,
          citations: decision.citations,
          refusal: decision.refusal,
          emergency: decision.emergency,
          followUp: decision.kind === 'follow_up_question' || decision.kind === 'photo_non_diagnostic',
          kind: decision.kind,
          intent: decision.intent,
          responseLanguage: decision.responseLanguage,
          diagnostics: decision.diagnostics,
          animalId: animalContext?.id,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Only invoke Gemini for conversational phrasing when verified chunks exist AND not a deterministic detailed/contextual follow-up or v0.3 structured card
    const allowGeminiPhrasing =
      hasLiveGemini &&
      decision.matchedChunks.length > 0 &&
      decision.mode !== 'detailed' &&
      !decision.matchedChunks.some(c => c.id.startsWith('v03-')) &&
      (decision.intent === 'HEALTH_QUESTION' || decision.intent === 'BOOK_QUESTION');

    if (allowGeminiPhrasing) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey as string);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = buildSurabhiPrompt(
          query.trim(),
          decision.matchedChunks,
          decision.responseLanguage,
          history
        );
        const result = await model.generateContent(prompt);
        const responseText = result.response.text()?.trim();
        const usageMeta = result.response.usageMetadata;
        if (responseText) {
          const photoPrefix = hasPhoto
            ? language === 'te'
              ? '📷 *గమనిక: ఫోటో ద్వారా లోపలి వ్యాధులను ఖచ్చితంగా నిర్ధారించలేము — మీ వివరణ ఆధారంగా సంరక్షణ మార్గదర్శిని సమాచారం క్రింద ఉంది.*\n\n'
              : language === 'hi'
              ? '📷 *नोट: फोटो से आंतरिक रोग की अंतिम पुष्टि नहीं होती — आपके विवरण के आधार पर देखभाल संदर्भ का मार्गदर्शन नीचे दिया गया है।*\n\n'
              : '📷 *Note: Photographs cannot serve as a definitive diagnosis — below is Care Reference guidance based on your symptom description.*\n\n'
            : '';

          return NextResponse.json({
            content: `${photoPrefix}${responseText}${animalNote}`,
            citations: decision.citations,
            refusal: false,
            emergency: false,
            kind: decision.kind,
            intent: decision.intent,
            responseLanguage: decision.responseLanguage,
            animalId: animalContext?.id,
            diagnostics: decision.diagnostics
              ? { ...decision.diagnostics, executionMode: 'gemini_enabled' as const }
              : undefined,
            usageMetadata: usageMeta
              ? {
                  promptTokenCount: usageMeta.promptTokenCount || 0,
                  candidatesTokenCount: usageMeta.candidatesTokenCount || 0,
                  totalTokenCount: usageMeta.totalTokenCount || 0,
                }
              : undefined,
          });
        }
      } catch (geminiError) {
        console.error('Gemini synthesis failed, returning deterministic verified template:', geminiError);
      }
    }

    const photoPrefix = hasPhoto
      ? language === 'te'
        ? '📷 *గమనిక: ఫోటో ద్వారా లోపలి వ్యాధులను ఖచ్చితంగా నిర్ధారించలేము — మీ వివరణ ఆధారంగా సంరక్షణ మార్గదర్శిని సమాచారం క్రింద ఉంది.*\n\n'
        : language === 'hi'
        ? '📷 *नोट: फोटो से आंतरिक रोग की अंतिम पुष्टि नहीं होती — आपके विवरण के आधार पर देखभाल संदर्भ का मार्गदर्शन नीचे दिया गया है।*\n\n'
        : '📷 *Note: Photographs cannot serve as a definitive diagnosis — below is Care Reference guidance based on your symptom description.*\n\n'
      : '';

    return NextResponse.json(
      {
        content: `${photoPrefix}${decision.content}${animalNote}`,
        citations: decision.citations,
        refusal: false,
        emergency: false,
        kind: decision.kind,
        intent: decision.intent,
        responseLanguage: decision.responseLanguage,
        animalId: animalContext?.id,
        diagnostics: decision.diagnostics,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Error in /api/surabhi:', error);
    return NextResponse.json(
      { error: 'Internal processing error occurred' },
      { status: 500 }
    );
  }
}
