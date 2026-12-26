'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';
import { SAMPLE_CONVERSATION_HISTORY } from '@/lib/data/sample-conversations';
import { GUIDED_QUESTION_STEPS } from '@/lib/data/guided-questions';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Camera,
  AlertTriangle,
  PhoneCall,
  BookOpen,
  Sparkles,
  History,
  HelpCircle,
  X,
  ChevronRight,
  ShieldCheck,
  Plus,
  RotateCcw,
  Trash2,
  HeartPulse,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface SavedChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const STORAGE_KEY = 'gomitra_surabhi_chats_v1';

// Safe inline markdown renderer so raw **bold** or *italic* asterisks never clutter farmer UI
function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold">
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
    <div className="space-y-2.5 leading-relaxed font-normal text-sm">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').filter(l => l.trim().length > 0);
        if (lines.length === 1) {
          const single = lines[0].trim();
          if (/^[•\-]\s+/.test(single)) {
            return (
              <div key={bIdx} className="flex items-start gap-1.5 pl-3 text-[13px] leading-snug">
                <span className="text-[#B85A2B] font-bold flex-shrink-0">•</span>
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
              if (/^[📋⚠️🩺]\s*/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="text-[13px] sm:text-sm font-black text-[#382820] pt-0.5">
                    {renderInlineTokens(trimmedLine)}
                  </div>
                );
              }
              if (/^[🌾🌿🥣💊🏥]\s*/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="text-xs font-extrabold text-[#614337] pt-1.5 border-t border-[#E9D4AE]/60 first:border-t-0 first:pt-0">
                    {renderInlineTokens(trimmedLine)}
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="text-[13px] font-bold text-[#382820] pt-1">
                    {renderInlineTokens(trimmedLine)}
                  </div>
                );
              }
              if (/^[•\-]\s+/.test(trimmedLine)) {
                return (
                  <div key={lIdx} className="flex items-start gap-1.5 pl-3.5 text-[12px] sm:text-[13px] leading-snug text-[#4E352B]">
                    <span className="text-[#B85A2B] font-bold flex-shrink-0">•</span>
                    <span>{renderInlineTokens(trimmedLine.replace(/^[•\-]\s+/, ''))}</span>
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
  const { language, t, activeAudioId, playSpeech, stopSpeech } = useApp();
  const searchParams = useSearchParams();
  const guidedParam = searchParams.get('mode') === 'guided';
  const cowParam = searchParams.get('cow') || '';

  const [sessionId, setSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedSessions, setSavedSessions] = useState<SavedChatSession[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState(true);
  const [showGuidedModal, setShowGuidedModal] = useState(guidedParam);
  const [activeCowName, setActiveCowName] = useState(cowParam);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSendingRef = useRef(false);
  const userScrolledUpRef = useRef(false);

  const makeWelcomeMessage = useCallback(
    (): ChatMessage => ({
      id: 'welcome',
      role: 'assistant',
      content: `${t.surabhi.welcomeTitle} ${t.surabhi.welcomeSubtitle}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }),
    [t]
  );

  // Load saved conversations from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedChatSession[];
        if (Array.isArray(parsed)) {
          setSavedSessions(parsed);
        }
      }
    } catch {
      // Ignore corrupt local cache safely
    }
  }, []);

  // Update cow badge when navigated from My Cows
  useEffect(() => {
    if (cowParam) setActiveCowName(cowParam);
  }, [cowParam]);

  // Keep welcome message synced with active language when chat has not started
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 0) {
        return [makeWelcomeMessage()];
      }
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [makeWelcomeMessage()];
      }
      return prev;
    });
  }, [makeWelcomeMessage]);

  // Persist active conversation when it contains real user messages
  useEffect(() => {
    const userMsgs = messages.filter(m => m.role === 'user');
    if (userMsgs.length === 0) return;

    const firstPrompt = userMsgs[0].content.slice(0, 48);
    const updatedSession: SavedChatSession = {
      id: sessionId,
      title: firstPrompt,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages,
    };

    setSavedSessions(prev => {
      const next = [updatedSession, ...prev.filter(s => s.id !== sessionId)].slice(0, 12);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota exceeded
      }
      return next;
    });
  }, [messages, sessionId]);

  // Smart auto-scroll that respects user scrolling up to read earlier messages
  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 120;
  };

  useEffect(() => {
    if (!userScrolledUpRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleNewChat = () => {
    stopSpeech();
    setSessionId(`chat-${Date.now()}`);
    setMessages([makeWelcomeMessage()]);
    setInputQuery('');
    setSelectedImage(null);
    setShowHistoryDrawer(false);
    userScrolledUpRef.current = false;
  };

  const handleLoadSavedSession = (session: SavedChatSession) => {
    stopSpeech();
    setSessionId(session.id);
    setMessages(session.messages);
    setShowHistoryDrawer(false);
    userScrolledUpRef.current = false;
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
    if (id === sessionId) {
      handleNewChat();
    }
  };

  // Web Speech STT setup
  const toggleSpeechRecognition = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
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

  const sendToSurabhi = async (
    queryText: string,
    attachedPhoto: string | null,
    appendUserBubble: boolean
  ) => {
    if (isSendingRef.current) return;
    const cleanQuery = queryText.trim();
    if (!cleanQuery && !attachedPhoto) return;

    isSendingRef.current = true;
    userScrolledUpRef.current = false;

    const currentHistory = messages
      .filter(m => m.id !== 'welcome' && !m.isError && (m.role === 'user' || m.role === 'assistant'))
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

    try {
      const res = await fetch('/api/surabhi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: cleanQuery,
          language,
          history: currentHistory,
          photoBase64: attachedPhoto || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now() + 1}`,
        role: 'assistant',
        content: data.content || data.reply || t.surabhi.refusalText,
        citations: data.citations || [],
        triageAlert: data.triageAlert,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev.filter(m => !m.isError), assistantMessage]);

      if (data.triageAlert?.isEmergency && 'vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    } catch {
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
      setLoading(false);
      isSendingRef.current = false;
    }
  };

  const handleSendQuery = (queryText?: string) => {
    const q = queryText !== undefined ? queryText : inputQuery;
    const img = queryText !== undefined ? null : selectedImage;
    sendToSurabhi(q, img, true);
  };

  const handleRetry = (failedMsg: ChatMessage) => {
    if (loading) return;
    setMessages(prev => prev.filter(m => m.id !== failedMsg.id));
    sendToSurabhi(failedMsg.failedQuery || '', failedMsg.failedImage || null, false);
  };

  const handleSelectSampleSession = (session: ConversationHistorySession) => {
    setShowHistoryDrawer(false);
    const title =
      language === 'te'
        ? session.title_te
        : language === 'hi'
        ? session.title_hi || session.title_en
        : session.title_en;
    handleSendQuery(title);
  };

  const guidedStep = GUIDED_QUESTION_STEPS[0];
  const guidedQuestion =
    language === 'te'
      ? guidedStep.question_te
      : language === 'hi'
      ? guidedStep.question_hi
      : guidedStep.question_en;

  const isFreshWelcome = messages.length <= 1 && messages[0]?.id === 'welcome';

  return (
    <div className={`flex flex-col md:flex-row ${isHistorySidebarOpen ? 'md:gap-4' : 'gap-0'} h-[calc(100dvh-144px)] md:h-[calc(100dvh-88px)] w-full mx-auto px-2 sm:px-4 py-1 sm:py-3 transition-all duration-200`}>
      {/* Closeable / Openable Chat History Sidebar */}
      <aside
        aria-hidden={!isHistorySidebarOpen}
        className={`hidden md:flex flex-col bg-[#FFFAED]/95 border rounded-3xl shadow-card overflow-hidden flex-shrink-0 transition-all duration-200 ease-out motion-reduce:transition-none ${
          isHistorySidebarOpen
            ? 'md:w-64 lg:w-72 xl:w-80 border-[#E9D4AE] opacity-100'
            : 'w-0 border-transparent opacity-0 pointer-events-none'
        }`}
      >
        <div className="p-3.5 bg-[#614337] text-white flex items-center justify-between gap-2 min-w-[240px]">
          <div className="flex items-center space-x-2 min-w-0">
            <History className="w-4 h-4 text-[#FFBC4C] flex-shrink-0" />
            <span className="font-extrabold text-sm truncate">{t.actions.previousChats}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              aria-label={t.surabhi.newChat}
              title={t.surabhi.newChat}
              className="w-8 h-8 rounded-xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] flex items-center justify-center shadow-sm transition active:scale-95 flex-shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
            </button>
            <button
              type="button"
              onClick={() => setIsHistorySidebarOpen(false)}
              aria-label="Close chat history sidebar"
              title="Close sidebar"
              className="w-8 h-8 rounded-xl bg-[#4E352B] hover:bg-[#382820] text-[#F5E1BA] flex items-center justify-center transition active:scale-95 flex-shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-4 min-w-[240px]">
          {/* Saved Chat History */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#79513A]">
              {t.surabhi.yourRecentChats}
            </span>
            {savedSessions.length > 0 ? (
              <div className="space-y-1.5">
                {savedSessions.map(s => (
                  <div
                    key={s.id}
                    onClick={() => handleLoadSavedSession(s)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition ${
                      s.id === sessionId
                        ? 'bg-[#FFBC4C]/25 border-[#D76A2E] font-bold text-[#382820]'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#81ae46] text-[#5C3A27]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{s.title}</div>
                      <div className="text-[10px] text-[#79513A]">{s.updatedAt}</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSavedSession(s.id, e)}
                      className="p-1 text-[#9E8268] hover:text-[#C0392B] flex-shrink-0"
                      title={t.surabhi.deleteChat}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#79513A] font-medium bg-[#FFFDF7] border border-dashed border-[#E9D4AE] rounded-xl p-3 text-center">
                {t.surabhi.emptyHistory}
              </p>
            )}
          </div>

          {/* Sample Reference Cases */}
          <div className="space-y-1.5 pt-2 border-t border-[#E9D4AE]">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#79513A]">
              {t.surabhi.exampleChats}
            </span>
            {SAMPLE_CONVERSATION_HISTORY.slice(0, 3).map(session => {
              const title =
                language === 'te'
                  ? session.title_te
                  : language === 'hi'
                  ? session.title_hi || session.title_en
                  : session.title_en;
              return (
                <button
                  key={session.id}
                  onClick={() => handleSelectSampleSession(session)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#81ae46] text-xs transition"
                >
                  <div className="font-bold text-[#382820] truncate">{title}</div>
                  {session.resolved_book_page && (
                    <div className="text-[10px] text-[#B85A2B] font-semibold mt-0.5">
                      {t.surabhi.pgPrefix} {session.resolved_book_page}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Starters */}
          <div className="space-y-1.5 pt-2 border-t border-[#E9D4AE]">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#79513A]">
              {t.surabhi.quickSymptomsTitle}
            </span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => handleSendQuery(t.surabhi.greetingChipQuery)}
                className="text-left px-3 py-2 rounded-xl bg-[#FFFDF7] hover:bg-[#FFBC4C]/30 border border-[#E9D4AE] text-xs font-bold text-[#382820] transition"
              >
                {t.surabhi.greetingChipLabel}
              </button>
              <button
                onClick={() => handleSendQuery(t.surabhi.quickQueries.bloat)}
                className="text-left px-3 py-2 rounded-xl bg-[#FFFDF7] hover:bg-[#FFBC4C]/30 border border-[#E9D4AE] text-xs font-bold text-[#382820] transition"
              >
                {t.surabhi.symptoms.bloat}
              </button>
              <button
                onClick={() => handleSendQuery(t.surabhi.quickQueries.ticks)}
                className="text-left px-3 py-2 rounded-xl bg-[#FFFDF7] hover:bg-[#FFBC4C]/30 border border-[#E9D4AE] text-xs font-bold text-[#382820] transition"
              >
                {t.surabhi.symptoms.ticks}
              </button>
              <button
                onClick={() => handleSendQuery(t.surabhi.quickQueries.milk)}
                className="text-left px-3 py-2 rounded-xl bg-[#FFFDF7] hover:bg-[#FFBC4C]/30 border border-[#E9D4AE] text-xs font-bold text-[#382820] transition"
              >
                {t.surabhi.symptoms.milk}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Conversational Workspace */}
      <div className="flex-1 flex flex-col bg-[#FFF9EC]/85 backdrop-blur-md border border-[#E9D4AE] rounded-3xl shadow-elevated overflow-hidden min-h-0">
        {/* Top Chat Header */}
        <div className="bg-[#614337] text-white px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-2 border-b border-[#4E352B] flex-shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            {/* Re-open Chat History Sidebar toggle on md+ when closed */}
            {!isHistorySidebarOpen && (
              <button
                type="button"
                onClick={() => setIsHistorySidebarOpen(true)}
                aria-label="Open chat history sidebar"
                title={t.actions.previousChats}
                className="hidden md:flex items-center justify-center w-8 h-8 rounded-xl bg-[#4E352B] hover:bg-[#FFBC4C] text-[#F5E1BA] hover:text-[#382820] transition flex-shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}
            <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center flex-shrink-0">
              <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 flex-wrap">
                <h2 className="font-serif font-black text-base sm:text-lg tracking-tight leading-none text-white">
                  {t.surabhi.brandName}
                </h2>
                <span className="bg-[#81ae46]/30 text-[#EAF3DF] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#81ae46]/40">
                  {t.surabhi.badgeText}
                </span>
              </div>
              <p className="text-[11px] text-[#F5E1BA] font-medium mt-0.5 truncate">
                {activeCowName
                  ? `${t.surabhi.cowFocusPrefix} ${activeCowName}`
                  : t.surabhi.verifiedSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] transition shadow-sm active:scale-95"
              title={t.surabhi.newChat}
              aria-label={t.surabhi.newChat}
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
            </button>

            <button
              type="button"
              onClick={() => setShowGuidedModal(true)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#614337] text-xs font-bold border border-[#E9D4AE] transition shadow-sm"
              title={t.surabhi.guidedTooltip}
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#614337]" />
              <span className="hidden sm:inline">{t.actions.guidedQuestions}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className="md:hidden p-2 rounded-xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#614337] border border-[#E9D4AE] transition shadow-sm"
              title={t.actions.previousChats}
              aria-label={t.actions.previousChats}
            >
              <History className="w-4 h-4 text-[#614337]" />
            </button>
          </div>
        </div>

        {/* Mobile Quick Inquiries Chip Bar */}
        <div className="md:hidden bg-[#F5E1BA] border-b border-[#E9D4AE] px-3 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar flex-shrink-0">
          <button
            onClick={() => handleSendQuery(t.surabhi.greetingChipQuery)}
            className="whitespace-nowrap px-3 py-1 bg-[#FFFDF7] border border-[#E9D4AE] rounded-full text-xs font-bold text-[#382820] hover:bg-[#FFBC4C] shadow-xs transition"
          >
            {t.surabhi.greetingChipLabel}
          </button>
          <button
            onClick={() => handleSendQuery(t.surabhi.quickQueries.bloat)}
            className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] shadow-xs transition"
          >
            {t.surabhi.symptoms.bloat}
          </button>
          <button
            onClick={() => handleSendQuery(t.surabhi.quickQueries.ticks)}
            className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] shadow-xs transition"
          >
            {t.surabhi.symptoms.ticks}
          </button>
          <button
            onClick={() => handleSendQuery(t.surabhi.quickQueries.milk)}
            className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] shadow-xs transition"
          >
            {t.surabhi.symptoms.milk}
          </button>
        </div>

        {/* Messages Scroll Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 min-h-0"
        >
          {isFreshWelcome && (
            <div className="bg-[#F5E1BA]/45 border border-[#E9D4AE] rounded-3xl p-4 sm:p-5 text-center space-y-2.5 max-w-lg mx-auto my-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFFAED] border border-[#E9D4AE] p-1.5 shadow-sm">
                <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
              </div>
              <h3 className="font-black text-base text-[#382820]">{t.surabhi.welcomeTitle}</h3>
              <p className="text-xs text-[#79513A] leading-relaxed font-medium">
                {t.surabhi.welcomeHint}
              </p>
              {activeCowName && (
                <div className="inline-flex items-center space-x-1.5 bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/30 px-3 py-1 rounded-full text-xs font-bold">
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>{t.surabhi.cowFocusPrefix} {activeCowName}</span>
                </div>
              )}
            </div>
          )}

          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[82%] lg:max-w-[76%] rounded-3xl p-3.5 sm:p-4 shadow-card text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#B85A2B] text-white rounded-br-sm'
                    : msg.triageAlert?.isEmergency
                    ? 'bg-[#FDEDEC] border-2 border-[#C0392B] text-[#78281F] rounded-bl-sm'
                    : msg.isError
                    ? 'bg-[#FFF5E6] border-2 border-[#D76A2E] text-[#614337] rounded-bl-sm'
                    : 'bg-[#FFFAED] border border-[#E9D4AE] text-[#382820] rounded-bl-sm'
                }`}
              >
                {/* Photo Preview if uploaded */}
                {msg.photoUrl && (
                  <div className="mb-2.5 rounded-2xl overflow-hidden border border-[#E9D4AE]">
                    <img
                      src={msg.photoUrl}
                      alt={t.surabhi.photoObservationEnquiry}
                      className="max-h-52 w-full object-cover"
                    />
                    <div className="bg-[#F5E1BA] text-[#382820] text-[10px] p-2 font-medium flex items-center space-x-1.5 border-t border-[#E9D4AE]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#B85A2B] flex-shrink-0" />
                      <span>{t.surabhi.photoDisclaimer}</span>
                    </div>
                  </div>
                )}

                {/* Emergency Banner Header */}
                {msg.triageAlert?.isEmergency && (
                  <div className="mb-3 p-3 bg-[#C0392B] text-white rounded-2xl flex items-center justify-between gap-2 shadow-sm">
                    <div className="flex items-center space-x-2 min-w-0">
                      <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-bounce" />
                      <span className="font-extrabold text-xs leading-tight">
                        {msg.triageAlert.emergencyTitle[language] || msg.triageAlert.emergencyTitle.en}
                      </span>
                    </div>
                    <a
                      href="tel:1962"
                      className="flex-shrink-0 flex items-center space-x-1 bg-white text-[#C0392B] px-3 py-1.5 rounded-full font-black text-xs shadow hover:bg-[#FDEDEC] active:scale-95"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{t.surabhi.dial1962}</span>
                    </a>
                  </div>
                )}

                {/* Formatted Content Body */}
                <FormattedMessageBody text={msg.content} />

                {/* Retry Action when Request Fails */}
                {msg.isError && (
                  <div className="mt-3">
                    <button
                      onClick={() => handleRetry(msg)}
                      className="inline-flex items-center space-x-1.5 bg-[#B85A2B] hover:bg-[#9E4920] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition active:scale-95"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.surabhi.retry}</span>
                    </button>
                  </div>
                )}

                {/* Verified Citations Badge */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#E9D4AE] flex flex-wrap gap-1.5 items-center justify-between">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] font-bold text-[#79513A] flex items-center">
                        <BookOpen className="w-3.5 h-3.5 mr-1 text-[#B85A2B]" />
                        {t.actions.sourceCitation}:
                      </span>
                      {msg.citations.map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#81ae46]/20 text-[#3B5E1A] text-[11px] font-bold border border-[#81ae46]/30"
                        >
                          {c.bookName}{c.sectionCode ? ` • ${c.sectionCode}` : ''} • {t.surabhi.pgPrefix} {c.page}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message Footer: Audio Playback & Timestamp */}
                <div className="mt-2.5 flex items-center justify-between text-[11px] opacity-85 pt-1 gap-2">
                  <span className={msg.role === 'user' ? 'text-white/80' : 'text-[#79513A]'}>
                    {msg.timestamp}
                  </span>

                  {msg.role === 'assistant' && !msg.isError && (
                    <button
                      onClick={() => playSpeech(msg.id, msg.content)}
                      className="flex items-center space-x-1 px-3 py-1 rounded-full bg-[#F5E1BA] hover:bg-[#FFBC4C] text-[#382820] font-bold transition border border-[#E9D4AE]"
                    >
                      {activeAudioId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-[#C0392B] animate-pulse" />
                          <span className="text-[#C0392B]">{t.actions.stopAudio}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[#B85A2B]" />
                          <span>{t.actions.audioListen}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Typing / Searching Indicator */}
          {loading && (
            <div className="flex items-center space-x-2 text-[#382820] px-4 py-3 bg-[#FFFAED] rounded-2xl shadow-sm border border-[#E9D4AE] w-fit">
              <div className="flex space-x-1">
                <span className="w-2 h-2 rounded-full bg-[#B85A2B] animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-[#FFBC4C] animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-[#81ae46] animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs font-semibold">{t.surabhi.searchingPages}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Attached Image Preview Bar */}
        {selectedImage && (
          <div className="px-4 py-2 bg-[#F5E1BA] border-t border-[#E9D4AE] flex items-center justify-between flex-shrink-0">
            <div className="flex items-center space-x-2">
              <img
                src={selectedImage}
                alt={t.surabhi.photoAttached}
                className="w-10 h-10 object-cover rounded-xl border border-[#E9D4AE]"
              />
              <span className="text-xs text-[#382820] font-semibold">{t.surabhi.photoAttached}</span>
            </div>
            <button
              onClick={() => setSelectedImage(null)}
              className="text-xs text-[#C0392B] font-bold hover:underline"
            >
              {t.surabhi.removePhoto}
            </button>
          </div>
        )}

        {/* Prominent Pinned Farmer Input Console */}
        <div className="p-2.5 sm:p-3.5 bg-[#FFFAED] border-t border-[#E9D4AE] flex-shrink-0">
          <div className="flex items-center space-x-1.5 sm:space-x-2">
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
              className="p-2.5 sm:p-3 rounded-2xl bg-[#F5E1BA] text-[#79513A] hover:bg-[#E9D4AE] transition touch-target flex-shrink-0"
              title={t.actions.uploadPhoto}
              aria-label={t.actions.uploadPhoto}
            >
              <Camera className="w-5 h-5 text-[#B85A2B]" />
            </button>

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              className={`p-2.5 sm:p-3 rounded-2xl transition touch-target flex-shrink-0 ${
                isListening
                  ? 'bg-[#C0392B] text-white animate-pulse shadow-tactile ring-4 ring-red-200'
                  : 'bg-[#81ae46]/20 text-[#3B5E1A] hover:bg-[#81ae46]/30 border border-[#81ae46]/40'
              }`}
              title={isListening ? t.actions.listening : t.actions.voiceInput}
              aria-label={t.actions.voiceInput}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#3B5E1A]" />}
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendQuery();
                }
              }}
              placeholder={isListening ? t.actions.listening : t.surabhi.placeholder}
              className="flex-1 min-w-0 bg-[#FFFDF7] text-[#382820] placeholder-[#9E8268] px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-sm"
            />

            <button
              type="button"
              onClick={() => handleSendQuery()}
              disabled={loading || (!inputQuery.trim() && !selectedImage)}
              className="p-2.5 sm:p-3 rounded-2xl bg-[#B85A2B] text-white hover:bg-[#9E4920] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_3px_0_0_#79513A] touch-target flex items-center justify-center transition active:scale-95 flex-shrink-0"
              title={t.surabhi.sendTooltip}
              aria-label={t.surabhi.sendTooltip}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Guided Questions Modal */}
      {showGuidedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFAED] rounded-3xl max-w-md w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE] max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                  <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
                </div>
                <h3 className="font-extrabold text-sm text-[#382820]">{t.surabhi.guidedTitle}</h3>
              </div>
              <button onClick={() => setShowGuidedModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#79513A] font-medium leading-relaxed">{guidedQuestion}</p>

            <div className="space-y-2">
              {guidedStep.options.map(opt => {
                const optLabel =
                  language === 'te' ? opt.label_te : language === 'hi' ? opt.label_hi : opt.label_en;
                const optQuery =
                  language === 'te'
                    ? opt.query_text_te || opt.query_text
                    : language === 'hi'
                    ? opt.query_text_hi || opt.query_text
                    : opt.query_text_en || opt.query_text;

                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setShowGuidedModal(false);
                      handleSendQuery(optQuery);
                    }}
                    className={`w-full p-3 rounded-2xl text-left border transition flex items-center justify-between text-xs font-bold ${
                      opt.is_emergency_trigger
                        ? 'bg-[#FDEDEC] text-[#78281F] border-[#F5B7B1] hover:bg-[#FADBD8]'
                        : 'bg-[#FFFDF7] text-[#382820] border-[#E9D4AE] hover:border-[#81ae46] hover:bg-[#81ae46]/10'
                    }`}
                  >
                    <span>{optLabel}</span>
                    <ChevronRight className="w-4 h-4 text-[#79513A] flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Previous Consultations Mobile/Tablet Drawer */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-[#FFFAED] w-full max-w-xs h-full p-5 space-y-4 shadow-elevated flex flex-col border-l border-[#E9D4AE]">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-[#B85A2B]" />
                <h3 className="font-extrabold text-sm text-[#382820]">{t.actions.previousChats}</h3>
              </div>
              <button onClick={() => setShowHistoryDrawer(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="w-full py-2.5 px-3 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-black text-xs flex items-center justify-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
              <span>{t.surabhi.newChat}</span>
            </button>

            <div className="flex-1 overflow-y-auto space-y-3">
              {savedSessions.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-[#79513A]">
                    {t.surabhi.yourRecentChats}
                  </span>
                  {savedSessions.map(s => (
                    <div
                      key={s.id}
                      onClick={() => handleLoadSavedSession(s)}
                      className="p-3 rounded-2xl border bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#D76A2E] cursor-pointer text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#382820] truncate">{s.title}</div>
                        <div className="text-[10px] text-[#79513A]">{s.updatedAt}</div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSavedSession(s.id, e)}
                        className="p-1 text-[#9E8268] hover:text-[#C0392B]"
                        title={t.surabhi.deleteChat}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase text-[#79513A]">
                  {t.surabhi.exampleChats}
                </span>
                {SAMPLE_CONVERSATION_HISTORY.map(session => {
                  const sessionTitle =
                    language === 'te'
                      ? session.title_te
                      : language === 'hi'
                      ? session.title_hi || session.title_en
                      : session.title_en;
                  const sessionDate =
                    language === 'te'
                      ? session.date_label_te || session.date_label
                      : language === 'hi'
                      ? session.date_label_hi || session.date_label
                      : session.date_label;

                  return (
                    <div
                      key={session.id}
                      onClick={() => handleSelectSampleSession(session)}
                      className={`p-3 rounded-2xl border transition cursor-pointer text-xs space-y-1 ${
                        session.was_emergency
                          ? 'bg-[#FDEDEC] border-[#F5B7B1] hover:border-[#C0392B]'
                          : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#81ae46] hover:bg-[#81ae46]/10'
                      }`}
                    >
                      <div className="font-bold text-[#382820] truncate">{sessionTitle}</div>
                      <div className="text-[10px] text-[#79513A] flex items-center justify-between pt-0.5">
                        <span>{sessionDate}</span>
                        {session.resolved_book_page && (
                          <span className="text-[#B85A2B] font-semibold">
                            {t.surabhi.pgPrefix} {session.resolved_book_page}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
