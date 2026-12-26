'use client';

import React from 'react';
import Link from 'next/link';
import {
  User,
  Sparkles,
  Home,
  Users,
  Leaf,
} from 'lucide-react';
import { SceneHotspotConfig, SceneHotspotId } from '@/lib/home/scene-hotspots';

interface SceneHotspotProps {
  config: SceneHotspotConfig;
  title: string;
  subtitle: string;
  badgeText?: string;
  labelsVisible: boolean;
  isActive?: boolean;
  onActivate?: (id: SceneHotspotId) => void;
}

const ICONS: Record<SceneHotspotId, React.ComponentType<{ className?: string }>> = {
  profile: User,
  surabhi: Sparkles,
  cows: Home,
  community: Users,
  nutrition: Leaf,
};

const ACCENT_STYLES: Record<
  SceneHotspotConfig['accent'],
  { halo: string; ring: string; dot: string; iconBg: string }
> = {
  gold: {
    halo: 'group-hover:bg-[#FFBC4C]/30 group-focus-visible:bg-[#FFBC4C]/30 group-hover:shadow-[0_0_40px_14px_rgba(255,188,76,0.38)]',
    ring: 'border-[#FFBC4C] group-hover:ring-4 group-hover:ring-[#FFBC4C]/35',
    dot: 'bg-[#FFBC4C] text-[#382820]',
    iconBg: 'bg-[#FFBC4C]/25 text-[#614337] border-[#FFBC4C]/60',
  },
  green: {
    halo: 'group-hover:bg-[#81ae46]/25 group-focus-visible:bg-[#81ae46]/30 group-hover:shadow-[0_0_36px_12px_rgba(129,174,70,0.34)]',
    ring: 'border-[#81ae46] group-hover:ring-4 group-hover:ring-[#81ae46]/35',
    dot: 'bg-[#81ae46] text-white',
    iconBg: 'bg-[#81ae46]/20 text-[#24420A] border-[#81ae46]/45',
  },
  terracotta: {
    halo: 'group-hover:bg-[#D76A2E]/25 group-focus-visible:bg-[#D76A2E]/30 group-hover:shadow-[0_0_36px_12px_rgba(215,106,46,0.32)]',
    ring: 'border-[#D76A2E] group-hover:ring-4 group-hover:ring-[#D76A2E]/30',
    dot: 'bg-[#B85A2B] text-white',
    iconBg: 'bg-[#F9ECE4] text-[#B85A2B] border-[#E8B49B]',
  },
  ivory: {
    halo: 'group-hover:bg-[#FFFAED]/30 group-focus-visible:bg-[#FFFAED]/35 group-hover:shadow-[0_0_34px_12px_rgba(255,250,237,0.40)]',
    ring: 'border-[#FFFAED] group-hover:ring-4 group-hover:ring-[#FFBC4C]/35',
    dot: 'bg-[#FFFAED] text-[#614337]',
    iconBg: 'bg-[#F5E1BA] text-[#614337] border-[#E9D4AE]',
  },
};

export function SceneHotspot({
  config,
  title,
  subtitle,
  badgeText,
  labelsVisible,
  isActive = false,
  onActivate,
}: SceneHotspotProps) {
  const Icon = ICONS[config.id];
  const style = ACCENT_STYLES[config.accent];
  const ariaText = badgeText ? `${title} (${badgeText}) — ${subtitle}` : `${title} — ${subtitle}`;

  const placementClass =
    config.labelPlacement === 'bottom'
      ? 'top-[calc(100%+8px)] left-1/2 -translate-x-1/2'
      : config.labelPlacement === 'right'
      ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(100%+26px)] md:left-[calc(100%+10px)] md:translate-x-0 md:-translate-y-1/2'
      : config.labelPlacement === 'left'
      ? 'top-1/2 right-[calc(100%+10px)] -translate-y-1/2'
      : 'bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2';

  const positionStyle: React.CSSProperties = {
    left: `${config.x}%`,
    top: `${config.y}%`,
    width: `${config.width}%`,
    height: `${config.height}%`,
    transform: 'translate(-50%, -50%)',
    zIndex: config.zIndex,
  };

  const innerContent = (
    <>
      {/* Subtle organic hover glow zone */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-[40%] border border-transparent transition-all duration-200 ease-out pointer-events-none ${
          style.halo
        } ${
          isActive
            ? 'bg-[#FFBC4C]/25 border-[#FFBC4C]/60 shadow-[0_0_34px_10px_rgba(255,188,76,0.32)]'
            : 'group-hover:border-[#FFFAED]/50'
        }`}
      />

      {/* Ambient focal pin dot */}
      <span
        style={{
          left: `${config.pinX ?? 50}%`,
          top: `${config.pinY ?? 50}%`,
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      >
        {config.ambientPulse && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#FFBC4C]/55 motion-safe:animate-ping"
          />
        )}
        <span
          className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-elevated transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 group-active:scale-95 ${
            style.dot
          } ${style.ring} ${isActive ? 'scale-110 ring-4 ring-[#FFBC4C]/45' : ''}`}
        >
          <Icon className="w-4 h-4" />
        </span>
      </span>

      {/* Floating frosted nameplate label */}
      <span
        className={`absolute ${placementClass} pointer-events-none z-40 transition-all duration-200 ease-out ${
          labelsVisible || isActive
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0'
        }`}
      >
        <span className="flex items-center gap-2 whitespace-nowrap bg-[#FFFAED]/95 backdrop-blur-md text-[#382820] border border-[#E9D4AE] rounded-2xl px-3 py-1.5 shadow-elevated">
          <span
            className={`w-6 h-6 rounded-lg border flex items-center justify-center flex-shrink-0 ${style.iconBg}`}
          >
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="flex flex-col text-left leading-tight">
            <span className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-tight">{title}</span>
              {badgeText && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/35">
                  {badgeText}
                </span>
              )}
            </span>
            <span className="text-[10px] text-[#79513A] font-medium hidden sm:block">
              {subtitle}
            </span>
          </span>
        </span>
      </span>
    </>
  );

  const sharedClass =
    'group absolute block cursor-pointer rounded-[40%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#382820] transition-transform duration-150';

  if (config.href) {
    return (
      <Link
        href={config.href}
        aria-label={ariaText}
        style={positionStyle}
        className={sharedClass}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onActivate?.(config.id)}
      aria-label={ariaText}
      aria-expanded={isActive}
      style={positionStyle}
      className={sharedClass}
    >
      {innerContent}
    </button>
  );
}
