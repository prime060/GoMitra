'use client';

import React, { useEffect, useRef } from 'react';
import { X, MapPin, ExternalLink } from 'lucide-react';
import {
  AssetRecord,
  BreedEntry,
  BreedRegisterInfo,
} from '@/lib/data/gau-vigyana';

interface BreedDetailSheetProps {
  breed: BreedEntry | null;
  asset?: AssetRecord;
  register: BreedRegisterInfo;
  onClose: () => void;
}

export function BreedDetailSheet({
  breed,
  asset,
  register,
  onClose,
}: BreedDetailSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!breed) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [breed, onClose]);

  if (!breed) return null;

  const hasImage = Boolean(asset?.path && asset.status !== 'pending');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="breed-sheet-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-end sm:items-center justify-center p-0 sm:p-5"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-2xl h-full sm:h-auto sm:max-h-[90vh] bg-[#FFFEFA] sm:rounded-[20px] border border-[#E7E0D3] shadow-xl flex flex-col overflow-hidden"
      >
        {/* Top bar */}
        <div className="px-5 py-4 border-b border-[#E7E0D3] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="min-w-0">
            <h2
              id="breed-sheet-title"
              className="gm-heading text-[24px] leading-tight text-[#214D3C] truncate"
            >
              {breed.name}
            </h2>
            <p className="text-[14px] text-[#70685E] flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-[#914721] flex-shrink-0" strokeWidth={1.8} />
              <span className="truncate">{breed.origin}</span>
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close breed details"
            className="w-11 h-11 rounded-[12px] border border-[#E7E0D3] bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#30271F] flex items-center justify-center flex-shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C]"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Wide 16:9 image */}
          <div className="relative aspect-video w-full rounded-[16px] overflow-hidden bg-[#E9F0E1] border border-[#E7E0D3]">
            {hasImage && asset?.path ? (
              <>
                <img
                  src={asset.path}
                  alt={asset.alt}
                  width={asset.width || 1600}
                  height={asset.height || 900}
                  className="w-full h-full object-cover object-center"
                />
                {asset.status === 'ai-generated' && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#30271F]/75 text-[#FFFEFA] text-[12px] font-medium">
                    AI-generated image
                  </span>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[14px] font-medium text-[#70685E]">
                Photo pending
              </div>
            )}
          </div>

          <div className="space-y-4">
            <section className="space-y-1">
              <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#914721]">
                How they help
              </h3>
              <p className="text-[16px] leading-[1.5] text-[#30271F]">
                {breed.howTheyHelp}
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#914721]">
                How to identify
              </h3>
              <p className="text-[16px] leading-[1.5] text-[#30271F]">
                {breed.howToIdentify}
              </p>
            </section>

            <p className="text-[14px] leading-[1.5] text-[#70685E] bg-[#FAF7EF] border border-[#E7E0D3] rounded-[14px] p-3.5">
              Features vary between animals. Appearance alone cannot confirm ancestry.
              {hasImage && asset?.status === 'ai-generated'
                ? ' The photograph above illustrates typical breed traits and must not be used to prove an individual animal’s identity.'
                : ''}
            </p>

            {/* Sources */}
            <section className="pt-4 border-t border-[#E7E0D3] space-y-2.5">
              <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#914721]">
                Sources
              </h3>
              <ul className="space-y-2">
                {breed.sources.map(src => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#214D3C] hover:underline"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={register.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#214D3C] hover:underline"
                  >
                    <span>
                      {register.label} (Annexure serial {breed.registerRow})
                    </span>
                    <ExternalLink className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
                  </a>
                  <p className="text-[13px] text-[#70685E] mt-1">
                    {register.note.replace(/^registerRow\b/, 'Annexure serial')}
                  </p>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
