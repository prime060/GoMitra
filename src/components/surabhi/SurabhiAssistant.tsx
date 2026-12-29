'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Camera,
  Mic,
  MicOff,
  Send,
  History,
  Plus,
  BookOpen,
  Crosshair,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';
import { SAMPLE_CONVERSATION_HISTORY } from '@/lib/data/sample-conversations';
import { SurabhiAvatar, SurabhiExpression } from './SurabhiAvatar';
import { SurabhiHero } from './SurabhiHero';
import { TimeOfDay, detectLocalTimeOfDay } from './EnvironmentalScene';
import { QuickCareCards } from './QuickCareCards';
import { AnimalSelector, ActiveAnimalProfile } from './AnimalSelector';
import { CattleBodyMap } from './CattleBodyMap';
import { GoVigyanaExplorer } from './GoVigyanaExplorer';
import { ConsultationHistory, SavedChatSession } from './ConsultationHistory';
import { EmergencyCarePanel } from './EmergencyCarePanel';
import { LanguageSelector } from './LanguageSelector';
import { SurabhiVoiceControls } from './SurabhiVoiceControls';

const STORAGE_KEY = 'gomitra_surabhi_chats_v1';
const REDUCED_MOTION_KEY = 'gomitra_surabhi_reduced_motion';

const CONTEXTUAL_SUGGESTIONS: string[] = [
  'How to check if cow is pregnant?',
  'What should I do after cow gives birth?',
  'My bull is not standing',
  'Coughing continuously, no drenching',
];

