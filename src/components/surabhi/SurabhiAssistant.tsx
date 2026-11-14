'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';
import { SAMPLE_CONVERSATION_HISTORY } from '@/lib/data/sample-conversations';
import { GUIDED_QUESTION_STEPS } from '@/lib/data/guided-questions';
import { 
  Mic, MicOff, Volume2, VolumeX, Send, Camera, 
  AlertTriangle, PhoneCall, BookOpen, Sparkles, History, HelpCircle, X, ChevronRight, Check
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export function SurabhiAssistant() {
  const { language, t, activeAudioId, playSpeech, stopSpeech } = useApp();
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

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: t.surabhi.welcomeSubtitle,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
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
      alert("Voice speech recognition is not supported in this browser. Please type your query.");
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
      content: query || (language === 'te' ? 'లక్షణాల ఫోటో పరిశీలన' : 'Photo observation enquiry'),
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
          query: query,
          language: language,
          imageUrl: tempImage
        })
      });

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: data.content,
        citations: data.citations,
        triageAlert: data.triageAlert,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.triageAlert?.isEmergency) {
        playSpeech(assistantMessage.id, data.content);
      }

    } catch (err) {
      console.error("Error communicating with Surabhi:", err);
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
    handleSendQuery(language === 'te' ? session.title_te : session.title_en);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-125px)] max-w-2xl mx-auto bg-ivory-50 relative">
      {/* Top Header Bar with Surabhi Branding, History & Guided Buttons */}
      <div className="bg-nature-700 text-white px-4 py-3 shadow-md flex items-center justify-between border-b border-nature-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-nature-600 border border-nature-400/40 flex items-center justify-center text-xl shadow-inner">
            🐄
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h2 className="font-extrabold text-base tracking-tight leading-none">
                Surabhi
              </h2>
              <span className="bg-nature-500/40 text-nature-100 text-[10px] font-bold px-1.5 py-0.5 rounded border border-nature-400/30">
                Go Sanjeevani
              </span>
            </div>
            <p className="text-[11px] text-nature-100 font-medium mt-0.5">
              {language === 'te' ? 'ధృవీకరించబడిన ఆరోగ్య సహాయకుడు' : 'Verified Cattle Health Guidance'}
            </p>
          </div>
        </div>

        {/* Action Controls: History & Guided */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setShowGuidedModal(true)}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-nature-800/80 hover:bg-nature-800 text-nature-100 text-xs font-bold border border-nature-600 transition"
            title="Step-by-step triage guide"
          >
            <HelpCircle className="w-3.5 h-3.5 text-nature-300" />
            <span className="hidden sm:inline">{t.actions.guidedQuestions}</span>
          </button>

          <button
            onClick={() => setShowHistoryDrawer(true)}
            className="p-2 rounded-xl bg-nature-800/80 hover:bg-nature-800 text-nature-100 border border-nature-600 transition"
            title={t.actions.previousChats}
          >
            <History className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Inquiries Filter Bar */}
      <div className="bg-ivory-100 border-b border-earth-200 px-3 py-2 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold text-charcoal-700 whitespace-nowrap flex items-center">
          <Sparkles className="w-3 h-3 mr-1 text-nature-700" />
          {t.surabhi.quickSymptomsTitle}
        </span>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'కడుపు ఉబ్బరం అజీర్తి' : 'mild bloat and indigestion')}
          className="whitespace-nowrap px-3 py-1 bg-white border border-earth-300 rounded-full text-xs font-semibold text-charcoal-800 hover:bg-nature-50 hover:border-nature-400 shadow-sm transition"
        >
          {t.surabhi.symptoms.bloat}
        </button>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'గోమార్లు మరియు పేలు నివారణ వేప కషాయం' : 'tick and lice natural neem wash')}
          className="whitespace-nowrap px-3 py-1 bg-white border border-earth-300 rounded-full text-xs font-semibold text-charcoal-800 hover:bg-nature-50 hover:border-nature-400 shadow-sm transition"
        >
          {t.surabhi.symptoms.ticks}
        </button>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'పాల ఉత్పత్తి పెంపుదల సహజ మిశ్రమం' : 'natural lactation milk booster')}
          className="whitespace-nowrap px-3 py-1 bg-white border border-earth-300 rounded-full text-xs font-semibold text-charcoal-800 hover:bg-nature-50 hover:border-nature-400 shadow-sm transition"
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
                  ? 'bg-nature-700 text-white rounded-br-sm'
                  : msg.triageAlert?.isEmergency
                  ? 'bg-red-50 border-2 border-red-500 text-red-950 rounded-bl-sm'
                  : 'bg-white border border-earth-200 text-charcoal-900 rounded-bl-sm'
              }`}
            >
              {/* Photo Preview if uploaded */}
              {msg.photoUrl && (
                <div className="mb-2.5 rounded-xl overflow-hidden border border-earth-300">
                  <img
                    src={msg.photoUrl}
                    alt="Observed symptom"
                    className="max-h-52 w-full object-cover"
                  />
                  <div className="bg-earth-100 text-charcoal-800 text-[10px] p-2 font-medium flex items-center space-x-1 border-t border-earth-200">
                    <span>🛡️</span>
                    <span>{t.surabhi.photoDisclaimer}</span>
                  </div>
                </div>
              )}

              {/* Emergency Banner Header if red-flag detected */}
              {msg.triageAlert?.isEmergency && (
                <div className="mb-3 p-3 bg-red-600 text-white rounded-2xl flex items-center justify-between shadow-sm">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-bounce" />
                    <span className="font-extrabold text-xs leading-tight">
                      {msg.triageAlert.emergencyTitle[language] || msg.triageAlert.emergencyTitle.en}
                    </span>
                  </div>
                  <a
                    href="tel:1962"
                    className="flex-shrink-0 flex items-center space-x-1 bg-white text-red-700 px-3 py-1.5 rounded-xl font-black text-xs shadow hover:bg-red-50 active:scale-95"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>DIAL 1962</span>
                  </a>
                </div>
              )}

              {/* Content Body */}
              <div className="whitespace-pre-line leading-relaxed font-normal">
                {msg.content}
              </div>

              {/* Verified Citations Badge */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-nature-100 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-bold text-nature-800 flex items-center">
                    <BookOpen className="w-3.5 h-3.5 mr-1 text-nature-700" />
                    {t.actions.sourceCitation}:
                  </span>
                  {msg.citations.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded-md bg-nature-100 text-nature-900 text-[11px] font-semibold border border-nature-300"
                    >
                      {c.bookName} • Pg {c.page}
                    </span>
                  ))}
                </div>
              )}

              {/* Message Footer: Audio Playback & Timestamp */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] opacity-80 pt-1">
                <span className="text-charcoal-400">{msg.timestamp}</span>

                {msg.role === 'assistant' && (
                  <button
                    onClick={() => playSpeech(msg.id, msg.content)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-earth-100 hover:bg-earth-200 text-charcoal-800 font-bold transition border border-earth-300"
                  >
                    {activeAudioId === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                        <span className="text-red-600">{t.actions.stopAudio}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-nature-700" />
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
          <div className="flex items-center space-x-2 text-nature-800 p-3 bg-white rounded-2xl shadow-sm border border-earth-200 w-fit">
            <Sparkles className="w-4 h-4 animate-spin text-nature-600" />
            <span className="text-xs font-semibold">
              {language === 'te' ? 'గో సంజీవని గ్రంథం నుండి పరిశీలిస్తున్నాము...' : 'Retrieving verified Go Sanjeevani passages...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Attached Image Preview Bar */}
      {selectedImage && (
        <div className="px-4 py-2 bg-ivory-100 border-t border-earth-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src={selectedImage} alt="Symptom preview" className="w-10 h-10 object-cover rounded-xl border border-earth-300" />
            <span className="text-xs text-charcoal-800 font-semibold">Symptom photo attached</span>
          </div>
          <button
            onClick={() => setSelectedImage(null)}
            className="text-xs text-red-600 font-bold hover:underline"
          >
            Remove
          </button>
        </div>
      )}

      {/* Prominent Farmer Input Console */}
      <div className="p-3 bg-white border-t border-earth-200 shadow-elevated">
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
            className="p-3 rounded-2xl bg-earth-100 text-charcoal-700 hover:bg-earth-200 transition touch-target"
            title={t.actions.uploadPhoto}
          >
            <Camera className="w-5 h-5" />
          </button>

          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`p-3 rounded-2xl transition touch-target ${
              isListening
                ? 'bg-red-600 text-white animate-pulse shadow-tactile ring-4 ring-red-200'
                : 'bg-nature-100 text-nature-800 hover:bg-nature-200 border border-nature-300'
            }`}
            title={isListening ? t.actions.listening : t.actions.voiceInput}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
            placeholder={isListening ? t.actions.listening : t.surabhi.placeholder}
            className="flex-1 bg-ivory-100 text-charcoal-900 placeholder-charcoal-400 px-4 py-3 rounded-2xl border border-earth-300 focus:outline-none focus:ring-2 focus:ring-nature-600 text-sm"
          />

          {/* Send / Surabhi Action Button */}
          <button
            type="button"
            onClick={() => handleSendQuery()}
            disabled={loading || (!inputQuery.trim() && !selectedImage)}
            className="p-3 rounded-2xl bg-nature-700 text-white hover:bg-nature-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-tactile touch-target flex items-center justify-center transition active:scale-95"
            title="Send inquiry"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Guided Questions Modal */}
      {showGuidedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-earth-200">
            <div className="flex items-center justify-between border-b border-earth-100 pb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🐄</span>
                <h3 className="font-extrabold text-sm text-charcoal-900">
                  {t.surabhi.guidedTitle}
                </h3>
              </div>
              <button onClick={() => setShowGuidedModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-charcoal-600 font-medium leading-relaxed">
              {GUIDED_QUESTION_STEPS[0].question_te}
            </p>

            <div className="space-y-2">
              {GUIDED_QUESTION_STEPS[0].options.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setShowGuidedModal(false);
                    handleSendQuery(opt.query_text);
                  }}
                  className={`w-full p-3 rounded-2xl text-left border transition flex items-center justify-between text-xs font-bold ${
                    opt.is_emergency_trigger
                      ? 'bg-red-50 text-red-900 border-red-300 hover:bg-red-100'
                      : 'bg-ivory-100 text-charcoal-800 border-earth-200 hover:border-nature-500 hover:bg-white'
                  }`}
                >
                  <span>{opt.label_te}</span>
                  <ChevronRight className="w-4 h-4 text-charcoal-400 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Previous Consultations Drawer */}
      {showHistoryDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-xs h-full p-5 space-y-4 shadow-elevated flex flex-col">
            <div className="flex items-center justify-between border-b border-earth-200 pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-nature-700" />
                <h3 className="font-extrabold text-sm text-charcoal-900">
                  {t.actions.previousChats}
                </h3>
              </div>
              <button onClick={() => setShowHistoryDrawer(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5">
              {SAMPLE_CONVERSATION_HISTORY.map(session => (
                <div
                  key={session.id}
                  onClick={() => handleSelectHistorySession(session)}
                  className={`p-3 rounded-2xl border transition cursor-pointer text-xs space-y-1 ${
                    session.was_emergency
                      ? 'bg-red-50/60 border-red-200 hover:border-red-400'
                      : 'bg-ivory-100/80 border-earth-200 hover:border-nature-500 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal-900 truncate">
                      {language === 'te' ? session.title_te : session.title_en}
                    </span>
                  </div>
                  <div className="text-[10px] text-charcoal-400 flex items-center justify-between pt-1">
                    <span>{session.date_label}</span>
                    {session.resolved_book_page && (
                      <span className="text-nature-700 font-semibold">
                        Pg {session.resolved_book_page}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-earth-100 text-center">
              <span className="text-[10px] text-charcoal-400 font-medium">
                {t.sampleDataBadge}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
