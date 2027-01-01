'use client';

import React, { useEffect, useRef } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { AssetRecord, ProductEntry } from '@/lib/data/gau-vigyana';

interface ProductDetailSheetProps {
  product: ProductEntry | null;
  asset?: AssetRecord;
  onClose: () => void;
}

export function ProductDetailSheet({
  product,
  asset,
  onClose,
}: ProductDetailSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  if (!product) return null;

  const hasImage = Boolean(asset?.path && asset.status !== 'pending');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-sheet-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-end sm:items-center justify-center p-0 sm:p-5"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-2xl h-full sm:h-auto sm:max-h-[90vh] bg-[#FFFEFA] sm:rounded-[20px] border border-[#E7E0D3] shadow-xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E7E0D3] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="min-w-0">
            <p className="text-[13px] font-bold uppercase tracking-wide text-[#914721]">
              {product.category}
            </p>
            <h2
              id="product-sheet-title"
              className="gm-heading text-[24px] leading-tight text-[#214D3C]"
            >
              {product.name}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-11 h-11 rounded-[12px] border border-[#E7E0D3] bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#30271F] flex items-center justify-center flex-shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C]"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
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

          {product.badge && (
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#E9F0E1] border border-[#D4DFC8] text-[#214D3C] text-[13px] font-semibold">
              {product.badge}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-[16px] font-semibold text-[#30271F] leading-[1.5]">
              {product.summary}
            </p>
            <p className="text-[16px] text-[#30271F] leading-[1.5]">
              {product.detail}
            </p>
          </div>

          <section className="pt-4 border-t border-[#E7E0D3] space-y-2.5">
            <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#914721]">
              Source &amp; Evidence Type
            </h3>
            <ul className="space-y-3">
              {product.sources.map(src => (
                <li
                  key={src.url}
                  className="rounded-[14px] bg-[#FAF7EF] border border-[#E7E0D3] p-3.5 space-y-1"
                >
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#214D3C] hover:underline"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="w-4 h-4 flex-shrink-0" strokeWidth={1.8} />
                  </a>
                  <p className="text-[14px] text-[#70685E]">
                    Evidence type: {src.evidence}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
