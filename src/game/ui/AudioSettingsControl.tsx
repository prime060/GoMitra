'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AudioChannel, AudioManager } from '../engine3d/AudioManager';

interface SliderDef {
  channel: AudioChannel;
  label: string;
}

const SLIDERS: SliderDef[] = [
  { channel: 'master', label: 'Master Volume' },
  { channel: 'music', label: 'Music (Bansuri)' },
  { channel: 'ambience', label: 'Environmental Sounds' },
  { channel: 'action', label: 'Action Effects' },
];

export function AudioSettingsControl() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState(() => AudioManager.getPreferences());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (open && ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const handleToggleOpen = () => {
    void AudioManager.unlock();
    void AudioManager.play('ui_click', { channel: 'ui', cooldownMs: 80, gain: 0.7 });
    setOpen(prev => !prev);
  };

  const handleToggleMute = () => {
    const next = !prefs.muted;
    AudioManager.setMuted(next);
    setPrefs(AudioManager.getPreferences());
  };

  const handleSlide = (channel: AudioChannel, val: number) => {
    void AudioManager.unlock();
    AudioManager.setVolume(channel, val);
    setPrefs(AudioManager.getPreferences());
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={handleToggleOpen}
        title="Audio settings"
        aria-label="Audio settings"
        className={`min-h-[36px] sm:min-h-[40px] px-2 sm:px-2.5 rounded-2xl backdrop-blur-md border text-[#382820] inline-flex items-center justify-center shadow-card transition ${
          prefs.muted
            ? 'bg-[#FDEDEC]/95 border-[#F5B7B1]'
            : open
              ? 'bg-[#FFBC4C] border-[#614337]'
              : 'bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border-[#C8A46D]'
        }`}
      >
        {prefs.muted ? (
          <VolumeX className="w-4 h-4 text-[#922B21]" />
        ) : (
          <Volume2 className="w-4 h-4 text-[#2F6B3F]" />
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-72 bg-[#FDF8EE] border-2 border-[#C8A46D] rounded-2xl shadow-2xl p-4 space-y-3.5 text-[#382820] z-50"
          onPointerDown={e => e.stopPropagation()}
          onWheel={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2">
            <span className="text-xs font-bold text-[#614337]">Audio Mixer</span>
            <button
              type="button"
              onClick={handleToggleMute}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border whitespace-nowrap flex-shrink-0 transition ${
                prefs.muted
                  ? 'bg-[#922B21] text-white border-[#922B21]'
                  : 'bg-[#EAF3DF] text-[#2F6B3F] border-[#81AE46]/50 hover:bg-[#DCEBD0]'
              }`}
            >
              {prefs.muted ? 'Unmute All' : 'Mute All'}
            </button>
          </div>

          <div className="space-y-3">
            {SLIDERS.map(s => {
              const pct = Math.round(prefs.gains[s.channel] * 100);
              return (
                <div key={s.channel} className="space-y-1">
                  <div className="flex justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[#4A3528] whitespace-nowrap">{s.label}</span>
                    <span className="font-mono text-[#79513A]">{pct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    onChange={e => handleSlide(s.channel, Number(e.target.value) / 100)}
                    className="w-full accent-[#2F6B3F] cursor-pointer h-1.5"
                  />
                </div>
              );
            })}
          </div>

          <p className="text-[10px] text-[#79513A] leading-snug">
            Original bansuri music plays in Gokulam; Forest &amp; Marketplace feature spatial nature &amp; village ambience.
          </p>
        </div>
      )}
    </div>
  );
}
