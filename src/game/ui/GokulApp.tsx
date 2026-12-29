'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Coins,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Map as MapIcon,
  Pause,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  ActiveInteractionPrompt,
  DevataId,
  GokulMapId,
  GokulSaveStateV1,
  StarterBullockBreedId,
  StarterCowBreedId,
} from '../types/gokul';
import {
  DEVATA_OPTIONS,
  STARTER_BULLOCK_BREEDS,
  STARTER_COW_BREEDS,
} from '../data/breeds';
import {
  clearGokulSave,
  createInitialGokulSave,
  loadGokulSave,
  persistGokulSave,
} from '../services/save-service';
import {
  applyJeevamrita,
  buyItem,
  collectDung,
  collectGomutra,
  collectMilk,
  craftRecipe,
  drawWellWater,
  feedAnimal,
  gatherForestResources,
  groomAnimal,
  harvestPlot,
  performMandirPuja,
  plantCrop,
  sellItem,
  SimResult,
  trainBullock,
  upgradeToLevel2,
  waterAnimal,
  waterPlot,
} from '../systems/simulation';
import { GokulMultiMapWorld } from '../engine3d/GokulMultiMapWorld';
import type { ActiveSpeechBubble } from '../engine3d/MarketNpcController';
import {
  PLAYER_ACTION_LABELS,
  PlayerActionState,
} from '../engine3d/PlayerAnimationController';
import { AudioManager } from '../engine3d/AudioManager';
import { AudioSettingsControl } from './AudioSettingsControl';
import {
  GraphicsPresetId,
  loadGraphicsPreset,
  saveGraphicsPreset,
} from '../engine3d/GraphicsConfig';
import {
  MAP_LABELS,
  MAP_ROUTES,
  MapGateDefinition,
  WorldManager,
} from '../engine3d/WorldManager';
import { GokulModalState, GokulPanels } from './GokulPanels';

