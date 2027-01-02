'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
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
  PhoneCall,
  X,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';
import { SAMPLE_CONVERSATION_HISTORY } from '@/lib/data/sample-conversations';
import {
  AuthorizedAnimalContext,
  loadAuthorizedAnimalContext,
} from '@/lib/ai/animal-context';
import { SurabhiAvatar, SurabhiExpression } from './SurabhiAvatar';
import { SurabhiHero } from './SurabhiHero';
import { TimeOfDay, detectLocalTimeOfDay } from './EnvironmentalScene';
import { QuickCareCards } from './QuickCareCards';
import { CattleBodyMap, BodyMapAnimalKind } from './CattleBodyMap';
import { GoVigyanaExplorer } from './GoVigyanaExplorer';
import { ConsultationHistory, SavedChatSession } from './ConsultationHistory';
import { EmergencyCarePanel } from './EmergencyCarePanel';
import { LanguageSelector } from './LanguageSelector';
import { SurabhiVoiceControls } from './SurabhiVoiceControls';
import {
  SurabhiVoiceSessionPanel,
  VoiceSessionStatus,
} from './SurabhiVoiceSessionPanel';

const STORAGE_KEY = 'gomitra_surabhi_chats_v2';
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

/**
 * Splits any trailing inline `📖 Source: ...` lines out of the visible reply body
 * so references stay tucked neatly behind the clickable `ⓘ` icon until requested.
 */
function splitInlineSources(text: string): { body: string; inlineSources: string[] } {
  const inlineSources: string[] = [];
  const lines = text.split('\n');
  const kept: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(?:📖\s*)?(?:\*\*)?Source(?:s)?\s*:/i.test(trimmed)) {
      inlineSources.push(trimmed.replace(/^📖\s*/, '').replace(/^\*\*|\*\*$/g, '').trim());
    } else {
      kept.push(line);
    }
  }
  return {
    body: kept.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
    inlineSources,
  };
}

