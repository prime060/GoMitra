'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Check } from 'lucide-react';

export interface DropdownItem {
  id: string;
  label: string;
  description?: string;
  badge?: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  href?: string;
  external?: boolean;
  tone?: 'default' | 'danger' | 'accent';
  onSelect?: () => void;
  active?: boolean;
}

interface DropdownMenuProps {
  /** Button label text */
  label: string;
  /** Optional prefix (e.g. "View:") */
  prefix?: string;
  /** Optional icon inside trigger button */
  icon?: React.ComponentType<{ className?: string }>;
  /** Items shown inside the menu */
  items: DropdownItem[];
  /** Alignment of menu panel relative to trigger */
  align?: 'left' | 'right';
  /** Vertical opening direction */
  direction?: 'down' | 'up';
  /** Optional trigger className override */
  buttonClassName?: string;
  /** Minimum menu width class */
  menuWidthClass?: string;
  /** Optional accessible label */
  ariaLabel?: string;
  /** Hide text label on mobile (< md) for icon-compact triggers */
  compactOnMobile?: boolean;
  /** Optional badge count shown on trigger */
  triggerBadge?: string | number;
}

export function DropdownMenu({
  label,
  prefix,
  icon: TriggerIcon,
  items,
  align = 'right',
  direction = 'down',
  buttonClassName,
  menuWidthClass = 'w-60',
  ariaLabel,
  compactOnMobile = false,
  triggerBadge,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const panelPosition =
    direction === 'up'
      ? `bottom-[calc(100%+8px)] ${align === 'left' ? 'left-0' : 'right-0'} origin-bottom`
      : `top-[calc(100%+8px)] ${align === 'left' ? 'left-0' : 'right-0'} origin-top`;

  const defaultBtnClass =
    'min-h-[40px] inline-flex items-center gap-2 px-3 rounded-2xl bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border border-[#E9D4AE] text-[#382820] text-xs font-extrabold shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C]';

  const getItemToneClass = (item: DropdownItem) => {
    if (item.active) {
      return 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/35 font-extrabold';
    }
    if (item.tone === 'danger') {
      return 'text-[#922B21] hover:bg-[#FDEDEC] border border-transparent font-bold';
    }
    if (item.tone === 'accent') {
      return 'text-[#614337] hover:bg-[#FFBC4C]/25 border border-transparent font-bold';
    }
    return 'text-[#382820] hover:bg-[#F5E1BA]/70 border border-transparent font-semibold';
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel || label}
        className={`${buttonClassName || defaultBtnClass} ${
          open ? 'ring-2 ring-[#FFBC4C] border-[#D89B42]' : ''
        }`}
      >
        {TriggerIcon && <TriggerIcon className="w-4 h-4 text-[#614337] flex-shrink-0" />}
        <span className={compactOnMobile ? 'hidden md:inline whitespace-nowrap' : 'whitespace-nowrap'}>
          {prefix && <span className="text-[#79513A] font-semibold mr-1">{prefix}</span>}
          {label}
        </span>
        {triggerBadge !== undefined && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#F5E1BA] text-[#614337]">
            {triggerBadge}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#79513A] flex-shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            compactOnMobile ? 'hidden md:block' : ''
          } ${open ? 'rotate-180' : 'rotate-0'}`}
        />
      </button>

      {/* Hardware-accelerated animated dropdown panel */}
      <div
        role="menu"
        aria-hidden={!open}
        className={`absolute ${panelPosition} ${menuWidthClass} max-w-[calc(100vw-24px)] bg-[#FFFAED]/95 backdrop-blur-lg border border-[#E9D4AE] rounded-2xl shadow-elevated p-1.5 z-50 transition-all duration-150 ease-out motion-reduce:transition-none ${
          open
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : direction === 'up'
            ? 'opacity-0 scale-95 translate-y-1 pointer-events-none'
            : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="space-y-0.5">
          {items.map(item => {
            const Icon = item.icon;
            const inner = (
              <>
                <span className="flex items-center gap-2.5 min-w-0 flex-1">
                  {Icon && (
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        item.tone === 'danger'
                          ? 'bg-[#FDEDEC] text-[#C0392B]'
                          : item.active
                          ? 'bg-[#81ae46]/25 text-[#24420A]'
                          : 'bg-[#F5E1BA]/80 text-[#614337]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-xs leading-tight truncate">{item.label}</span>
                    {item.description && (
                      <span className="block text-[10px] text-[#79513A] font-medium truncate mt-0.5">
                        {item.description}
                      </span>
                    )}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 flex-shrink-0">
                  {item.badge !== undefined && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#F5E1BA] text-[#614337]">
                      {item.badge}
                    </span>
                  )}
                  {item.active && <Check className="w-3.5 h-3.5 text-[#2F6B3F]" />}
                </span>
              </>
            );

            const sharedClass = `w-full min-h-[40px] flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C] ${getItemToneClass(
              item
            )}`;

            if (item.href) {
              if (item.external) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className={sharedClass}
                  >
                    {inner}
                  </a>
                );
              }
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={sharedClass}
                >
                  {inner}
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
                className={sharedClass}
              >
                {inner}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
