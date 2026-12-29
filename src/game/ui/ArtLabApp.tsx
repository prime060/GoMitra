'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2, RotateCcw, Sparkles, X } from 'lucide-react';
import { ArtLabMetrics, ArtLabPrompt, ArtLabScene } from '../artlab/ArtLabScene';
import { AudioSettingsControl } from './AudioSettingsControl';

export default function ArtLabApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ArtLabScene | null>(null);
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState<ArtLabPrompt | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [roofs, setRoofs] = useState(true);
  const [inspectAnimal, setInspectAnimal] = useState<'cow' | 'bullock' | null>(null);
  const [metrics, setMetrics] = useState<ArtLabMetrics>({
    fps: 60,
    frameMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    isDefaultCam: true,
    zoomPct: 100,
  });

  useEffect(() => {
    if (!containerRef.current || sceneRef.current) return;
    const sc = new ArtLabScene(containerRef.current, {
      onReady: () => setReady(true),
      onPrompt: p => setPrompt(p),
      onActionFeedback: txt => {
        setFeedback(txt);
        window.setTimeout(() => setFeedback(prev => (prev === txt ? null : prev)), 3200);
      },
      onMetrics: m => setMetrics(m),
      onInspectAnimal: k => setInspectAnimal(k),
    });
    sceneRef.current = sc;
    return () => {
      sc.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#e8dfc5]">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {!ready && (
        <div className="fixed inset-0 z-40 bg-[#FDF8EE] flex flex-col items-center justify-center gap-3 text-[#382820]">
          <Loader2 className="w-8 h-8 text-[#C86428] animate-spin" />
          <h2 className="font-serif text-2xl">HD-2D Art Benchmark V2</h2>
          <p className="text-xs text-[#79513A]">Painting terrain PBR maps, fractal Banyan &amp; Dravidian Mandir…</p>
        </div>
      )}

      {/* Top HUD */}
      <div className="fixed top-3 left-3 right-3 z-30 pointer-events-none flex flex-wrap sm:flex-nowrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 flex-wrap">
          <Link
            href="/gokul"
            className="min-h-[38px] px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#FFBC4C] border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C86428]" />
            <span>Back to Gokulam</span>
          </Link>
          <div className="min-h-[38px] px-3 rounded-2xl bg-[#FFFAED]/95 border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-2 shadow-card">
            <Sparkles className="w-3.5 h-3.5 text-[#2F6B3F]" />
            <span>Art Lab V2 • 40×40m Benchmark</span>
            <span className="hidden md:inline text-[#C8A46D]">|</span>
            <span className="hidden md:inline font-mono text-[11px] text-[#79513A]">
              {metrics.fps} FPS · {metrics.frameMs}ms · {metrics.drawCalls} dc
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => sceneRef.current?.resetCamera()}
            title={`Reset cinematic camera (R) • Zoom ${metrics.zoomPct}%`}
            className={`min-h-[38px] px-2.5 sm:px-3 rounded-2xl border text-xs font-bold inline-flex items-center gap-1.5 shadow-card transition ${
              metrics.isDefaultCam
                ? 'bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border-[#C8A46D] text-[#382820]'
                : 'bg-[#FFBC4C] hover:bg-[#FFB033] border-[#614337] text-[#382820]'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-[#C86428]" />
            <span className="hidden lg:inline">Reset View</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !roofs;
              setRoofs(next);
              sceneRef.current?.setRoofsVisible(next);
            }}
            title="Toggle Goshala roof"
            className="min-h-[38px] px-2.5 sm:px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card"
          >
            {roofs ? <Eye className="w-4 h-4 text-[#79513A]" /> : <EyeOff className="w-4 h-4 text-[#C86428]" />}
            <span className="hidden lg:inline">Roofs</span>
          </button>
          <AudioSettingsControl />
        </div>
      </div>

      {/* Compact Non-Blocking Side Inspection Panel for Cattle */}
      {inspectAnimal && (
        <div className="fixed right-3 top-16 z-30 w-72 bg-[#FDF8EE] border-2 border-[#C8A46D] rounded-3xl shadow-2xl p-4 space-y-2.5 text-[#382820]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#382820]">{inspectAnimal === 'cow' ? 'Gauri — Gir Cow' : 'Nandi — Kangayam Bullock'}</h3>
              <p className="text-[11px] text-[#5C3B28]">
                {inspectAnimal === 'cow' ? 'Gujarat lineage • Lactating' : 'Tamil Nadu lineage • Working Bullock'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectAnimal(null)}
              className="p-1 rounded-lg bg-[#F5E1BA] hover:bg-[#FFBC4C]"
              aria-label="Close card"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-[#FFFAED] p-2.5 rounded-xl border border-[#E9D4AE]">
            <span>Health: <b>92%</b></span>
            <span>Hydration: <b>78%</b></span>
            <span>Nutrition: <b>85%</b></span>
            <span>Bond: <b>{inspectAnimal === 'cow' ? '64%' : '58%'}</b></span>
          </div>
          <p className="text-[10px] text-[#5C3B28] leading-snug">
            Benchmark preview card — does not overwrite your live Gokulam herd stats.
          </p>
        </div>
      )}

      {/* Action Feedback Toast (positioned top-left clear of right-side inspection card) */}
      {feedback && (
        <div className="fixed top-16 left-3 z-40 px-4 py-2 rounded-2xl bg-[#2F6B3F] text-[#FFFAED] text-xs font-bold shadow-xl border border-[#81AE46] max-w-[62vw]">
          {feedback}
        </div>
      )}

      {/* Bottom Prompt + Hints */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none">
        {prompt && (
          <button
            type="button"
            onClick={() => sceneRef.current?.interactNow()}
            className="pointer-events-auto px-5 py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] border-2 border-[#614337] text-[#382820] text-xs sm:text-sm font-bold shadow-xl flex items-center gap-2 transition"
          >
            <span className="px-1.5 py-0.5 rounded bg-[#614337] text-[#FFFAED] font-mono text-[11px]">E</span>
            <span>{prompt.label}</span>
            <span className="hidden sm:inline text-[#614337] font-normal">— {prompt.sublabel}</span>
          </button>
        )}
        <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#382820]/75 backdrop-blur-sm text-[#FFFAED] text-[11px] whitespace-nowrap">
          <span>WASD: Walk</span>
          <span>•</span>
          <span>Shift: Run</span>
          <span>•</span>
          <span>Drag: Orbit</span>
          <span>•</span>
          <span>Scroll: Zoom (±20%)</span>
          <span>•</span>
          <span>R: Reset</span>
          <span>•</span>
          <span>E: Interact</span>
        </div>
      </div>
    </div>
  );
}
