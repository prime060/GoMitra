'use client';

import React from 'react';
import { Mic, Volume2, VolumeX, Square, Keyboard, AlertCircle } from 'lucide-react';
import { SurabhiAvatar, SurabhiExpression } from './SurabhiAvatar';

export type VoiceSessionStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'understanding'
  | 'speaking'
  | 'ready'
  | 'error';

interface SurabhiVoiceSessionPanelProps {
  status: VoiceSessionStatus;
  liveTranscript: string;
  errorMessage: string | null;
  isMuted: boolean;
  animalName?: string;
  reducedMotion: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onToggleMute: () => void;
  onInterruptSpeech: () => void;
  onReturnToTyping: () => void;
}

const STATUS_LABEL: Record<VoiceSessionStatus, string> = {
  idle: 'Tap to speak with Surabhi',
  requesting: 'Requesting microphone permission…',
  listening: 'Listening…',
  understanding: 'Understanding…',
  speaking: 'Speaking…',
  ready: 'Tap to speak again',
  error: 'Voice unavailable',
};

/**
 * Calm, honest voice interaction panel shown directly inside the active Surabhi chat view.
 * Never simulates listening when the microphone is denied, inactive, or unsupported.
 */
export function SurabhiVoiceSessionPanel({
  status,
  liveTranscript,
  errorMessage,
  isMuted,
  animalName,
  reducedMotion,
  onStartListening,
  onStopListening,
  onToggleMute,
  onInterruptSpeech,
  onReturnToTyping,
}: SurabhiVoiceSessionPanelProps) {
  const expression: SurabhiExpression =
    status === 'listening'
      ? 'listening'
      : status === 'understanding'
      ? 'thinking'
      : status === 'speaking'
      ? 'speaking'
      : status === 'error'
      ? 'concerned'
      : 'welcome';

  return (
    <div
      role="region"
      aria-label="Surabhi voice conversation"
      className="rounded-[24px] bg-gradient-to-b from-[#FFFDF7] to-[#FFF6E3] border border-[#E6D6B8] p-4 sm:p-5 shadow-[0_10px_28px_-14px_rgba(23,59,41,0.22)] flex flex-col items-center text-center gap-3"
    >
      <div className="w-full flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCE8CF]/75 text-[#173B29] text-[11px] font-bold">
          <span
            className={`w-2 h-2 rounded-full ${
              status === 'listening'
                ? 'bg-[#FFBD38] animate-ping'
                : status === 'speaking' || status === 'understanding'
                ? 'bg-[#244735] animate-pulse'
                : status === 'error'
                ? 'bg-[#B43D2C]'
                : 'bg-[#647366]'
            }`}
          />
          <span>{STATUS_LABEL[status]}</span>
        </span>

        <button
          type="button"
          onClick={onReturnToTyping}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF7] hover:bg-[#F5EBD4] border border-[#E2D4B7] text-[#173B29] text-[11px] font-bold transition"
        >
          <Keyboard className="w-3.5 h-3.5 text-[#244735]" />
          <span>Return to typing</span>
        </button>
      </div>

      <SurabhiAvatar expression={expression} size="lg" reducedMotion={reducedMotion} />

      <div className="max-w-md space-y-1">
        <p className="font-subheading text-base text-[#173B29]">
          {status === 'listening'
            ? animalName
              ? `Tell me about ${animalName}…`
              : 'Go ahead, I am listening…'
            : status === 'understanding'
            ? 'Checking verified guidance…'
            : status === 'speaking'
            ? 'Reading aloud — tap Interrupt to stop'
            : status === 'error'
            ? 'Microphone is not active'
            : animalName
            ? `Ready to hear more about ${animalName}`
            : 'Ready when you want to speak again'}
        </p>

        {liveTranscript && (
          <p className="px-3.5 py-2 rounded-2xl bg-[#FFFDF7] border border-[#E7D8B8] text-xs sm:text-sm text-[#173B29] italic">
            “{liveTranscript}”
          </p>
        )}

        {errorMessage && (
          <div className="inline-flex items-start gap-2 text-left px-3.5 py-2.5 rounded-2xl bg-[#FCECE9] border border-[#E2B4AA] text-xs text-[#6E1F14]">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#B43D2C]" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Accurate Voice Session Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {status === 'listening' || status === 'requesting' ? (
          <button
            type="button"
            onClick={onStopListening}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B43D2C] hover:bg-[#963122] text-white text-xs font-bold shadow-sm transition active:scale-95"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Stop listening</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartListening}
            disabled={status === 'understanding'}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#244735] hover:bg-[#173B29] disabled:opacity-45 text-[#FFF8E8] text-xs font-bold shadow-sm transition active:scale-95"
          >
            <Mic className="w-4 h-4 text-[#FFBD38]" />
            <span>{status === 'ready' ? 'Tap to speak again' : 'Start listening'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition ${
            isMuted
              ? 'bg-[#FFF0D6] border-[#D9822B] text-[#8F4D1E]'
              : 'bg-[#FFFDF7] border-[#E2D4B7] text-[#173B29] hover:bg-[#F5EBD4]'
          }`}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#244735]" />}
          <span>{isMuted ? 'Reply muted' : 'Read replies aloud'}</span>
        </button>

        {status === 'speaking' && (
          <button
            type="button"
            onClick={onInterruptSpeech}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFBD38] hover:bg-[#F2AE25] text-[#173B29] text-xs font-bold shadow-xs transition active:scale-95"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>Interrupt speech</span>
          </button>
        )}
      </div>
    </div>
  );
}
