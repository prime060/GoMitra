'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';
import { SAMPLE_CONVERSATION_HISTORY } from '@/lib/data/sample-conversations';
import { GUIDED_QUESTION_STEPS } from '@/lib/data/guided-questions';
import { 
  Mic, MicOff, Volume2, VolumeX, Send, Camera, 
  AlertTriangle, PhoneCall, BookOpen, Sparkles, History, HelpCircle, X, ChevronRight, ShieldCheck
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export function SurabhiAssistant() {
  const { language, t, activeAudioId, playSpeech } = useApp();
  const searchParams = useSearchParams();
  const guidedParam = searchParams.get('mode') === 'guided';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showGuidedModal, setShowGuidedModal] = useState(guidedParam);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize or update initial welcome message when language changes
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 0) {
        return [
          {
            id: 'welcome',
            role: 'assistant',
            content: t.surabhi.welcomeSubtitle,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ];
      }
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ ...prev[0], content: t.surabhi.welcomeSubtitle }];
      }
      return prev;
    });
  }, [t]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputQuery(transcript);
      setIsListening(false);
    };

    recognition.onerror = (err: any) => {
      console.warn("Speech recognition error:", err);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Handle Photo selection
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Send query
  const handleSendQuery = async (queryText?: string) => {
    const query = queryText || inputQuery;
    if (!query.trim() && !selectedImage) return;

    const userMessage: ChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: query || t.surabhi.photoObservationEnquiry,
      photoUrl: selectedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');
    const tempImage = selectedImage;
    setSelectedImage(null);
    setLoading(true);

    try {
      const res = await fetch('/api/surabhi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          language,
          photoBase64: tempImage || undefined
        })
      });

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: data.content || data.reply || t.surabhi.refusalText,
        citations: data.citations || [],
        triageAlert: data.triageAlert,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.triageAlert?.isEmergency) {
        if ('vibrate' in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
      }
    } catch (err) {
      console.error("Surabhi API query error:", err);
      const fallbackMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: t.surabhi.refusalText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistorySession = (session: ConversationHistorySession) => {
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

  return (
    <div className="flex flex-col h-[calc(100vh-125px)] max-w-2xl mx-auto bg-transparent relative">
      {/* Top Header Bar with Surabhi Branding, History & Guided Buttons */}
      <div className="bg-[#614337] text-white px-4 py-3 shadow-md flex items-center justify-between border-b border-[#4E352B]">
        <div className="flex items-center space-x-2.5">
          <div className="w-11 h-11 flex items-center justify-center p-0 flex-shrink-0">
            <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h2 className="font-serif font-black text-lg tracking-tight leading-none text-white">
                {t.surabhi.brandName}
              </h2>
              <span className="bg-[#81ae46]/30 text-[#EAF3DF] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#81ae46]/40">
                {t.surabhi.badgeText}
              </span>
            </div>
            <p className="text-[11px] text-[#F5E1BA] font-medium mt-0.5">
              {t.surabhi.verifiedSubtitle}
            </p>
          </div>
        </div>

        {/* Action Controls: History & Guided Buttons - Light Cream Background & Dark Brown Text */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setShowGuidedModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#614337] text-xs font-bold border border-[#E9D4AE] transition shadow-sm"
            title={t.surabhi.guidedTooltip}
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#614337]" />
            <span className="hidden sm:inline">{t.actions.guidedQuestions}</span>
          </button>

          <button
            onClick={() => setShowHistoryDrawer(true)}
            className="p-2 rounded-xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#614337] border border-[#E9D4AE] transition shadow-sm"
            title={t.actions.previousChats}
          >
            <History className="w-4 h-4 text-[#614337]" />
          </button>
        </div>
      </div>

      {/* Quick Inquiries Filter Bar */}
      <div className="bg-[#F5E1BA] border-b border-[#E9D4AE] px-3 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold text-[#382820] whitespace-nowrap flex items-center">
          <Sparkles className="w-3.5 h-3.5 mr-1 text-[#D76A2E]" />
          {t.surabhi.quickSymptomsTitle}
        </span>
        <button
          onClick={() => handleSendQuery(t.surabhi.quickQueries.bloat)}
          className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] hover:border-[#FFBC4C] shadow-sm transition"
        >
          {t.surabhi.symptoms.bloat}
        </button>
        <button
          onClick={() => handleSendQuery(t.surabhi.quickQueries.ticks)}
          className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] hover:border-[#FFBC4C] shadow-sm transition"
        >
          {t.surabhi.symptoms.ticks}
        </button>
        <button
          onClick={() => handleSendQuery(t.surabhi.quickQueries.milk)}
          className="whitespace-nowrap px-3 py-1 bg-[#FFFAED] border border-[#E9D4AE] rounded-full text-xs font-semibold text-[#382820] hover:bg-[#FFBC4C] hover:border-[#FFBC4C] shadow-sm transition"
        >
          {t.surabhi.symptoms.milk}
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[90%] rounded-3xl p-4 shadow-card text-sm ${
                msg.role === 'user'
                  ? 'bg-[#B85A2B] text-white rounded-br-sm'
                  : msg.triageAlert?.isEmergency
                  ? 'bg-[#FDEDEC] border-2 border-[#C0392B] text-[#78281F] rounded-bl-sm'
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

              {/* Emergency Banner Header if red-flag detected */}
              {msg.triageAlert?.isEmergency && (
                <div className="mb-3 p-3 bg-[#C0392B] text-white rounded-2xl flex items-center justify-between shadow-sm">
                  <div className="flex items-center space-x-2">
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

              {/* Content Body */}
              <div className="whitespace-pre-line leading-relaxed font-normal">
                {msg.content}
              </div>

              {/* Verified Citations Badge */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#E9D4AE] flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-bold text-[#79513A] flex items-center">
                    <BookOpen className="w-3.5 h-3.5 mr-1 text-[#B85A2B]" />
                    {t.actions.sourceCitation}:
                  </span>
                  {msg.citations.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#81ae46]/20 text-[#3B5E1A] text-[11px] font-bold border border-[#81ae46]/30"
                    >
                      {c.bookName} • {t.surabhi.pgPrefix} {c.page}
                    </span>
                  ))}
                </div>
              )}

              {/* Message Footer: Audio Playback & Timestamp */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] opacity-80 pt-1">
                <span className={msg.role === 'user' ? 'text-white/80' : 'text-[#79513A]'}>{msg.timestamp}</span>

                {msg.role === 'assistant' && (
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

        {loading && (
          <div className="flex items-center space-x-2 text-[#382820] p-3 bg-[#FFFAED] rounded-2xl shadow-sm border border-[#E9D4AE] w-fit">
            <Sparkles className="w-4 h-4 animate-spin text-[#FFBC4C]" />
            <span className="text-xs font-semibold">
              {t.surabhi.searchingPages}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Attached Image Preview Bar */}
      {selectedImage && (
        <div className="px-4 py-2 bg-[#F5E1BA] border-t border-[#E9D4AE] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src={selectedImage} alt={t.surabhi.photoAttached} className="w-10 h-10 object-cover rounded-xl border border-[#E9D4AE]" />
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

      {/* Prominent Farmer Input Console */}
      <div className="p-3 bg-[#FFFAED]/95 backdrop-blur-md border-t border-[#E9D4AE] shadow-elevated">
        <div className="flex items-center space-x-2">
          {/* Camera / Photo Upload */}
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
            className="p-3 rounded-2xl bg-[#F5E1BA] text-[#79513A] hover:bg-[#E9D4AE] transition touch-target"
            title={t.actions.uploadPhoto}
          >
            <Camera className="w-5 h-5 text-[#B85A2B]" />
          </button>

          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`p-3 rounded-2xl transition touch-target ${
              isListening
                ? 'bg-[#C0392B] text-white animate-pulse shadow-tactile ring-4 ring-red-200'
                : 'bg-[#81ae46]/20 text-[#3B5E1A] hover:bg-[#81ae46]/30 border border-[#81ae46]/40'
            }`}
            title={isListening ? t.actions.listening : t.actions.voiceInput}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#3B5E1A]" />}
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
            placeholder={isListening ? t.actions.listening : t.surabhi.placeholder}
            className="flex-1 bg-[#FFFDF7] text-[#382820] placeholder-[#9E8268] px-4 py-3 rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-sm"
          />

          {/* Send / Surabhi Action Button */}
          <button
            type="button"
            onClick={() => handleSendQuery()}
            disabled={loading || (!inputQuery.trim() && !selectedImage)}
            className="p-3 rounded-2xl bg-[#B85A2B] text-white hover:bg-[#9E4920] disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_3px_0_0_#79513A] touch-target flex items-center justify-center transition active:scale-95"
            title={t.surabhi.sendTooltip}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Guided Questions Modal */}
      {showGuidedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFAED] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE]">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 flex items-center justify-center p-0 flex-shrink-0">
                  <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
                </div>
                <h3 className="font-extrabold text-sm text-[#382820]">
                  {t.surabhi.guidedTitle}
                </h3>
              </div>
              <button onClick={() => setShowGuidedModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#79513A] font-medium leading-relaxed">
              {guidedQuestion}
            </p>

            <div className="space-y-2">
              {guidedStep.options.map(opt => {
                const optLabel =
                  language === 'te'
                    ? opt.label_te
                    : language === 'hi'
                    ? opt.label_hi
                    : opt.label_en;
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

      {/* Previous Consultations Drawer */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-[#FFFAED] w-full max-w-xs h-full p-5 space-y-4 shadow-elevated flex flex-col border-l border-[#E9D4AE]">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-[#B85A2B]" />
                <h3 className="font-extrabold text-sm text-[#382820]">
                  {t.actions.previousChats}
                </h3>
              </div>
              <button onClick={() => setShowHistoryDrawer(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5">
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
                    onClick={() => handleSelectHistorySession(session)}
                    className={`p-3 rounded-2xl border transition cursor-pointer text-xs space-y-1 ${
                      session.was_emergency
                        ? 'bg-[#FDEDEC] border-[#F5B7B1] hover:border-[#C0392B]'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#81ae46] hover:bg-[#81ae46]/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#382820] truncate">
                        {sessionTitle}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#79513A] flex items-center justify-between pt-1">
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

            <div className="pt-2 border-t border-[#E9D4AE] text-center">
              <span className="text-[10px] text-[#79513A] font-medium">
                {t.sampleDataBadge}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
