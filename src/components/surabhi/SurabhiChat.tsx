'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, TriageEvaluation } from '@/lib/types';
import { 
  Mic, MicOff, Volume2, VolumeX, Send, Camera, 
  AlertTriangle, PhoneCall, CheckCircle, BookOpen, Sparkles, Image as ImageIcon
} from 'lucide-react';

export function SurabhiChat() {
  const { language, t } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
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

  // Speech Recognition (STT) setup
  const toggleSpeechRecognition = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert("Voice input is not supported in this browser. Please type your query.");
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

  // Text-to-Speech (TTS) readout
  const speakText = (id: string, text: string) => {
    if (isPlayingAudio === id) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`•]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.9; // slightly slower and clearer for rural listeners

    utterance.onend = () => setIsPlayingAudio(null);
    utterance.onerror = () => setIsPlayingAudio(null);

    setIsPlayingAudio(id);
    window.speechSynthesis.speak(utterance);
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

      // Automatically announce emergency alert if triggered
      if (data.triageAlert?.isEmergency) {
        speakText(assistantMessage.id, data.content);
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

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] max-w-2xl mx-auto bg-slate-50">
      {/* Top Assistance Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white p-3.5 shadow flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-full bg-emerald-500/30 flex items-center justify-center text-xl border border-emerald-400">
            🐄
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-base leading-tight">Surabhi (సురభి)</h2>
              <span className="bg-emerald-400 text-emerald-950 text-[10px] font-black px-1.5 py-0.5 rounded uppercase">
                Grounded AI
              </span>
            </div>
            <p className="text-xs text-emerald-100">
              {language === 'te' ? 'గో సంజీవని గ్రంథం నుండి మాత్రమే' : 'Only from verified Go Sanjeevani'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs text-emerald-100 font-medium">Active</span>
        </div>
      </div>

      {/* Quick Suggestion Pills */}
      <div className="bg-emerald-50 border-b border-emerald-200 px-3 py-2 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-bold text-emerald-900 whitespace-nowrap flex items-center">
          <Sparkles className="w-3 h-3 mr-1 text-emerald-700" />
          {t.surabhi.quickSymptomsTitle}
        </span>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'కడుపు ఉబ్బరం అజీర్తి' : 'mild bloat and indigestion')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-emerald-300 rounded-full text-xs font-semibold text-emerald-800 hover:bg-emerald-100 shadow-sm transition"
        >
          {t.surabhi.symptoms.bloat}
        </button>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'గోమార్లు మరియు పేలు నివారణ' : 'tick and lice natural wash')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-emerald-300 rounded-full text-xs font-semibold text-emerald-800 hover:bg-emerald-100 shadow-sm transition"
        >
          {t.surabhi.symptoms.ticks}
        </button>
        <button
          onClick={() => handleSendQuery(language === 'te' ? 'పాల ఉత్పత్తి పెంపుదల సహజ మిశ్రమం' : 'natural lactation milk booster')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-emerald-300 rounded-full text-xs font-semibold text-emerald-800 hover:bg-emerald-100 shadow-sm transition"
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
              className={`max-w-[90%] rounded-2xl p-4 shadow-sm text-sm ${
                msg.role === 'user'
                  ? 'bg-emerald-700 text-white rounded-br-none'
                  : msg.triageAlert?.isEmergency
                  ? 'bg-red-50 border-2 border-red-500 text-red-950 rounded-bl-none'
                  : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
              }`}
            >
              {/* Photo Attachment if present */}
              {msg.photoUrl && (
                <div className="mb-2 rounded-lg overflow-hidden border border-emerald-500/30">
                  <img
                    src={msg.photoUrl}
                    alt="Symptom photograph"
                    className="max-h-48 w-full object-cover"
                  />
                  <div className="bg-amber-100 text-amber-900 text-[10px] p-1.5 font-semibold flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{t.surabhi.photoDisclaimer}</span>
                  </div>
                </div>
              )}

              {/* Emergency Banner Header */}
              {msg.triageAlert?.isEmergency && (
                <div className="mb-3 p-3 bg-red-600 text-white rounded-xl flex items-center justify-between shadow">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-6 h-6 flex-shrink-0 animate-bounce" />
                    <span className="font-extrabold text-sm leading-tight">
                      {msg.triageAlert.emergencyTitle[language] || msg.triageAlert.emergencyTitle.en}
                    </span>
                  </div>
                  <a
                    href="tel:1962"
                    className="flex-shrink-0 flex items-center space-x-1 bg-white text-red-700 px-3 py-1.5 rounded-full font-black text-xs shadow-md hover:bg-red-100"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>DIAL 1962</span>
                  </a>
                </div>
              )}

              {/* Message Content */}
              <div className="whitespace-pre-line leading-relaxed font-normal">
                {msg.content}
              </div>

              {/* Book Citations Badge */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-emerald-100 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-bold text-emerald-800 flex items-center">
                    <BookOpen className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                    {t.actions.sourceCitation}:
                  </span>
                  {msg.citations.map((c, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[11px] font-semibold border border-emerald-300"
                    >
                      {c.bookName} • Pg {c.page}
                    </span>
                  ))}
                </div>
              )}

              {/* Message Footer: Audio Playback & Timestamp */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] opacity-80 pt-1">
                <span>{msg.timestamp}</span>

                {msg.role === 'assistant' && (
                  <button
                    onClick={() => speakText(msg.id, msg.content)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold transition border border-emerald-200"
                  >
                    {isPlayingAudio === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                        <span className="text-red-600">{t.actions.stopAudio}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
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
          <div className="flex items-center space-x-2 text-emerald-800 p-3 bg-white rounded-xl shadow-sm border border-emerald-100 w-fit">
            <Sparkles className="w-4 h-4 animate-spin text-emerald-600" />
            <span className="text-xs font-semibold">
              {language === 'te' ? 'గో సంజీవని గ్రంథంలో పరిశీలిస్తున్నాము...' : 'Searching verified Go Sanjeevani pages...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Selected Image Preview before sending */}
      {selectedImage && (
        <div className="px-4 py-2 bg-emerald-50 border-t border-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src={selectedImage} alt="Preview" className="w-10 h-10 object-cover rounded-md border border-emerald-300" />
            <span className="text-xs text-emerald-900 font-semibold">Photograph attached</span>
          </div>
          <button
            onClick={() => setSelectedImage(null)}
            className="text-xs text-red-600 font-bold hover:underline"
          >
            Remove
          </button>
        </div>
      )}

      {/* Input Bar with Voice & Photo Upload */}
      <div className="p-3 bg-white border-t border-gray-200 shadow-md">
        <div className="flex items-center space-x-2">
          {/* Photo Upload Button */}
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
            className="p-3 rounded-full bg-gray-100 text-gray-700 hover:bg-emerald-100 hover:text-emerald-700 transition touch-btn flex items-center justify-center"
            title={t.actions.uploadPhoto}
          >
            <Camera className="w-5 h-5" />
          </button>

          {/* Voice Input Button */}
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`p-3 rounded-full transition touch-btn flex items-center justify-center ${
              isListening
                ? 'bg-red-600 text-white animate-pulse shadow-lg ring-4 ring-red-200'
                : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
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
            className="flex-1 bg-gray-100 text-gray-900 placeholder-gray-500 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={() => handleSendQuery()}
            disabled={loading || (!inputQuery.trim() && !selectedImage)}
            className="p-3 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md touch-btn flex items-center justify-center transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
