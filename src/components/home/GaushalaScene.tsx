'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { offlineDB } from '@/lib/offline/db';
import { Cow, Reminder } from '@/lib/types';
import { SCENE_HOTSPOTS, SceneHotspotId } from '@/lib/home/scene-hotspots';
import { SceneHotspot } from './SceneHotspot';
import { FloatingControls } from './FloatingControls';
import { HomePopovers } from './HomePopovers';
import { VisionShowcase } from '@/components/vision/VisionShowcase';

export const LANDSCAPE_IMAGE_SRC = '/images/gaushala-landscape.jpg';

export function GaushalaScene() {
  const { t } = useApp();
  const [cows, setCows] = useState<Cow[]>([]);
  const [pendingReminders, setPendingReminders] = useState<Reminder[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [labelsVisible, setLabelsVisible] = useState(false);
  const [isVisionOpen, setIsVisionOpen] = useState(false);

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

  const handleHotspotActivate = useCallback((id: SceneHotspotId) => {
    if (id === 'profile') {
      setProfileOpen(prev => !prev);
    }
  }, []);

  const sortedHotspots = [...SCENE_HOTSPOTS].sort((a, b) => a.tabOrder - b.tabOrder);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#F5E1BA] select-none">
      {/* Aspect-locked 16:9 stage scaled strictly to cover viewport */}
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
                  isActive={cfg.id === 'profile' && profileOpen}
                  onActivate={handleHotspotActivate}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal Floating Homepage Navigation & Unified Controls */}
      <FloatingControls
        onOpenVision={() => {
          setProfileOpen(false);
          setIsVisionOpen(true);
        }}
        pendingReminders={pendingReminders}
        cowCount={cows.length}
        labelsVisible={labelsVisible}
        onToggleLabels={() => setLabelsVisible(v => !v)}
      />

      {/* Editable Local Profile Popover (Man hotspot) */}
      <HomePopovers
        active={profileOpen ? 'profile' : 'none'}
        onClose={() => setProfileOpen(false)}
        cows={cows}
        pendingReminders={pendingReminders}
      />

      {/* Full-Screen Vision Infographic Showcase */}
      {isVisionOpen && <VisionShowcase onClose={() => setIsVisionOpen(false)} />}
    </div>
  );
}
