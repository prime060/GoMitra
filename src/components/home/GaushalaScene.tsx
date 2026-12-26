'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { offlineDB } from '@/lib/offline/db';
import { Cow, Reminder } from '@/lib/types';
import { SCENE_HOTSPOTS, SceneHotspotId } from '@/lib/home/scene-hotspots';
import { SceneHotspot } from './SceneHotspot';
import { FloatingControls } from './FloatingControls';
import { ActiveHomePopover, HomePopovers } from './HomePopovers';

export const LANDSCAPE_IMAGE_SRC = '/images/gaushala-landscape.jpg';

export function GaushalaScene() {
  const { t } = useApp();
  const [cows, setCows] = useState<Cow[]>([]);
  const [pendingReminders, setPendingReminders] = useState<Reminder[]>([]);
  const [activePopover, setActivePopover] = useState<ActiveHomePopover>('none');
  const [labelsVisible, setLabelsVisible] = useState(false);

  // Read real IndexedDB records without creating fake seed entries
  useEffect(() => {
    let mounted = true;

    offlineDB.cows
      .toArray()
      .then(list => {
        if (mounted) setCows(list);
      })
      .catch(() => {});

    offlineDB.reminders
      .toArray()
      .then(list => {
        if (!mounted) return;
        const pending = list
          .filter(r => !r.is_completed)
          .sort((a, b) => a.due_date.localeCompare(b.due_date));
        setPendingReminders(pending);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  // Show labels automatically on touch-only viewports (no hover capability)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
      setLabelsVisible(true);
    }
  }, []);

  const handleTogglePopover = useCallback((target: Exclude<ActiveHomePopover, 'none'>) => {
    setActivePopover(prev => (prev === target ? 'none' : target));
  }, []);

  const handleHotspotActivate = useCallback((id: SceneHotspotId) => {
    if (id === 'profile') {
      setActivePopover(prev => (prev === 'profile' ? 'none' : 'profile'));
    }
  }, []);

  const sortedHotspots = [...SCENE_HOTSPOTS].sort((a, b) => a.tabOrder - b.tabOrder);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#F5E1BA] select-none">
      {/*
        Aspect-locked 16:9 stage scaled strictly to cover the viewport:
        - Guarantees BOTH the landscape image and every % hotspot share the exact same box
        - Zero hotspot drift across 16:9, 16:10, 4:3, and 21:9 aspect ratios
      */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 'max(100vw, calc(100dvh * 16 / 9))',
          height: 'max(100dvh, calc(100vw * 9 / 16))',
        }}
      >
        <img
          src={LANDSCAPE_IMAGE_SRC}
          alt={t.homeScene.sceneAlt}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="w-full h-full object-cover pointer-events-none select-none"
          style={{
            filter: 'contrast(1.04) saturate(1.05)',
            imageRendering: 'high-quality' as React.CSSProperties['imageRendering'],
          }}
          draggable={false}
        />

        {/* Hotspot Interactive Layer */}
        <div className="absolute inset-0">
          {sortedHotspots.map(cfg => {
            const copy = t.homeScene.hotspots[cfg.id];
            const badgeText =
              cfg.id === 'cows' && cows.length > 0
                ? `${cows.length} ${t.homeScene.cowsCountSuffix}`
                : undefined;

            return (
              <div
                key={cfg.id}
                className={cfg.showOnCompactStage ? 'contents' : 'hidden md:contents'}
              >
                <SceneHotspot
                  config={cfg}
                  title={copy.title}
                  subtitle={copy.subtitle}
                  badgeText={badgeText}
                  labelsVisible={labelsVisible}
                  isActive={cfg.id === 'profile' && activePopover === 'profile'}
                  onActivate={handleHotspotActivate}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal Floating Homepage Navigation & Controls */}
      <FloatingControls
        activePopover={activePopover}
        onTogglePopover={handleTogglePopover}
        pendingReminderCount={pendingReminders.length}
        cowCount={cows.length}
        labelsVisible={labelsVisible}
        onToggleLabels={() => setLabelsVisible(v => !v)}
      />

      {/* Interactive Popovers (Settings, Reminders, Role-Neutral Profile) */}
      <HomePopovers
        active={activePopover}
        onClose={() => setActivePopover('none')}
        cows={cows}
        pendingReminders={pendingReminders}
      />
    </div>
  );
}