function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#173B29]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessageBody({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-2.5 leading-relaxed font-normal text-sm break-words [overflow-wrap:anywhere]">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').filter(l => l.trim().length > 0);
        if (lines.length === 1) {
          const single = lines[0].trim();
          if (/^[•\-]\s+/.test(single)) {
            return (
              <div key={bIdx} className="flex items-start gap-2 pl-2 text-[13px] leading-snug">
                <span className="text-[#B96839] font-bold flex-shrink-0">•</span>
                <span>{renderInlineTokens(single.replace(/^[•\-]\s+/, ''))}</span>
              </div>
            );
          }
          return (
            <p key={bIdx} className="whitespace-pre-line">
              {renderInlineTokens(single)}
            </p>
          );
        }

        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmedLine = line.trim();
              if (/^[•\-]\s+/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-2.5 text-[13px] leading-snug">
                    <span className="text-[#B96839] font-bold flex-shrink-0">•</span>
                    <span>{renderInlineTokens(trimmedLine.replace(/^[•\-]\s+/, ''))}</span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="text-[13px] leading-snug pt-0.5">
                    {renderInlineTokens(trimmedLine)}
                  </div>
                );
              }
              return (
                <div key={lIdx} className="text-[13px] leading-relaxed">
                  {renderInlineTokens(trimmedLine)}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function SurabhiAssistant() {
  const { language, setLanguage, t, activeAudioId, playSpeech, stopSpeech } = useApp();
  const searchParams = useSearchParams();
  const cowParam = searchParams.get('cow') || '';

  const [sessionId, setSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedSessions, setSavedSessions] = useState<SavedChatSession[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showBodyMap, setShowBodyMap] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<ActiveAnimalProfile | null>(
    cowParam ? { kind: 'cow', name: cowParam, sex: 'female' } : null
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ackPulse, setAckPulse] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestSeqRef = useRef(0);
  const isFirstConversation = messages.length === 0;

  // Detect local time of day + reduced motion preference on client mount
  useEffect(() => {
    setTimeOfDay(detectLocalTimeOfDay());
    try {
      const savedRm = localStorage.getItem(REDUCED_MOTION_KEY);
      if (savedRm === 'true') setReducedMotion(true);
      else if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setReducedMotion(true);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  // Load saved conversations from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedChatSession[];
        if (Array.isArray(parsed)) setSavedSessions(parsed);
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  // Persist active conversation when it contains real user messages
  useEffect(() => {
    const userMsgs = messages.filter(m => m.role === 'user');
    if (userMsgs.length === 0) return;

    const firstPrompt = userMsgs[0].content.slice(0, 52);
    const updatedSession: SavedChatSession = {
      id: sessionId,
      title: firstPrompt,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      animalKind: selectedAnimal?.kind,
      messages,
    };

    setSavedSessions(prev => {
      const existing = prev.find(s => s.id === sessionId);
      const next = [
        { ...updatedSession, title: existing?.title || updatedSession.title },
        ...prev.filter(s => s.id !== sessionId),
      ].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, [messages, sessionId, selectedAnimal?.kind]);

  // Smooth scroll when new messages arrive
  useEffect(() => {
    if (messages.length > 0 || loading) {
      messagesEndRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [messages, loading, reducedMotion]);

  const toggleReducedMotion = () => {
    setReducedMotion(prev => {
      const next = !prev;
      try {
        localStorage.setItem(REDUCED_MOTION_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const cycleTimeOfDay = () => {
    const order: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'night'];
    setTimeOfDay(prev => order[(order.indexOf(prev) + 1) % order.length]);
  };

  const hasActiveEmergency = messages.some(m => m.triageAlert?.isEmergency);
  const currentExpression: SurabhiExpression = isListening
    ? 'listening'
    : loading
    ? 'thinking'
    : activeAudioId
    ? 'speaking'
    : hasActiveEmergency
    ? 'concerned'
    : ackPulse
    ? 'acknowledged'
    : isFirstConversation
    ? 'welcome'
    : 'idle';

  const handleNewChat = useCallback(() => {
    stopSpeech();
    setSessionId(`chat-${Date.now()}`);
    setMessages([]);
    setInputQuery('');
    setSelectedImage(null);
    setShowBodyMap(false);
  }, [stopSpeech]);

  const handleLoadSavedSession = (session: SavedChatSession) => {
    stopSpeech();
    setSessionId(session.id);
    setMessages(session.messages);
  };

  const handleDeleteSavedSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedSessions(prev => {
      const next = prev.filter(s => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (id === sessionId) handleNewChat();
  };

  const handleRenameSavedSession = (id: string, nextTitle: string) => {
    setSavedSessions(prev => {
      const next = prev.map(s => (s.id === id ? { ...s, title: nextTitle } : s));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Web Speech STT setup
  const toggleSpeechRecognition = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    if (typeof window === 'undefined' || !('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert(t.surabhi.voiceUnsupported);
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputQuery(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  // Build gentle animal-context prefix only on first message or if user selected a specific animal profile
  const buildQueryWithAnimalContext = (rawQuery: string): string => {
    if (!selectedAnimal) return rawQuery;
    const lower = rawQuery.toLowerCase();
    const mentionsAnimal = /\b(cow|bull|bullock|ox|calf|heifer|aavu|eddu|gaay|saand|bail|maadu|kaalai)\b/i.test(lower);
    if (mentionsAnimal || messages.length > 0) return rawQuery;
    const bits = [
      selectedAnimal.age,
      selectedAnimal.breed,
      selectedAnimal.kind === 'calf' && selectedAnimal.sex === 'male' ? 'bull calf' : selectedAnimal.kind,
    ].filter(Boolean);
    return `Regarding my ${bits.join(' ')}: ${rawQuery}`;
  };

  const sendToSurabhi = async (
    queryText: string,
    attachedPhoto: string | null,
    appendUserBubble: boolean
  ) => {
    const cleanQuery = queryText.trim();
    if (!cleanQuery && !attachedPhoto) return;

    stopSpeech();
    const mySeq = ++requestSeqRef.current;

    const currentHistory = messages
      .filter(m => !m.isError && (m.role === 'user' || m.role === 'assistant'))
      .slice(-8)
      .map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
        citations: m.citations,
      }));

    if (appendUserBubble) {
      const userMessage: ChatMessage = {
        id: `usr-${Date.now()}`,
        role: 'user',
        content: cleanQuery || t.surabhi.photoObservationEnquiry,
        photoUrl: attachedPhoto || undefined,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, userMessage]);
    }

    setInputQuery('');
    setSelectedImage(null);
    setLoading(true);

    const apiQuery = appendUserBubble ? buildQueryWithAnimalContext(cleanQuery) : cleanQuery;

    try {
      const res = await fetch('/api/surabhi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: apiQuery,
          language,
          history: currentHistory,
          photoBase64: attachedPhoto || undefined,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      if (mySeq !== requestSeqRef.current) return;

      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now() + 1}`,
        role: 'assistant',
        content: data.content || data.reply || t.surabhi.refusalText,
        citations: data.citations || [],
        triageAlert: data.triageAlert,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev.filter(m => !m.isError), assistantMessage]);

      if (data.triageAlert?.isEmergency) {
        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      } else {
        setAckPulse(true);
        setTimeout(() => setAckPulse(false), 1800);
      }
    } catch {
      if (mySeq !== requestSeqRef.current) return;
      const errorMsg: ChatMessage = {
        id: `err-${Date.now() + 1}`,
        role: 'assistant',
        content: t.surabhi.networkError,
        isError: true,
        failedQuery: cleanQuery,
        failedImage: attachedPhoto || undefined,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev.filter(m => !m.isError), errorMsg]);
    } finally {
      if (mySeq === requestSeqRef.current) setLoading(false);
    }
  };

  const handleSendQuery = (queryText?: string) => {
    const q = queryText !== undefined ? queryText : inputQuery;
    const img = queryText !== undefined ? null : selectedImage;
    sendToSurabhi(q, img, true);
  };

  const handleSelectSampleSession = (session: ConversationHistorySession) => {
    const title =
      language === 'te'
        ? session.title_te
        : language === 'hi'
        ? session.title_hi || session.title_en
        : session.title_en;
    handleSendQuery(title);
  };

  const activeAnimalLabel = selectedAnimal
    ? `${selectedAnimal.age ? selectedAnimal.age + ' ' : ''}${selectedAnimal.breed ? selectedAnimal.breed + ' ' : ''}${
        selectedAnimal.kind === 'calf' && selectedAnimal.sex === 'male' ? 'bull calf' : selectedAnimal.kind
      }`
    : 'cow';

  // Localized sanctuary copy (preserving EN / HI / TE smoothly)
  const copy =
    language === 'te'
      ? {
          subtitle: 'గోసేవలో మీ సహచరిణి',
          greeting: 'నమస్తే, గో సేవక్!',
          subheading: 'ఈ రోజు మీ గోమాతకు నేను ఎలా సహాయపడగలను?',
          supporting: 'భారతీయ జ్ఞానంలో మూలం. ప్రేమతో మార్గదర్శనం.',
          talk: 'సురభితో మాట్లాడండి',
          listening: 'వింటున్నాను...',
          opening: 'మీ ఆవు, ఎద్దు లేదా దూడ గురించి చెప్పండి. మనం ఒక్కొక్క అడుగు ముందుకు వెళ్దాం.',
          placeholder: 'మీ పశువుల గురించి ఏదైనా అడగండి...',
          pastChats: 'పాత చాట్లు',
          newChat: 'కొత్త చాట్',
        }
      : language === 'hi'
      ? {
          subtitle: 'गौ सेवा में आपकी साथी',
          greeting: 'नमस्ते, गौ सेवक!',
          subheading: 'आज मैं आपकी गाय, बैल या बछड़े की क्या मदद कर सकती हूँ?',
          supporting: 'भारतीय ज्ञान में निहित। देखभाल द्वारा निर्देशित।',
          talk: 'सुरभि से बात करें',
          listening: 'सुन रही हूँ...',
          opening: 'अपनी गाय, बैल या बछड़े के बारे में बताएं। हम एक-एक कदम आगे बढ़ेंगे।',
          placeholder: 'अपने पशुओं के बारे में कुछ भी पूछें...',
          pastChats: 'पिछली बातचीत',
          newChat: 'नई चैट',
        }
      : {
          subtitle: 'Your companion in Go Sevā',
          greeting: 'Namaste, Gau Sevak!',
          subheading: 'How can I help your cattle today?',
          supporting: 'Rooted in Indian knowledge. Guided by care.',
          talk: 'Talk to Surabhi',
          listening: 'Listening...',
          opening: "Tell me about your cow, bull or calf. We'll take it one step at a time.",
          placeholder: 'Ask me anything about your cattle...',
          pastChats: 'Past chats',
          newChat: 'New chat',
        };

  return (
    <div className="min-h-[calc(100dvh-4rem)] w-full bg-[#FFF8E8] px-3 sm:px-5 lg:px-6 pt-3 pb-24 md:pb-6">
      <div className="max-w-[1280px] mx-auto space-y-4">
        {/* Top Sanctuary Utility Strip matching reference */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-3 min-w-0">
            <SurabhiAvatar expression={currentExpression} size="sm" reducedMotion={reducedMotion} />
            <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
              <span className="font-serif text-xl sm:text-2xl text-[#173B29] leading-none">
                Surabhi
              </span>
              <span className="hidden sm:inline h-4 w-px bg-[#D7C6A5]" aria-hidden="true" />
              <span className="text-xs sm:text-sm text-[#4F6152] truncate">
                {copy.subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={toggleReducedMotion}
              title={reducedMotion ? 'Enable gentle animations' : 'Reduce motion'}
              aria-label={reducedMotion ? 'Enable gentle animations' : 'Reduce motion'}
              className="p-2 rounded-full bg-[#FFFDF7] hover:bg-[#F5EBD4] border border-[#E2D4B7] text-[#244735] transition"
            >
              {reducedMotion ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>

            <LanguageSelector language={language} onChangeLanguage={setLanguage} />

            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFFDF7] hover:bg-[#F5EBD4] border border-[#E2D4B7] text-[#173B29] text-xs font-bold shadow-xs transition"
            >
              <History className="w-3.5 h-3.5 text-[#244735]" />
              <span>{copy.pastChats}</span>
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFBD38] hover:bg-[#F2AE25] text-[#173B29] text-xs font-bold shadow-sm transition active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{copy.newChat}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Gośālā Hero Section (smoothly compacts once conversation begins) */}
        <SurabhiHero
          timeOfDay={timeOfDay}
          onCycleTimeOfDay={cycleTimeOfDay}
          expression={currentExpression}
          isListening={isListening}
          onTalkToSurabhi={toggleSpeechRecognition}
          compact={!isFirstConversation}
          isEmergency={hasActiveEmergency}
          reducedMotion={reducedMotion}
          greetingHeading={copy.greeting}
          subheading={copy.subheading}
          supportingLine={copy.supporting}
          talkLabel={copy.talk}
          listeningLabel={copy.listening}
        />

        {/* Main 2-Column Sanctuary Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT MAIN COLUMN: Conversation + Quick Care Cards + Pinned Composer */}
          <div className="lg:col-span-8 flex flex-col gap-3.5 min-w-0">
            {/* Surabhi Opening Speech & Illustrated Quick-Care Cards (shown when conversation hasn't started) */}
            {isFirstConversation ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <SurabhiAvatar expression={currentExpression} size="md" reducedMotion={reducedMotion} />
                  <div className="relative flex-1 rounded-3xl rounded-tl-md bg-[#FFFDF7] border border-[#E6D6B8] px-4 sm:px-5 py-3 shadow-[0_6px_18px_-10px_rgba(23,59,41,0.16)]">
                    <p className="text-sm sm:text-[15px] text-[#173B29] leading-relaxed">
                      {copy.opening}
                    </p>
                  </div>
                </div>

                <QuickCareCards
                  onSelectCard={prompt => handleSendQuery(prompt)}
                  animalContextLabel={activeAnimalLabel}
                />

                {/* Subtle quick starter pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {CONTEXTUAL_SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSendQuery(s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#DCE8CF]/55 hover:bg-[#DCE8CF] border border-[#C6D9B2] text-[#173B29] text-xs font-bold transition"
                    >
                      <Sparkles className="w-3 h-3 text-[#244735]" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Active Conversation Feed */
              <div className="rounded-[24px] bg-[#FFFDF7] border border-[#E6D6B8] p-4 sm:p-5 space-y-4 max-h-[58dvh] overflow-y-auto shadow-[0_8px_26px_-14px_rgba(23,59,41,0.18)]">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <SurabhiAvatar
                        expression={
                          activeAudioId === msg.id
                            ? 'speaking'
                            : msg.triageAlert?.isEmergency
                            ? 'concerned'
                            : 'idle'
                        }
                        size="sm"
                        reducedMotion={reducedMotion}
                      />
                    )}

                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-[22px] p-3.5 sm:p-4 text-sm shadow-xs ${
                        msg.role === 'user'
                          ? 'bg-[#244735] text-[#FFF8E8] rounded-tr-sm'
                          : msg.triageAlert?.isEmergency
                          ? 'bg-[#FFF5F0] border-2 border-[#B96839] text-[#4E2312] rounded-tl-sm'
                          : msg.isError
                          ? 'bg-[#FFF3E6] border border-[#B96839] text-[#5C2B12] rounded-tl-sm'
                          : 'bg-[#FFF8E8] border border-[#E7D8B8] text-[#173B29] rounded-tl-sm'
                      }`}
                    >
                      {msg.photoUrl && (
                        <div className="mb-2.5 rounded-2xl overflow-hidden border border-[#E2D4B7]">
                          <img src={msg.photoUrl} alt="Attached cattle symptom photo" className="max-h-52 w-full object-cover" />
                          <div className="bg-[#FFF3DA] text-[#244735] text-[10px] p-2 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#B96839] flex-shrink-0" />
                            <span>{t.surabhi.photoDisclaimer}</span>
                          </div>
                        </div>
                      )}

                      {msg.triageAlert?.isEmergency && (
                        <div className="mb-3">
                          <EmergencyCarePanel
                            title={msg.triageAlert.emergencyTitle[language] || msg.triageAlert.emergencyTitle.en}
                            hotline={msg.triageAlert.hotline === '112' ? '112' : '1962'}
                            animalLabel={selectedAnimal?.name || selectedAnimal?.kind}
                          />
                        </div>
                      )}

                      <FormattedMessageBody text={msg.content} />

                      {msg.isError && (
                        <button
                          type="button"
                          onClick={() => {
                            setMessages(prev => prev.filter(m => m.id !== msg.id));
                            sendToSurabhi(msg.failedQuery || '', msg.failedImage || null, false);
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#B96839] text-white text-xs font-bold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.surabhi.retry}</span>
                        </button>
                      )}

                      {/* Expandable / deduplicated verified source citations */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#E6D6B8] flex flex-wrap gap-1.5 items-center">
                          <span className="text-[11px] font-bold text-[#4F6152] inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-[#B96839]" />
                            Sources:
                          </span>
                          {Array.from(
                            new Map(
                              msg.citations.map((c: any) => [
                                `${c.bookName}|${c.sectionCode || ''}|${c.url || ''}`,
                                c,
                              ])
                            ).values()
                          ).map((c: any, idx: number) => {
                            const pagePart =
                              typeof c.page === 'number' && c.page > 0 && !c.url?.startsWith('http')
                                ? ` · p. ${c.page}`
                                : typeof c.page === 'number' && c.page > 0 && c.url && new RegExp(`#page=${c.page}\\b`, 'i').test(c.url)
                                ? ` · p. ${c.page}`
                                : '';
                            const labelText = `${c.bookName}${c.sectionCode ? ` · ${c.sectionCode}` : ''}${pagePart}`;
                            if (c.url && /^https?:\/\//i.test(c.url)) {
                              return (
                                <a
                                  key={idx}
                                  href={c.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCE8CF] hover:bg-[#CBE0B6] text-[#173B29] text-[11px] font-bold border border-[#BBD4A2]"
                                >
                                  {labelText} ↗
                                </a>
                              );
                            }
                            return (
                              <Link
                                key={idx}
                                href="/library"
                                title="Open in Care Guide"
                                className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCE8CF] hover:bg-[#CBE0B6] text-[#173B29] text-[11px] font-bold border border-[#BBD4A2]"
                              >
                                {labelText} →
                              </Link>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2 pt-1 text-[11px]">
                        <span className={msg.role === 'user' ? 'text-[#DCE8CF]' : 'text-[#647366]'}>
                          {msg.timestamp}
                        </span>
                        {msg.role === 'assistant' && !msg.isError && (
                          <SurabhiVoiceControls
                            messageId={msg.id}
                            content={msg.content}
                            isActive={activeAudioId === msg.id}
                            onPlayToggle={playSpeech}
                            listenLabel={t.actions.audioListen}
                            stopLabel={t.actions.stopAudio}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-2.5">
                    <SurabhiAvatar expression="thinking" size="sm" reducedMotion={reducedMotion} />
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFF8E8] border border-[#E6D6B8] text-xs font-bold text-[#244735]">
                      <span className="w-2 h-2 rounded-full bg-[#B96839] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#FFBD38] animate-bounce" style={{ animationDelay: '120ms' }} />
                      <span className="w-2 h-2 rounded-full bg-[#244735] animate-bounce" style={{ animationDelay: '240ms' }} />
                      <span>Surabhi is checking verified references...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Attached Image Preview */}
            {selectedImage && (
              <div className="px-4 py-2 rounded-2xl bg-[#FFF3DA] border border-[#E6D6B8] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src={selectedImage} alt="Attached preview" className="w-10 h-10 object-cover rounded-xl border border-[#DFCFAF]" />
                  <span className="text-xs font-bold text-[#173B29]">{t.surabhi.photoAttached}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedImage(null)}
                  className="text-xs font-bold text-[#B43D2C] hover:underline"
                >
                  {t.surabhi.removePhoto}
                </button>
              </div>
            )}

            {/* Sleek Sanctuary Message Composer matching reference */}
            <div className="rounded-full bg-[#FFFDF7] border border-[#DFCFAF] shadow-[0_6px_22px_-10px_rgba(23,59,41,0.2)] p-1.5 sm:p-2 flex items-center gap-1.5 sm:gap-2">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title={t.actions.uploadPhoto}
                aria-label={t.actions.uploadPhoto}
                className="w-10 h-10 rounded-full bg-[#FFF3DA] hover:bg-[#FFBD38]/40 text-[#B96839] flex items-center justify-center flex-shrink-0 transition"
              >
                <Camera className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={toggleSpeechRecognition}
                title={isListening ? copy.listening : t.actions.voiceInput}
                aria-label={t.actions.voiceInput}
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition ${
                  isListening
                    ? 'bg-[#C0392B] text-white ring-4 ring-red-200 animate-pulse'
                    : 'bg-[#DCE8CF] hover:bg-[#C6DDB1] text-[#173B29]'
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <span className="h-6 w-px bg-[#E5D8BD] flex-shrink-0" aria-hidden="true" />

              <input
                type="text"
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendQuery();
                  }
                }}
                placeholder={isListening ? copy.listening : copy.placeholder}
                className="flex-1 min-w-0 bg-transparent px-2 text-sm text-[#173B29] placeholder-[#6B7A6C] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => handleSendQuery()}
                disabled={loading || (!inputQuery.trim() && !selectedImage)}
                title={t.surabhi.sendTooltip}
                aria-label={t.surabhi.sendTooltip}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#244735] hover:bg-[#173B29] disabled:opacity-45 text-[#FFF8E8] flex items-center justify-center flex-shrink-0 shadow-sm transition active:scale-95"
              >
                <Send className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* RIGHT COMPANION COLUMN: Animal Selector + Body Map + Explore Go Vigyāna */}
          <div className="lg:col-span-4 space-y-3.5 min-w-0">
            <AnimalSelector
              selectedAnimal={selectedAnimal}
              onSelectAnimal={setSelectedAnimal}
            />

            {/* Interactive Cattle Body Map toggle / panel */}
            {showBodyMap ? (
              <CattleBodyMap
                animalKind={selectedAnimal?.kind || 'cow'}
                animalSex={selectedAnimal?.sex}
                onSelectBodyPart={(_, prompt) => {
                  setShowBodyMap(false);
                  handleSendQuery(prompt);
                }}
                onClose={() => setShowBodyMap(false)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowBodyMap(true)}
                className="w-full rounded-[20px] bg-[#DCE8CF]/65 hover:bg-[#DCE8CF] border border-[#BBD4A2] px-4 py-3 flex items-center justify-between gap-2 text-left transition shadow-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#244735] text-[#FFBD38] flex items-center justify-center flex-shrink-0">
                    <Crosshair className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-subheading text-sm text-[#173B29] leading-tight">
                      Show Surabhi where it hurts
                    </div>
                    <div className="text-[11px] text-[#4F6152] truncate">
                      Interactive {selectedAnimal?.kind || 'cow'} body map
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#244735] flex-shrink-0">Open →</span>
              </button>
            )}

            <GoVigyanaExplorer onExploreTopic={q => handleSendQuery(q)} />
          </div>
        </div>
      </div>

      {/* Collapsible Consultation History Drawer */}
      <ConsultationHistory
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        activeSessionId={sessionId}
        sessions={savedSessions}
        sampleSessions={SAMPLE_CONVERSATION_HISTORY}
        onNewChat={handleNewChat}
        onSelectSession={handleLoadSavedSession}
        onDeleteSession={handleDeleteSavedSession}
        onRenameSession={handleRenameSavedSession}
        onSelectSample={handleSelectSampleSession}
        language={language}
      />
    </div>
  );
}
