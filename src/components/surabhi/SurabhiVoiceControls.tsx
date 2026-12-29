'use client';

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface SurabhiVoiceControlsProps {
  messageId: string;
  content: string;
  isActive: boolean;
  onPlayToggle: (id: string, text: string) => void;
  listenLabel: string;
  stopLabel: string;
}

/**
 * Synchronised TTS readout toggle button paired with SurabhiAvatar speaking state.
 */
export function SurabhiVoiceControls({
  messageId,
  content,
  isActive,
  onPlayToggle,
  listenLabel,
  stopLabel,
}: SurabhiVoiceControlsProps) {
  return (
    <button
      type="button"
      onClick={() => onPlayToggle(messageId, content)}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition ${
        isActive
          ? 'bg-[#244735] text-[#FFF8E8] border-[#173B29]'
          : 'bg-[#FFF3DA] hover:bg-[#FFBD38]/40 text-[#244735] border-[#E5D2AE]'
      }`}
    >
      {isActive ? (
        <>
          <VolumeX className="w-3.5 h-3.5 text-[#FFBD38]" />
          <span>{stopLabel}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-[#B96839]" />
          <span>{listenLabel}</span>
        </>
      )}
    </button>
  );
}