export function SurabhiAssistant() {
  const { language, setLanguage, t, activeAudioId, playSpeech, stopSpeech } = useApp();
  const searchParams = useSearchParams();
  const router = useRouter();
  const cowIdParam = searchParams.get('cowId') || '';

  const [sessionId, setSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedSessions, setSavedSessions] = useState<SavedChatSession[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showBodyMap, setShowBodyMap] = useState(false);
  const [openSourcesMsgId, setOpenSourcesMsgId] = useState<string | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ackPulse, setAckPulse] = useState(false);

  // Connected animal from My Cows (never generic selector cards on /surabhi)
  const [connectedAnimal, setConnectedAnimal] = useState<AuthorizedAnimalContext | null>(null);
  const [animalLoadState, setAnimalLoadState] = useState<'idle' | 'loading' | 'loaded' | 'not_found'>('idle');

  // Real voice conversation mode state
  const [voiceModeOpen, setVoiceModeOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceSessionStatus>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const messageNodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const lastScrolledKeyRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const welcomeTextareaRef = useRef<HTMLTextAreaElement>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement>(null);
  const requestSeqRef = useRef(0);
  const recognitionRef = useRef<any>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const pendingVoiceSpeakIdRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const stopSpeechRef = useRef(stopSpeech);
  const playSpeechRef = useRef(playSpeech);
  const sendToSurabhiRef = useRef<any>(null);
  const isRecognitionStoppingRef = useRef(false);
  stopSpeechRef.current = stopSpeech;
  playSpeechRef.current = playSpeech;

  const isConversationActive = messages.length > 0 || loading || voiceModeOpen;

  // Release real microphone tracks and abort recognition cleanly
  const releaseMicResources = useCallback(() => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
    } catch {
      recognitionRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      releaseMicResources();
    };
  }, [releaseMicResources]);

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

  // Load saved conversations from localStorage (migrating gracefully if empty)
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

  // Load authorized animal records from offlineDB whenever ?cowId= changes,
  // and immediately isolate the conversation so zero data leaks between animals!
  useEffect(() => {
    let cancelled = false;
    // Cancel any in-flight request, audio, and voice session immediately on animal switch
    requestSeqRef.current += 1;
    stopSpeechRef.current();
    releaseMicResources();
    setVoiceModeOpen(false);
    setVoiceStatus('idle');
    setLiveTranscript('');
    setVoiceError(null);
    setLoading(false);
    setMessages([]);
    setInputQuery('');
    setSelectedImage(null);
    setShowBodyMap(false);
    setSessionId(`chat-${cowIdParam || 'general'}-${Date.now()}`);

    if (!cowIdParam) {
      setConnectedAnimal(null);
      setAnimalLoadState('idle');
      return;
    }

    setAnimalLoadState('loading');
    loadAuthorizedAnimalContext(cowIdParam)
      .then(ctx => {
        if (cancelled) return;
        if (ctx) {
          setConnectedAnimal(ctx);
          setAnimalLoadState('loaded');
        } else {
          setConnectedAnimal(null);
          setAnimalLoadState('not_found');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setConnectedAnimal(null);
        setAnimalLoadState('not_found');
      });

    return () => {
      cancelled = true;
    };
  }, [cowIdParam, releaseMicResources]);

  // Persist active conversation scoped strictly to its animalId (or general if none)
  useEffect(() => {
    const userMsgs = messages.filter(m => m.role === 'user');
    if (userMsgs.length === 0) return;

    const firstPrompt = userMsgs[0].content.slice(0, 52);
    const updatedSession: SavedChatSession = {
      id: sessionId,
      title: firstPrompt,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      animalId: connectedAnimal?.id,
      animalName: connectedAnimal?.name,
      animalKind: connectedAnimal?.gender,
      messages,
    };

    setSavedSessions(prev => {
      const existing = prev.find(s => s.id === sessionId);
      const next = [
        { ...updatedSession, title: existing?.title || updatedSession.title },
        ...prev.filter(s => s.id !== sessionId),
      ].slice(0, 30);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, [messages, sessionId, connectedAnimal?.id, connectedAnimal?.name, connectedAnimal?.gender]);

  // Scroll to the TOP of Surabhi's new reply (rather than jumping to the bottom) so users
  // can read from the very beginning without manually scrolling up.
  useEffect(() => {
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
    if (loading) {
      const key = `loading-${messages.length}`;
      if (lastScrolledKeyRef.current !== key) {
        lastScrolledKeyRef.current = key;
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTo({
            top: chatScrollRef.current.scrollHeight,
            behavior,
          });
        }
      }
      return;
    }

    if (messages.length === 0) {
      lastScrolledKeyRef.current = '';
      return;
    }

    const latest = messages[messages.length - 1];
    if (lastScrolledKeyRef.current === latest.id) return;
    lastScrolledKeyRef.current = latest.id;

    if (latest.role === 'assistant') {
      const raf = requestAnimationFrame(() => {
        const container = chatScrollRef.current;
        const msgEl = messageNodeRefs.current.get(latest.id);
        if (!msgEl) return;

        // 1. Align the top of the new reply inside the scrollable chat container
        if (container) {
          const containerRect = container.getBoundingClientRect();
          const msgRect = msgEl.getBoundingClientRect();
          const targetTop = Math.max(0, container.scrollTop + (msgRect.top - containerRect.top) - 12);
          container.scrollTo({ top: targetTop, behavior });

          // 2. If the outer page viewport is scrolled so the top of the reply isn't comfortably visible,
          // bring the top of the message into the upper portion of the viewport without overshooting.
          const outerTop = containerRect.top;
          if (outerTop < 80 || outerTop > window.innerHeight * 0.55) {
            msgEl.scrollIntoView({ behavior, block: 'start' });
          }
        } else {
          msgEl.scrollIntoView({ behavior, block: 'start' });
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    // For a newly sent user message, show the bottom gently so the user sees it sent.
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior,
      });
    }
  }, [messages, loading, reducedMotion]);

  // Sync voice status when TTS finishes speaking a reply initiated in voice mode
  useEffect(() => {
    if (voiceModeOpen && voiceStatus === 'speaking' && !activeAudioId && pendingVoiceSpeakIdRef.current === null) {
      setVoiceStatus('ready');
    }
    if (activeAudioId && pendingVoiceSpeakIdRef.current === activeAudioId) {
      pendingVoiceSpeakIdRef.current = null;
      if (voiceModeOpen) setVoiceStatus('speaking');
    }
  }, [activeAudioId, voiceModeOpen, voiceStatus]);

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
  const currentExpression: SurabhiExpression =
    voiceStatus === 'listening'
      ? 'listening'
      : loading || voiceStatus === 'understanding'
      ? 'thinking'
      : activeAudioId || voiceStatus === 'speaking'
      ? 'speaking'
      : hasActiveEmergency || voiceStatus === 'error'
      ? 'concerned'
      : ackPulse
      ? 'acknowledged'
      : !isConversationActive
      ? 'welcome'
      : 'idle';

  // Also check CowManager display of species / breed cleanly
  const handleNewChat = useCallback(() => {
    requestSeqRef.current += 1;
    stopSpeechRef.current();
    releaseMicResources();
    setVoiceModeOpen(false);
    setVoiceStatus('idle');
    setLiveTranscript('');
    setVoiceError(null);
    setSessionId(`chat-${connectedAnimal?.id || 'general'}-${Date.now()}`);
    setMessages([]);
    setInputQuery('');
    setSelectedImage(null);
    setShowBodyMap(false);
    setLoading(false);
  }, [releaseMicResources, connectedAnimal?.id]);

  const handleClearAnimalContext = () => {
    router.push('/surabhi');
  };

  const handleLoadSavedSession = (session: SavedChatSession) => {
    requestSeqRef.current += 1;
    stopSpeech();
    releaseMicResources();
    setVoiceModeOpen(false);
    setVoiceStatus('idle');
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

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const sendToSurabhi = useCallback(
    async (
      queryText: string,
      attachedPhoto: string | null,
      appendUserBubble: boolean,
      options?: { speakReply?: boolean }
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
      if (options?.speakReply) setVoiceStatus('understanding');

      try {
        const res = await fetch('/api/surabhi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: cleanQuery,
            language,
            history: currentHistory,
            photoBase64: attachedPhoto || undefined,
            animalContext: connectedAnimal || undefined,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        if (mySeq !== requestSeqRef.current || !isMountedRef.current) return;

        const replyContent = data.content || data.reply || t.surabhi.refusalText;
        const assistantMessage: ChatMessage = {
          id: `ast-${Date.now() + 1}`,
          role: 'assistant',
          content: replyContent,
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

        if (options?.speakReply && !isVoiceMuted) {
          pendingVoiceSpeakIdRef.current = assistantMessage.id;
          setVoiceStatus('speaking');
          playSpeechRef.current(assistantMessage.id, replyContent);
        } else if (options?.speakReply) {
          setVoiceStatus('ready');
        }
      } catch {
        if (mySeq !== requestSeqRef.current || !isMountedRef.current) return;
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
        if (options?.speakReply) {
          setVoiceError('Could not reach Surabhi right now. Please try again or type your message.');
          setVoiceStatus('error');
        }
      } finally {
        if (mySeq === requestSeqRef.current && isMountedRef.current) setLoading(false);
      }
    },
    [connectedAnimal, isVoiceMuted, language, messages, stopSpeech, t.surabhi.networkError, t.surabhi.photoObservationEnquiry, t.surabhi.refusalText]
  );
  sendToSurabhiRef.current = sendToSurabhi;

  // Real microphone activation + live transcript + auto-submit
  // IMPORTANT: Starts SpeechRecognition synchronously inside the click handler (without holding a
  // competing getUserMedia stream lock), preserving browser user-gesture activation and Windows/
  // mobile microphone capture.
  const startVoiceListening = useCallback(() => {
    stopSpeech();
    releaseMicResources();
    isRecognitionStoppingRef.current = false;
    setVoiceModeOpen(true);
    setLiveTranscript('');
    setVoiceError(null);

    if (typeof window === 'undefined') return;

    // Warn honestly on insecure non-localhost HTTP origins (e.g., mobile LAN IP preview)
    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]';
    if (!window.isSecureContext && !isLocalhost) {
      setVoiceError(
        'Browsers require HTTPS (or localhost) to access the microphone. Open https://gomitra-opal.vercel.app on your phone to use voice, or type your question below.'
      );
      setVoiceStatus('error');
      return;
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceError(
        t.surabhi.voiceUnsupported ||
          'Voice recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type your question below.'
      );
      setVoiceStatus('error');
      return;
    }

    setVoiceStatus('requesting');

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognitionRef.current = recognition;

    let finalTranscript = '';
    let latestTranscript = '';
    let errored = false;
    let submitted = false;

    recognition.onstart = () => {
      if (!isMountedRef.current) return;
      setVoiceError(null);
      setVoiceStatus('listening');
    };

    recognition.onresult = (event: any) => {
      if (!isMountedRef.current) return;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript || '';
        if (result.isFinal) finalTranscript += (finalTranscript ? ' ' : '') + piece.trim();
        else interim += (interim ? ' ' : '') + piece.trim();
      }
      latestTranscript = [finalTranscript, interim].filter(Boolean).join(' ').trim();
      setLiveTranscript(latestTranscript);
    };

    recognition.onerror = (event: any) => {
      if (!isMountedRef.current) return;
      const code = event?.error;

      // Ignore abort fired when user cancels or restarts intentionally
      if (code === 'aborted') {
        if (!isRecognitionStoppingRef.current) {
          setVoiceStatus('ready');
        }
        return;
      }

      errored = true;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setVoiceError(
          'Microphone permission was denied or blocked. Click the lock/site icon in your browser address bar, set Microphone to Allow, then tap Start listening again.'
        );
      } else if (code === 'audio-capture') {
        setVoiceError(
          'No working microphone was detected (or another app is using it). Check your microphone connection and system sound settings, or type below.'
        );
      } else if (code === 'network') {
        setVoiceError(
          'Browser speech recognition could not reach the voice service. Check your internet connection or type your question below.'
        );
      } else if (code === 'no-speech') {
        setVoiceError('No speech was heard. Move closer to the microphone and tap Start listening again.');
      } else if (code === 'language-not-supported') {
        setVoiceError(
          'Selected language voice input is not supported on this browser. Try switching to English or typing below.'
        );
      } else {
        setVoiceError(`Voice capture stopped (${code || 'unknown error'}). Please tap Start listening again or type below.`);
      }
      setVoiceStatus('error');
    };

    recognition.onend = () => {
      // Clear ref without aborting (it already ended)
      if (recognitionRef.current === recognition) {
        recognition.onstart = null;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognitionRef.current = null;
      }
      isRecognitionStoppingRef.current = false;

      if (!isMountedRef.current || submitted) return;

      // Use final transcript, falling back to latest interim speech so short utterances
      // or tapping "Stop listening" never silently discard what the user said.
      const confirmed = (finalTranscript.trim() || latestTranscript.trim()).trim();
      if (confirmed) {
        submitted = true;
        setVoiceError(null);
        setLiveTranscript(confirmed);
        sendToSurabhiRef.current?.(confirmed, null, true, { speakReply: true });
      } else if (!errored) {
        setVoiceStatus(prev =>
          prev === 'error' || prev === 'understanding' || prev === 'speaking' ? prev : 'ready'
        );
      }
    };

    try {
      recognition.start();
    } catch (err: any) {
      releaseMicResources();
      setVoiceError(
        err?.name === 'InvalidStateError'
          ? 'Microphone is already finishing a previous session. Please tap Start listening again in a moment.'
          : 'Could not start speech recognition. Check browser permissions or type below.'
      );
      setVoiceStatus('error');
    }
  }, [language, releaseMicResources, stopSpeech, t.surabhi.voiceUnsupported]);

  // Gracefully stop listening so Chrome flushes final results and onend submits the transcript
  const stopVoiceListening = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      isRecognitionStoppingRef.current = true;
      try {
        rec.stop();
        return;
      } catch {
        // Fall through to full release if already stopped
      }
    }
    releaseMicResources();
    setVoiceStatus(prev => (prev === 'listening' || prev === 'requesting' ? 'ready' : prev));
  }, [releaseMicResources]);

  const handleInterruptSpeech = useCallback(() => {
    pendingVoiceSpeakIdRef.current = null;
    stopSpeech();
    setVoiceStatus('ready');
  }, [stopSpeech]);

  const handleReturnToTyping = useCallback(() => {
    pendingVoiceSpeakIdRef.current = null;
    stopSpeech();
    releaseMicResources();
    setVoiceModeOpen(false);
    setVoiceStatus('idle');
    setVoiceError(null);
    setLiveTranscript('');
    setTimeout(() => {
      if (messages.length > 0) composerTextareaRef.current?.focus();
      else welcomeTextareaRef.current?.focus();
    }, 60);
  }, [messages.length, releaseMicResources, stopSpeech]);

  const handleSendQuery = (queryText?: string) => {
    const q = queryText !== undefined ? queryText : inputQuery;
    const img = queryText !== undefined ? null : selectedImage;
    if (!q.trim() && !img) return;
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

  const activeAnimalPromptLabel = connectedAnimal
    ? connectedAnimal.name
    : 'my cow';

  const bodyMapKind: BodyMapAnimalKind = connectedAnimal?.gender || 'cow';

  // Localized sanctuary copy
  const copy =
    language === 'te'
      ? {
          subtitle: 'గోసేవలో మీ సహచరిణి',
          greeting: 'నమస్తే, గో సేవక్!',
          subheading: 'ఈ రోజు మీ గోమాతకు నేను ఎలా సహాయపడగలను?',
          supporting: 'భారతీయ జ్ఞానంలో మూలం. ప్రేమతో మార్గదర్శనం.',
          talk: 'సురభితో మాట్లాడండి',
          listening: 'వింటున్నాను…',
          placeholder: 'మీ ఆవు, ఎద్దు లేదా దూడ గురించి అడగండి…',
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
          listening: 'सुन रही हूँ…',
          placeholder: 'अपनी गाय, बैल या बछड़े के बारे में पूछें…',
          pastChats: 'पिछली बातचीत',
          newChat: 'नई चैट',
        }
      : {
          subtitle: 'Your companion in Go Sevā',
          greeting: 'Namaste, Gau Sevak!',
          subheading: 'How can I help your cattle today?',
          supporting: 'Rooted in Indian knowledge. Guided by care.',
          talk: 'Talk to Surabhi',
          listening: 'Listening…',
          placeholder: connectedAnimal
            ? `Ask Surabhi about ${connectedAnimal.name}…`
            : "Tell me about your cow, bull or calf…",
          pastChats: 'Past chats',
          newChat: 'New chat',
        };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendQuery();
    }
  };

  const renderComposer = (variant: 'welcome' | 'pinned') => {
    const isWelcome = variant === 'welcome';
    return (
      <div
        onClick={() =>
          isWelcome ? welcomeTextareaRef.current?.focus() : composerTextareaRef.current?.focus()
        }
        className={`cursor-text rounded-[26px] bg-[#FFFDF7] border border-[#DFCFAF] focus-within:border-[#244735] focus-within:ring-2 focus-within:ring-[#FFBD38]/45 shadow-[0_6px_22px_-10px_rgba(23,59,41,0.22)] transition flex ${
          isWelcome
            ? 'flex-col sm:flex-row sm:items-center gap-2 px-3 py-2.5 sm:py-2'
            : 'flex-row items-center gap-2 px-2 py-1.5 sm:py-2'
        }`}
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          {isWelcome && (
            <SurabhiAvatar
              expression={currentExpression}
              size="md"
              reducedMotion={reducedMotion}
            />
          )}

          <textarea
            ref={isWelcome ? welcomeTextareaRef : composerTextareaRef}
            rows={1}
            value={inputQuery}
            onChange={e => {
              setInputQuery(e.target.value);
              e.target.style.height = 'auto';
              const nextH = Math.min(e.target.scrollHeight, 120);
              e.target.style.height = `${nextH}px`;
              e.target.style.overflowY = e.target.scrollHeight > 120 ? 'auto' : 'hidden';
            }}
            onKeyDown={handleComposerKeyDown}
            placeholder={voiceStatus === 'listening' ? copy.listening : copy.placeholder}
            aria-label={copy.placeholder}
            className="flex-1 min-w-0 resize-none bg-transparent px-1 py-2 text-sm sm:text-[15px] text-[#173B29] placeholder-[#5F6E60] focus:outline-none leading-snug max-h-[120px] overflow-hidden"
          />
        </div>

        <div
          className={`flex items-center gap-1.5 flex-shrink-0 ${
            isWelcome ? 'justify-end sm:justify-start border-t border-[#F0E5CE] sm:border-t-0 pt-2 sm:pt-0' : ''
          }`}
        >
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            title={t.actions.uploadPhoto}
            aria-label={t.actions.uploadPhoto}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF3DA] hover:bg-[#FFBD38]/45 text-[#B96839] flex items-center justify-center transition"
          >
            <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              if (voiceStatus === 'listening' || voiceStatus === 'requesting') {
                stopVoiceListening();
              } else {
                startVoiceListening();
              }
            }}
            title={voiceStatus === 'listening' ? copy.listening : t.actions.voiceInput}
            aria-label={t.actions.voiceInput}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition ${
              voiceStatus === 'listening'
                ? 'bg-[#B43D2C] text-white ring-4 ring-red-200 animate-pulse'
                : 'bg-[#DCE8CF] hover:bg-[#C6DDB1] text-[#173B29]'
            }`}
          >
            {voiceStatus === 'listening' ? (
              <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              handleSendQuery();
            }}
            disabled={loading || (!inputQuery.trim() && !selectedImage)}
            title={t.surabhi.sendTooltip}
            aria-label={t.surabhi.sendTooltip}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#244735] hover:bg-[#173B29] disabled:opacity-40 text-[#FFF8E8] flex items-center justify-center shadow-sm transition active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[calc(100dvh-4rem)] w-full bg-[#FFF8E8] px-3 sm:px-5 lg:px-6 pt-2.5 pb-20 md:pb-5">
      {/* Shared hidden photo file input */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handlePhotoSelect}
        className="hidden"
      />

      <div className="max-w-[1280px] mx-auto space-y-3">
        {/* Top Sanctuary Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <SurabhiAvatar expression={currentExpression} size="sm" reducedMotion={reducedMotion} />
            <div className="flex items-baseline gap-2 flex-nowrap">
              <span className="font-serif text-xl sm:text-2xl text-[#173B29] leading-none whitespace-nowrap">
                Surabhi
              </span>
              <span className="hidden md:inline h-4 w-px bg-[#D7C6A5]" aria-hidden="true" />
              <span className="hidden md:inline text-sm text-[#4F6152] whitespace-nowrap">
                {copy.subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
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
              aria-label={copy.pastChats}
              title={copy.pastChats}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#FFFDF7] hover:bg-[#F5EBD4] border border-[#E2D4B7] text-[#173B29] text-xs font-bold shadow-xs transition"
            >
              <History className="w-3.5 h-3.5 text-[#244735]" />
              <span className="hidden sm:inline">{copy.pastChats}</span>
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              aria-label={copy.newChat}
              title={copy.newChat}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#FFBD38] hover:bg-[#F2AE25] text-[#173B29] text-xs font-bold shadow-sm transition active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">{copy.newChat}</span>
            </button>
          </div>
        </div>

        {/* Connected Animal Context Bar (only when opened from My Cows via ?cowId=) */}
        {connectedAnimal && (
          <div
            role="status"
            aria-label="Connected animal context"
            className="rounded-2xl bg-[#DCE8CF]/75 border border-[#B5CE9B] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {connectedAnimal.photo_url ? (
                <img
                  src={connectedAnimal.photo_url}
                  alt={connectedAnimal.name}
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#244735]/30 flex-shrink-0"
                />
              ) : (
                <span className="w-9 h-9 rounded-full bg-[#244735] text-[#FFBD38] text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {connectedAnimal.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <div className="font-subheading text-sm text-[#173B29] leading-tight truncate">
                  Talking about {connectedAnimal.name} ·{' '}
                  {connectedAnimal.breed.charAt(0).toUpperCase() + connectedAnimal.breed.slice(1)}
                </div>
                <div className="text-[11px] text-[#3B5242] truncate">
                  {connectedAnimal.recentHealthRecords.length > 0
                    ? `${connectedAnimal.recentHealthRecords.length} past record(s) loaded`
                    : 'No past health incidents on file'}
                  {typeof connectedAnimal.age_years === 'number'
                    ? ` · ${connectedAnimal.age_years} yrs`
                    : ''}
                  {connectedAnimal.tag_number ? ` · ${connectedAnimal.tag_number}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/cows"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFDF7] hover:bg-[#FFF8E8] border border-[#B5CE9B] text-[#173B29] text-xs font-bold transition"
              >
                <span>View profile</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={handleClearAnimalContext}
                title="Switch to general conversation"
                aria-label="Clear animal context"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDF7] hover:bg-[#FCECE9] border border-[#DFCFAF] text-[#5B3B2B] hover:text-[#B43D2C] text-xs font-bold transition"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>
          </div>
        )}

        {animalLoadState === 'not_found' && (
          <div className="rounded-2xl bg-[#FFF3E6] border border-[#E2B4AA] px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[#6E1F14]">
            <span>We could not find an authorised profile for that animal. Showing a general Surabhi conversation instead.</span>
            <button
              type="button"
              onClick={handleClearAnimalContext}
              className="font-bold underline flex-shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dynamic Gośālā Hero Section (smoothly compacts once conversation/voice starts) */}
        <SurabhiHero
          timeOfDay={timeOfDay}
          onCycleTimeOfDay={cycleTimeOfDay}
          expression={currentExpression}
          isVoiceActive={voiceStatus === 'listening' || voiceStatus === 'requesting'}
          onTalkToSurabhi={() => {
            if (voiceStatus === 'listening' || voiceStatus === 'requesting') {
              stopVoiceListening();
            } else {
              startVoiceListening();
            }
          }}
          compact={isConversationActive}
          isEmergency={hasActiveEmergency}
          reducedMotion={reducedMotion}
          greetingHeading={copy.greeting}
          subheading={copy.subheading}
          supportingLine={copy.supporting}
          talkLabel={copy.talk}
          listeningLabel={copy.listening}
        />

        {/* Main 2-Column Sanctuary Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT MAIN COLUMN: Single Functional Welcome Input + Cards (Landing) OR Spacious Chat + Pinned Composer (Active) */}
          <div className="lg:col-span-8 flex flex-col gap-3 min-w-0">
            {!isConversationActive ? (
              <div className="space-y-3">
                {/* Single Immediately Typeable Welcome Chat Input (replaces static bubble & duplicate bottom bar) */}
                {renderComposer('welcome')}

                {/* 4 Upgraded Quick-Action Cards */}
                <QuickCareCards
                  onSelectCard={prompt => handleSendQuery(prompt)}
                  animalContextLabel={activeAnimalPromptLabel}
                />

                {/* Compact Starter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(connectedAnimal
                    ? [
                        `What do you know about ${connectedAnimal.name}?`,
                        ...CONTEXTUAL_SUGGESTIONS.slice(0, 3),
                      ]
                    : CONTEXTUAL_SUGGESTIONS
                  ).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSendQuery(s)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DCE8CF]/55 hover:bg-[#DCE8CF] border border-[#C6D9B2] text-[#173B29] text-xs font-bold transition"
                    >
                      <Sparkles className="w-3 h-3 text-[#244735]" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>

                {/* Attached Image Preview on Landing */}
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
              </div>
            ) : (
              /* Active Conversation View */
              <>
                {voiceModeOpen && (
                  <SurabhiVoiceSessionPanel
                    status={voiceStatus}
                    liveTranscript={liveTranscript}
                    errorMessage={voiceError}
                    isMuted={isVoiceMuted}
                    animalName={connectedAnimal?.name}
                    reducedMotion={reducedMotion}
                    onStartListening={startVoiceListening}
                    onStopListening={stopVoiceListening}
                    onToggleMute={() => setIsVoiceMuted(prev => !prev)}
                    onInterruptSpeech={handleInterruptSpeech}
                    onReturnToTyping={handleReturnToTyping}
                  />
                )}

                {messages.length > 0 && (
                  <div
                    ref={chatScrollRef}
                    className="rounded-[24px] bg-[#FFFDF7] border border-[#E6D6B8] p-4 sm:p-5 space-y-4 max-h-[62dvh] overflow-y-auto scroll-smooth shadow-[0_8px_26px_-14px_rgba(23,59,41,0.18)]"
                  >
                    {messages.map(msg => (
                      <div
                        key={msg.id}
                        ref={el => {
                          if (el) messageNodeRefs.current.set(msg.id, el);
                          else messageNodeRefs.current.delete(msg.id);
                        }}
                        className={`flex items-start gap-2.5 scroll-mt-24 ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        } ${
                          msg.role === 'assistant' && !reducedMotion ? 'surabhi-reply-enter' : ''
                        }`}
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
                                animalLabel={connectedAnimal?.name}
                              />
                            </div>
                          )}

                          {(() => {
                            const { body, inlineSources } =
                              msg.role === 'assistant'
                                ? splitInlineSources(msg.content)
                                : { body: msg.content, inlineSources: [] };
                            const dedupCitations =
                              msg.citations && msg.citations.length > 0
                                ? Array.from(
                                    new Map(
                                      msg.citations.map((c: any) => [
                                        `${c.bookName}|${c.sectionCode || ''}|${c.url || ''}`,
                                        c,
                                      ])
                                    ).values()
                                  )
                                : [];
                            const hasRefs =
                              msg.role === 'assistant' &&
                              !msg.isError &&
                              (dedupCitations.length > 0 || inlineSources.length > 0);
                            const isSourcesOpen = openSourcesMsgId === msg.id;

                            return (
                              <>
                                <FormattedMessageBody text={body} />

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

                                {hasRefs && isSourcesOpen && (
                                  <div
                                    id={`sources-panel-${msg.id}`}
                                    role="region"
                                    aria-label="Sources and references"
                                    className="mt-3 pt-2.5 border-t border-[#E6D6B8] rounded-xl bg-[#FAF4E4]/75 p-2.5 space-y-2 surabhi-reply-enter"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-bold text-[#244735] inline-flex items-center gap-1">
                                        <BookOpen className="w-3.5 h-3.5 text-[#B96839]" />
                                        Sources &amp; references
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setOpenSourcesMsgId(null)}
                                        aria-label="Close sources"
                                        className="p-0.5 rounded-full text-[#647366] hover:text-[#173B29] hover:bg-[#DCE8CF]/60"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    {inlineSources.length > 0 && (
                                      <div className="space-y-1 text-[11px] text-[#4F6152]">
                                        {inlineSources.map((srcLine, sIdx) => (
                                          <p key={sIdx} className="leading-snug">
                                            {srcLine}
                                          </p>
                                        ))}
                                      </div>
                                    )}

                                    {dedupCitations.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 items-center">
                                        {dedupCitations.map((c: any, idx: number) => {
                                          const pagePart =
                                            typeof c.page === 'number' && c.page > 0 && !c.url?.startsWith('http')
                                              ? ` · p. ${c.page}`
                                              : typeof c.page === 'number' &&
                                                c.page > 0 &&
                                                c.url &&
                                                new RegExp(`#page=${c.page}\\b`, 'i').test(c.url)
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
                                  </div>
                                )}

                                <div className="mt-2.5 flex items-center justify-between gap-2 pt-1 text-[11px]">
                                  <span className={msg.role === 'user' ? 'text-[#DCE8CF]' : 'text-[#647366]'}>
                                    {msg.timestamp}
                                  </span>
                                  {msg.role === 'assistant' && !msg.isError && (
                                    <div className="inline-flex items-center gap-1.5">
                                      <SurabhiVoiceControls
                                        messageId={msg.id}
                                        content={body}
                                        isActive={activeAudioId === msg.id}
                                        onPlayToggle={playSpeech}
                                        listenLabel={t.actions.audioListen}
                                        stopLabel={t.actions.stopAudio}
                                      />
                                      {hasRefs && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setOpenSourcesMsgId(prev => (prev === msg.id ? null : msg.id))
                                          }
                                          aria-expanded={isSourcesOpen}
                                          aria-controls={`sources-panel-${msg.id}`}
                                          aria-label={isSourcesOpen ? 'Hide sources' : 'View sources'}
                                          title={isSourcesOpen ? 'Hide sources' : 'View sources & references'}
                                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center border transition ${
                                            isSourcesOpen
                                              ? 'bg-[#244735] text-[#FFF8E8] border-[#244735]'
                                              : 'bg-[#FFF3DA]/80 hover:bg-[#DCE8CF] text-[#244735] border-[#DFCFAF]'
                                          }`}
                                        >
                                          <Info className="w-3.5 h-3.5" strokeWidth={2} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </>
                            );
                          })()}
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
                          <span>Surabhi is checking verified references…</span>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                )}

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

                {/* Active Pinned Chat Composer */}
                <div className="sticky bottom-2 z-20">{renderComposer('pinned')}</div>
              </>
            )}
          </div>

          {/* RIGHT COMPANION COLUMN: Go Vigyāna + Body Map + Emergency Vet (NO generic Animal Selector!) */}
          <div className="lg:col-span-4 space-y-3 min-w-0">
            <GoVigyanaExplorer onExploreTopic={q => handleSendQuery(q)} />

            {showBodyMap ? (
              <CattleBodyMap
                animalKind={bodyMapKind}
                animalSex={
                  connectedAnimal?.gender === 'bull'
                    ? 'male'
                    : connectedAnimal
                    ? 'female'
                    : 'unknown'
                }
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
                className="w-full rounded-[20px] bg-[#DCE8CF]/65 hover:bg-[#DCE8CF] border border-[#BBD4A2] px-4 py-2.5 flex items-center justify-between gap-2 text-left transition shadow-xs"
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
                      Interactive {bodyMapKind} body map
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#244735] flex-shrink-0">Open →</span>
              </button>
            )}

            {/* Calm Emergency Vet Access Card */}
            <a
              href="tel:1962"
              className="w-full rounded-[20px] bg-[#FFF4EE] hover:bg-[#FCE8DC] border border-[#E6B8A2] px-4 py-2.5 flex items-center justify-between gap-2 transition shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#B43D2C] text-white flex items-center justify-center flex-shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-subheading text-sm text-[#6E1F14] leading-tight">
                    Emergency Vet · 1962
                  </div>
                  <div className="text-[11px] text-[#7A3F2E] truncate">
                    Mobile veterinary helpline (24×7)
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#B43D2C] flex-shrink-0">Call →</span>
            </a>
          </div>
        </div>
      </div>

      {/* Scoped Consultation History Drawer */}
      <ConsultationHistory
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        activeSessionId={sessionId}
        activeAnimalId={connectedAnimal?.id}
        activeAnimalName={connectedAnimal?.name}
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