function formatClock(totalMinutes: number): string {
  const m = Math.floor(totalMinutes) % 1440;
  const hh24 = Math.floor(m / 60);
  const mm = m % 60;
  const ampm = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${hh12}:${String(mm).padStart(2, '0')} ${ampm}`;
}

export interface GokulAppProps {
  mapId?: GokulMapId;
}

export default function GokulApp({ mapId = 'gokulam' }: GokulAppProps) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [save, setSave] = useState<GokulSaveStateV1 | null>(null);
  const [prompt, setPrompt] = useState<ActiveInteractionPrompt | null>(null);
  const [pendingGate, setPendingGate] = useState<MapGateDefinition | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [modal, setModal] = useState<GokulModalState>({ type: 'none' });
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [gameClockMins, setGameClockMins] = useState(420);
  const [loadingText, setLoadingText] = useState(`Entering ${MAP_LABELS[mapId]}…`);
  const [loadingRatio, setLoadingRatio] = useState(0.05);
  const [worldReady, setWorldReady] = useState(false);
  const [worldError, setWorldError] = useState<string | null>(null);
  const [roofsVisible, setRoofsVisible] = useState(true);
  const [camInfo, setCamInfo] = useState({ isDefault: true, zoomPct: 100 });
  const [speechBubble, setSpeechBubble] = useState<ActiveSpeechBubble | null>(null);
  const [playerAction, setPlayerAction] = useState<PlayerActionState>('idle');
  const [graphicsPreset, setGraphicsPreset] = useState<GraphicsPresetId>(() => loadGraphicsPreset());

  // Onboarding draft choices
  const [playerName, setPlayerName] = useState('');
  const [gokulName, setGokulName] = useState('');
  const [cowBreed, setCowBreed] = useState<StarterCowBreedId>('gir_cow');
  const [bullockBreed, setBullockBreed] = useState<StarterBullockBreedId>('kangayam_bullock');
  const [devataId, setDevataId] = useState<DevataId>('ganesha');

  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<GokulMultiMapWorld | null>(null);
  const saveRef = useRef<GokulSaveStateV1 | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  saveRef.current = save;

  const showToast = useCallback((text: string, ok = true) => {
    setToast({ text, ok });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const commitResult = useCallback(
    (res: SimResult) => {
      setSave(res.save);
      saveRef.current = res.save;
      persistGokulSave(res.save);
      worldRef.current?.updateSaveSnapshot(res.save);
      showToast(res.message, res.ok);
    },
    [showToast]
  );

  // Load existing save on mount
  useEffect(() => {
    const existing = loadGokulSave();
    if (existing) {
      setSave(existing);
      setGameClockMins(existing.gameTimeMinutes);
    }
    setHydrated(true);
  }, []);

  // Pause movement/orbit while any modal is open
  useEffect(() => {
    worldRef.current?.setPaused(modal.type !== 'none' || transitioning);
  }, [modal.type, transitioning]);

  const handleToggleRoofs = useCallback(() => {
    setRoofsVisible(prev => {
      const next = !prev;
      worldRef.current?.setRoofsVisible(next);
      return next;
    });
  }, []);

  const handleGraphicsPresetChange = useCallback((preset: GraphicsPresetId) => {
    setGraphicsPreset(preset);
    saveGraphicsPreset(preset);
    worldRef.current?.applyGraphicsPreset(preset);
    showToast(`Graphics preset: ${preset.charAt(0).toUpperCase() + preset.slice(1)}`);
  }, [showToast]);

  const openInteraction = useCallback(
    (p: ActiveInteractionPrompt) => {
      if (!saveRef.current) return;
      if (p.kind === 'cow' || p.kind === 'bullock') {
        const id = p.animalId || saveRef.current.animals[0]?.id;
        if (id) setModal({ type: 'animal', animalId: id });
      } else if (p.kind === 'goshala') {
        setModal({ type: 'goshala' });
      } else if (p.kind === 'feeding_trough') {
        const cowId = saveRef.current.animals[0]?.id;
        if (cowId) {
          worldRef.current?.playPlayerAction('feed');
          commitResult(feedAnimal(saveRef.current, cowId));
        }
      } else if (p.kind === 'water_trough') {
        const cowId = saveRef.current.animals[0]?.id;
        if (cowId) {
          worldRef.current?.playPlayerAction('water');
          commitResult(waterAnimal(saveRef.current, cowId));
        }
      } else if (p.kind === 'village_well') {
        worldRef.current?.playPlayerAction('well');
        commitResult(drawWellWater(saveRef.current));
      } else if (p.kind === 'farm_plot' && p.plotId) {
        setModal({ type: 'farm_plot', plotId: p.plotId });
      } else if (p.kind === 'shilpashala') {
        setModal({ type: 'shilpashala' });
      } else if (p.kind === 'gram_haat') {
        setModal({ type: 'gram_haat' });
      } else if (p.kind === 'mandir') {
        setModal({ type: 'mandir' });
      } else if (p.kind === 'gokul_sabha') {
        setModal({ type: 'gokul_sabha' });
      } else if (p.kind === 'vanam') {
        setModal({ type: 'vanam' });
      }
    },
    [commitResult]
  );

  // Confirm / Cancel Gateway Transition
  const handleConfirmGate = useCallback(async () => {
    if (!pendingGate || !saveRef.current) return;
    const gate = pendingGate;
    setTransitioning(true);
    setPendingGate(null);

    try {
      // Preload destination metadata while fading out
      await WorldManager.loadMapBundle(gate.destination);
      const nextSave: GokulSaveStateV1 = {
        ...saveRef.current,
        currentMap: gate.destination,
        pendingArrival: {
          mapId: gate.destination,
          x: gate.arrival[0],
          z: gate.arrival[2],
          direction: gate.destination === 'forest' ? 'north' : 'south',
        },
      };
      saveRef.current = nextSave;
      persistGokulSave(nextSave);

      // Brief smooth fade-out before route switch
      await new Promise(resolve => setTimeout(resolve, 340));
      router.push(MAP_ROUTES[gate.destination]);
    } catch (err) {
      setTransitioning(false);
      worldRef.current?.dismissGatePrompt();
      showToast(err instanceof Error ? err.message : 'Unable to travel right now.', false);
    }
  }, [pendingGate, router, showToast]);

  const handleCancelGate = useCallback(() => {
    setPendingGate(null);
    worldRef.current?.dismissGatePrompt();
  }, []);

  // Mount Three.js Multi-Map World once onboarding is completed
  useEffect(() => {
    if (!hydrated || !save || !containerRef.current) return;

    setWorldReady(false);
    setWorldError(null);
    setTransitioning(false);
    setPendingGate(null);
    setPrompt(null);
    setLoadingRatio(0.05);
    setLoadingText(`Entering ${MAP_LABELS[mapId]}…`);

    const world = new GokulMultiMapWorld(containerRef.current, {
      mapId,
      getInitialSave: () => saveRef.current!,
      onProgress: (label, ratio) => {
        setLoadingText(label);
        setLoadingRatio(ratio);
      },
      onReady: () => {
        setWorldReady(true);
      },
      onError: message => {
        setWorldError(message);
      },
      onCameraChange: snap => {
        setCamInfo({
          isDefault: snap.isDefault,
          zoomPct: Math.round((1 / snap.zoomFactor) * 100),
        });
      },
      onPromptChange: p => setPrompt(p),
      onInteract: p => openInteraction(p),
      onGatePrompt: gate => setPendingGate(gate),
      onSpeechBubble: b => setSpeechBubble(b),
      onPlayerActionChange: st => setPlayerAction(st),
      onPlayerMoveSave: (mId, x, z, direction, clearPending) => {
        const cur = saveRef.current;
        if (!cur) return;
        const next: GokulSaveStateV1 = {
          ...cur,
          currentMap: mId,
          pendingArrival: clearPending ? null : cur.pendingArrival,
          player: {
            ...cur.player,
            pos3d: mId === 'gokulam' ? { x, z, direction } : cur.player.pos3d,
            posByMap: {
              ...(cur.player.posByMap || {}),
              [mId]: { x, z, direction },
            },
          },
        };
        saveRef.current = next;
        persistGokulSave(next);
      },
      onToggleInventory: () =>
        setModal(prev => (prev.type === 'inventory' ? { type: 'none' } : { type: 'inventory' })),
      onToggleMap: () =>
        setModal(prev => (prev.type === 'map' ? { type: 'none' } : { type: 'map' })),
      onTogglePause: () =>
        setModal(prev => (prev.type === 'none' ? { type: 'pause' } : { type: 'none' })),
      onTimeTick: mins => setGameClockMins(mins),
    });

    worldRef.current = world;

    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, Boolean(save), mapId]);

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    const fresh = createInitialGokulSave({
      playerName: playerName || 'Gausevak',
      gokulName: gokulName || 'Ananda Gokul',
      cowBreedId: cowBreed,
      bullockBreedId: bullockBreed,
      devataId,
    });
    fresh.currentMap = 'gokulam';
    persistGokulSave(fresh);
    setGameClockMins(fresh.gameTimeMinutes);
    setSave(fresh);
  };

  const handleResetGame = () => {
    clearGokulSave();
    worldRef.current?.dispose();
    worldRef.current = null;
    setWorldReady(false);
    setWorldError(null);
    setPendingGate(null);
    setModal({ type: 'none' });
    setPrompt(null);
    setSave(null);
    if (mapId !== 'gokulam') {
      router.push('/gokul');
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] bg-[#FDF8EE] flex items-center justify-center text-[#382820] text-sm font-bold">
        Loading GOKUL…
      </div>
    );
  }

  // ONBOARDING: Name, Gokul, Gir/Sahiwal, Kangayam/Hallikar, Equal-Value Devata
  if (!save) {
    return (
      <div className="min-h-[100dvh] bg-[#FDF8EE] text-[#382820] overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] border border-[#E9D4AE] text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4 text-[#C86428]" />
              <span>Back to GoMitra</span>
            </Link>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B3F] bg-[#EAF3DF] px-3 py-1 rounded-full border border-[#81AE46]/40">
              HD-2D Bharatiya World
            </span>
          </div>

          <div className="text-center space-y-2">
            <h1 className="font-serif text-3xl sm:text-5xl text-[#382820]">GOKUL</h1>
            <p className="text-sm sm:text-base text-[#79513A] font-bold">
              गो विज्ञान • गो सेवा • गो संवर्धन
            </p>
            <p className="text-xs sm:text-sm text-[#4A3528] max-w-xl mx-auto">
              Explore Gokulam, the sacred Forest, and the living Gram Haat. Begin with one indigenous cow, one working bullock, farm plots, and your village Mandir.
            </p>
          </div>

          <form
            onSubmit={handleStartGame}
            className="bg-[#FFFAED] border-2 border-[#E9D4AE] rounded-3xl shadow-card p-5 sm:p-7 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#614337]">Your Name</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  placeholder="Gausevak"
                  className="input-warm w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#614337]">Gokul Name</label>
                <input
                  type="text"
                  value={gokulName}
                  onChange={e => setGokulName(e.target.value)}
                  placeholder="Ananda Gokul"
                  className="input-warm w-full px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#C86428]">Choose Your Starter Indigenous Cow</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_COW_BREEDS.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setCowBreed(b.id as StarterCowBreedId)}
                    className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
                      cowBreed === b.id
                        ? 'bg-[#FFBC4C]/20 border-[#C86428]'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#C8A46D]'
                    }`}
                  >
                    <img
                      src={`/gokul-assets/sprites/${b.spriteKey}_south.png`}
                      alt={b.name}
                      className="w-20 h-16 object-contain flex-shrink-0"
                      style={{ imageRendering: 'pixelated' }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{b.name}</div>
                      <div className="text-[11px] text-[#79513A]">{b.nativeTract}</div>
                      <p className="text-[11px] text-[#4A3528] mt-0.5 line-clamp-2">{b.summary}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#2F6B3F]">
                Choose Your Starter Working Bullock (Non-Breeding)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_BULLOCK_BREEDS.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBullockBreed(b.id as StarterBullockBreedId)}
                    className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
                      bullockBreed === b.id
                        ? 'bg-[#EAF3DF] border-[#2F6B3F]'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#C8A46D]'
                    }`}
                  >
                    <img
                      src={`/gokul-assets/sprites/${b.spriteKey}_south.png`}
                      alt={b.name}
                      className="w-20 h-16 object-contain flex-shrink-0"
                      style={{ imageRendering: 'pixelated' }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{b.name}</div>
                      <div className="text-[11px] text-[#79513A]">{b.nativeTract}</div>
                      <p className="text-[11px] text-[#4A3528] mt-0.5 line-clamp-2">{b.summary}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#3B4D6B]">
                Select Mandir Devata{' '}
                <span className="text-[11px] font-normal text-[#79513A]">
                  (all choices have equal value)
                </span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DEVATA_OPTIONS.map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDevataId(d.id)}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center text-center gap-2 transition ${
                      devataId === d.id
                        ? 'bg-[#FFBC4C]/25 border-[#D99B26]'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] hover:border-[#C8A46D]'
                    }`}
                  >
                    <img src={d.imagePath} alt={d.name} className="w-16 h-16 object-contain" />
                    <span className="text-xs font-bold leading-tight">{d.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-bold text-base shadow-tactile flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-5 h-5" />
              <span>Enter Gokulam Sanctuary</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#e3ebd2]">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Asset Preload Progress Overlay */}
      {!worldReady && !worldError && (
        <div className="fixed inset-0 z-40 bg-[#FDF8EE]/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
          <Loader2 className="w-9 h-9 text-[#C86428] animate-spin" />
          <div className="space-y-1">
            <h2 className="font-serif text-2xl text-[#382820]">{MAP_LABELS[mapId]}</h2>
            <p className="text-xs text-[#79513A]">{loadingText}</p>
          </div>
          <div className="w-64 h-2.5 rounded-full bg-[#F5E1BA] overflow-hidden border border-[#E9D4AE]">
            <div
              className="h-full bg-[#2F6B3F] transition-all duration-200"
              style={{ width: `${Math.max(5, Math.min(100, Math.round(loadingRatio * 100)))}%` }}
            />
          </div>
        </div>
      )}

      {/* Smooth Fade-Out Transition Curtain */}
      <div
        className={`fixed inset-0 z-50 bg-[#261A14] pointer-events-none transition-opacity duration-300 ${
          transitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Graceful Error Overlay */}
      {worldError && (
        <div className="fixed inset-0 z-40 bg-[#FDF8EE] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h2 className="font-serif text-2xl text-[#922B21]">Unable to Load {MAP_LABELS[mapId]}</h2>
          <p className="text-xs sm:text-sm text-[#4A3528] max-w-md">{worldError}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-2xl bg-[#FFBC4C] text-[#382820] text-xs font-bold"
            >
              Retry
            </button>
            <Link
              href="/gokul"
              className="px-4 py-2 rounded-2xl bg-[#614337] text-[#FFFAED] text-xs font-bold"
            >
              Return to Gokulam
            </Link>
          </div>
        </div>
      )}

      {/* Minimal Top HUD */}
      <div className="fixed top-3 left-3 right-3 z-30 pointer-events-none flex flex-wrap sm:flex-nowrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <Link
            href="/"
            className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-2xl bg-[#FFFAED]/95 backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card hover:bg-[#FFBC4C] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C86428]" />
            <span className="hidden sm:inline">GoMitra</span>
          </Link>

          <div className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-2xl bg-[#FFFAED]/95 backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-2 sm:gap-3 shadow-card">
            <span className="inline-flex items-center gap-1 text-[#2F6B3F]">
              <Compass className="w-3.5 h-3.5" />
              <span>{MAP_LABELS[mapId]}</span>
            </span>
            <span className="hidden sm:inline text-[#C8A46D]">|</span>
            <span className="font-serif text-sm text-[#382820]">Lv.{save.gokulLevel}</span>
            <span className="inline-flex items-center gap-1 text-[#8A5E0C]">
              <Coins className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>{save.panam}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[#2F6B3F]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{save.seva}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-[#614337]">
              <Sun className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>{formatClock(gameClockMins)}</span>
            </span>
          </div>
        </div>

        {/* Right Quick Shortcuts */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => worldRef.current?.resetCamera()}
            title={`Reset camera view (R) • Zoom ${camInfo.zoomPct}%`}
            className={`min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 rounded-2xl backdrop-blur-md border text-xs font-bold inline-flex items-center gap-1.5 shadow-card transition ${
              camInfo.isDefault
                ? 'bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border-[#C8A46D] text-[#382820]'
                : 'bg-[#FFBC4C] hover:bg-[#FFB033] border-[#614337] text-[#382820]'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-[#C86428]" />
            <span className="hidden lg:inline">Reset View</span>
          </button>
          <button
            type="button"
            onClick={handleToggleRoofs}
            title={roofsVisible ? 'Hide shelter roofs' : 'Show shelter roofs'}
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card"
          >
            {roofsVisible ? (
              <Eye className="w-4 h-4 text-[#79513A]" />
            ) : (
              <EyeOff className="w-4 h-4 text-[#C86428]" />
            )}
            <span className="hidden lg:inline">Roofs</span>
          </button>
          <button
            type="button"
            onClick={() => setModal({ type: 'inventory' })}
            title="Inventory (I)"
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card"
          >
            <Backpack className="w-4 h-4 text-[#C86428]" />
            <span className="hidden md:inline">Bag</span>
          </button>
          <button
            type="button"
            onClick={() => setModal({ type: 'grantha' })}
            title="Go Vigyana Grantha"
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card"
          >
            <BookOpen className="w-4 h-4 text-[#2F6B3F]" />
            <span className="hidden md:inline">Grantha</span>
          </button>
          <button
            type="button"
            onClick={() => setModal({ type: 'map' })}
            title="Map (M)"
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] backdrop-blur-md border border-[#C8A46D] text-[#382820] text-xs font-bold inline-flex items-center gap-1.5 shadow-card"
          >
            <MapIcon className="w-4 h-4 text-[#3B4D6B]" />
          </button>
          <AudioSettingsControl />
          <button
            type="button"
            onClick={() => setModal({ type: 'pause' })}
            title="Pause (Esc)"
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-2.5 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] backdrop-blur-md border border-[#C8A46D] text-[#382820] inline-flex items-center justify-center shadow-card"
          >
            <Pause className="w-4 h-4 text-[#614337]" />
          </button>
        </div>
      </div>

      {/* Confirmed Gateway Transition Modal */}
      {pendingGate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261A14]/55 backdrop-blur-[2px]">
          <div className="w-full max-w-sm bg-[#FDF8EE] border-2 border-[#C8A46D] rounded-3xl shadow-2xl p-6 text-center space-y-5 text-[#382820]">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF3DF] border border-[#81AE46]/50 flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6 text-[#2F6B3F]" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-xl sm:text-2xl text-[#382820] leading-snug">
                {pendingGate.prompt}
              </h2>
              <p className="text-xs text-[#79513A]">
                Your cattle, inventory, currency, and progress are preserved across all realms.
              </p>
            </div>
            <div className="flex items-center gap-3 justify-center">
              <button
                type="button"
                onClick={handleConfirmGate}
                className="flex-1 py-2.5 rounded-2xl bg-[#2F6B3F] hover:bg-[#245331] text-white font-bold text-sm transition"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={handleCancelGate}
                className="flex-1 py-2.5 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#382820] border-2 border-[#C8A46D] font-bold text-sm transition"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Occasional Floating Marketplace NPC Dialogue Bubble */}
      {speechBubble && modal.type === 'none' && !pendingGate && (
        <div
          className="fixed z-30 pointer-events-none -translate-x-1/2 -translate-y-full transition-opacity duration-200"
          style={{ left: speechBubble.x, top: speechBubble.y }}
        >
          <div className="max-w-[220px] px-3 py-2 rounded-2xl bg-[#FFFAED]/95 border border-[#C8A46D] shadow-lg text-center">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[#C86428]">
              {speechBubble.speaker}
            </div>
            <p className="text-[11px] font-bold text-[#382820] leading-snug mt-0.5">
              “{speechBubble.text}”
            </p>
          </div>
          <div className="w-2.5 h-2.5 bg-[#FFFAED] border-r border-b border-[#C8A46D] rotate-45 mx-auto -mt-1.5" />
        </div>
      )}

      {/* Contextual Action Toast */}
      {toast && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl text-xs font-bold shadow-xl border max-w-[92vw] text-center ${
            toast.ok
              ? 'bg-[#EAF3DF] text-[#24420A] border-[#81AE46]'
              : 'bg-[#FDEDEC] text-[#922B21] border-[#F5B7B1]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Bottom Interactive Prompt / Controls Hint */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none">
        {PLAYER_ACTION_LABELS[playerAction] && modal.type === 'none' && (
          <div className="px-4 py-1.5 rounded-full bg-[#2F6B3F] text-[#FFFAED] text-xs font-bold shadow-lg border border-[#81AE46]">
            {PLAYER_ACTION_LABELS[playerAction]}
          </div>
        )}
        {prompt && modal.type === 'none' && !pendingGate && (
          <button
            type="button"
            onClick={() => openInteraction(prompt)}
            className="pointer-events-auto px-5 py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] border-2 border-[#614337] text-[#382820] text-xs sm:text-sm font-bold shadow-xl flex items-center gap-2 transition active:scale-95"
          >
            <span className="px-1.5 py-0.5 rounded bg-[#614337] text-[#FFFAED] font-mono text-[11px]">
              E
            </span>
            <span>{prompt.label}</span>
            {prompt.sublabel && (
              <span className="hidden sm:inline text-[#614337] font-normal">
                — {prompt.sublabel}
              </span>
            )}
          </button>
        )}

        <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#382820]/75 backdrop-blur-sm text-[#FFFAED] text-[11px] whitespace-nowrap">
          <span>WASD: Move</span>
          <span>•</span>
          <span>Drag: Orbit</span>
          <span>•</span>
          <span>Scroll: Zoom</span>
          <span>•</span>
          <span>R: Reset View</span>
          <span>•</span>
          <span>E: Interact</span>
        </div>
      </div>

      {/* Contextual Game Panels */}
      <GokulPanels
        modal={modal}
        save={save}
        graphicsPreset={graphicsPreset}
        onGraphicsPresetChange={handleGraphicsPresetChange}
        onClose={() => setModal({ type: 'none' })}
        onAction={fn => fn()}
        handlers={{
          feed: id => {
            worldRef.current?.playPlayerAction('feed');
            commitResult(feedAnimal(save, id));
          },
          water: id => {
            worldRef.current?.playPlayerAction('water');
            commitResult(waterAnimal(save, id));
          },
          groom: id => {
            worldRef.current?.playPlayerAction('pet');
            commitResult(groomAnimal(save, id));
          },
          milk: id => {
            worldRef.current?.playPlayerAction('milk');
            commitResult(collectMilk(save, id));
          },
          dung: id => {
            worldRef.current?.playPlayerAction('sweep');
            commitResult(collectDung(save, id));
          },
          gomutra: id => {
            worldRef.current?.playPlayerAction('sweep');
            commitResult(collectGomutra(save, id));
          },
          train: (id, sk) => {
            worldRef.current?.playPlayerAction('talk');
            commitResult(trainBullock(save, id, sk));
          },
          drawWater: () => {
            worldRef.current?.playPlayerAction('well');
            commitResult(drawWellWater(save));
          },
          plant: (plotId, cropId) => {
            worldRef.current?.playPlayerAction('plant');
            commitResult(plantCrop(save, plotId, cropId));
          },
          waterPlot: plotId => {
            worldRef.current?.playPlayerAction('water');
            commitResult(waterPlot(save, plotId));
          },
          applyJeevamrita: plotId => {
            worldRef.current?.playPlayerAction('water');
            commitResult(applyJeevamrita(save, plotId));
          },
          harvest: plotId => {
            worldRef.current?.playPlayerAction('harvest');
            commitResult(harvestPlot(save, plotId));
          },
          craft: recipeId => {
            worldRef.current?.playPlayerAction('craft');
            commitResult(craftRecipe(save, recipeId));
          },
          buy: itemId => {
            worldRef.current?.playPlayerAction('talk');
            void AudioManager.play('market_chime', { channel: 'ui', cooldownMs: 120 });
            commitResult(buyItem(save, itemId, 1));
          },
          sell: itemId => {
            worldRef.current?.playPlayerAction('talk');
            void AudioManager.play('market_chime', { channel: 'ui', cooldownMs: 120 });
            commitResult(sellItem(save, itemId, 1));
          },
          puja: () => {
            worldRef.current?.playPlayerAction('darshan');
            commitResult(performMandirPuja(save));
          },
          gatherForest: () => {
            worldRef.current?.playPlayerAction('pickup');
            commitResult(gatherForestResources(save));
          },
          upgrade: () => {
            worldRef.current?.playPlayerAction('talk');
            commitResult(upgradeToLevel2(save));
          },
          selectAnimalModal: id => setModal({ type: 'animal', animalId: id }),
          resetGame: handleResetGame,
        }}
      />
    </div>
  );
}
