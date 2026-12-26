'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Calendar,
  MapPin,
  Sparkles,
  Sun,
  Sprout,
  Trees,
  Heart,
  Recycle,
  Flame,
  Zap,
  Blocks,
  Leaf,
  FlameKindling,
  Landmark,
  Bot,
  Globe2,
  ExternalLink,
} from 'lucide-react';

interface VisionShowcaseProps {
  /** Provided when rendered as an instant overlay on the homepage */
  onClose?: () => void;
}

interface PillarItem {
  id: string;
  title: string;
  accent: string;
  softBg: string;
  borderTint: string;
  badgeText: string;
  icon: React.ComponentType<{ className?: string }>;
  chips: { term: string; desc: string }[];
}

const PILLARS: PillarItem[] = [
  {
    id: 'gomata',
    title: 'Gomātā',
    accent: '#C86428',
    softBg: 'rgba(200, 100, 40, 0.10)',
    borderTint: 'rgba(200, 100, 40, 0.28)',
    badgeText: '#8E4315',
    icon: Heart,
    chips: [
      { term: 'Gavāmṛta', desc: 'Pure Indigenous Milk' },
      { term: 'Go-Ghṛta & Dadhi', desc: 'Sacred Nourishment' },
      { term: 'Bioremediation', desc: 'Healing Toxic Soil' },
    ],
  },
  {
    id: 'soil-food-water',
    title: 'Soil, Food & Water',
    accent: '#2F6B3F',
    softBg: 'rgba(47, 107, 63, 0.10)',
    borderTint: 'rgba(47, 107, 63, 0.28)',
    badgeText: '#204B2B',
    icon: Sprout,
    chips: [
      { term: 'Jīvāmṛtam', desc: 'Living Microbial Soil' },
      { term: 'Aṣṭāṅga Hṛdayam', desc: 'Science of Food' },
      { term: 'Zero-Waste', desc: 'Regenerative Harvests' },
    ],
  },
  {
    id: 'trees-earth',
    title: 'Trees & Mother Earth',
    accent: '#557A46',
    softBg: 'rgba(85, 122, 70, 0.11)',
    borderTint: 'rgba(85, 122, 70, 0.28)',
    badgeText: '#38542D',
    icon: Trees,
    chips: [
      { term: 'Prakṛti Darśana', desc: 'Living in Harmony' },
      { term: 'Ṛtu-Chakra', desc: 'Seasonal Eco-Rhythms' },
      { term: 'Biodiversity', desc: 'Restoring Native Forests' },
    ],
  },
  {
    id: 'energy-science',
    title: 'Living, Energy & Science',
    accent: '#D99B26',
    softBg: 'rgba(217, 155, 38, 0.13)',
    borderTint: 'rgba(217, 155, 38, 0.34)',
    badgeText: '#8A5E0C',
    icon: Sun,
    chips: [
      { term: 'Gobar Gas + Solar', desc: 'Circular Bio-Energy' },
      { term: 'Dharma & Tech', desc: 'Ethical Innovation' },
      { term: 'Surabhi AI', desc: 'Grounded Cattle Care' },
    ],
  },
];

const ZERO_WASTE_PRACTICES: {
  title: string;
  caption: string;
  accent: string;
  softBg: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    title: 'Cow-Dung Logs',
    caption: 'Clean cooking fuel',
    accent: '#C86428',
    softBg: 'rgba(200, 100, 40, 0.11)',
    icon: Flame,
  },
  {
    title: 'Gobar Gas',
    caption: 'Renewable bio-energy',
    accent: '#D99B26',
    softBg: 'rgba(217, 155, 38, 0.14)',
    icon: Zap,
  },
  {
    title: 'Cow-Dung Bricks',
    caption: 'Natural eco-construction',
    accent: '#7A4E32',
    softBg: 'rgba(122, 78, 50, 0.11)',
    icon: Blocks,
  },
  {
    title: 'Jīvāmṛtam',
    caption: 'Living soil fertilizer',
    accent: '#2F6B3F',
    softBg: 'rgba(47, 107, 63, 0.11)',
    icon: Leaf,
  },
  {
    title: 'Pañcagavyam',
    caption: 'Holistic wellness & farming',
    accent: '#557A46',
    softBg: 'rgba(85, 122, 70, 0.12)',
    icon: Sparkles,
  },
  {
    title: 'Agni Kriyā (Varaṭṭi)',
    caption: 'Purifying Vedic Yajña',
    accent: '#3B4D6B',
    softBg: 'rgba(59, 77, 107, 0.11)',
    icon: FlameKindling,
  },
];

const BRIDGE_STEPS: {
  step: string;
  label: string;
  sub: string;
  accent: string;
  softBg: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    step: '01',
    label: 'Ancient Rishi Wisdom',
    sub: 'Ethnoveterinary Heritage',
    accent: '#3B4D6B',
    softBg: 'rgba(59, 77, 107, 0.10)',
    icon: Landmark,
  },
  {
    step: '02',
    label: 'Surabhi AI & Digital Herd',
    sub: 'Grounded Practical Care',
    accent: '#C86428',
    softBg: 'rgba(200, 100, 40, 0.10)',
    icon: Bot,
  },
  {
    step: '03',
    label: 'Regenerative Road to Gokul',
    sub: 'Zero-Waste Living Future',
    accent: '#2F6B3F',
    softBg: 'rgba(47, 107, 63, 0.10)',
    icon: Globe2,
  },
];

export function VisionShowcase({ onClose }: VisionShowcaseProps) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const reveal = (delayMs: number): React.CSSProperties => ({
    transitionDelay: `${delayMs}ms`,
  });

  const revealClass = entered
    ? 'opacity-100 translate-y-0 scale-100'
    : 'opacity-0 translate-y-4 scale-[0.985]';

  const paperTextureStyle: React.CSSProperties = {
    backgroundColor: '#FDF8EE',
    backgroundImage: `
      radial-gradient(circle at 12% 10%, rgba(217, 155, 38, 0.11), transparent 42%),
      radial-gradient(circle at 88% 12%, rgba(47, 107, 63, 0.08), transparent 40%),
      radial-gradient(circle at 50% 92%, rgba(200, 100, 40, 0.08), transparent 45%),
      radial-gradient(rgba(121, 81, 58, 0.045) 0.75px, transparent 0.75px)
    `,
    backgroundSize: 'auto, auto, auto, 18px 18px',
  };

  return (
    <div
      role={onClose ? 'dialog' : 'region'}
      aria-modal={onClose ? true : undefined}
      aria-label="GoMitra Vision — Anaadi Eco Futures"
      className={`${
        onClose ? 'fixed inset-0 z-[60]' : 'relative min-h-[100dvh]'
      } overflow-y-auto text-[#382820] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
      style={paperTextureStyle}
    >
      {/* Sticky Minimal Glass Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FDF8EE]/85 backdrop-blur-md border-b border-[#E9D4AE]/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#382820] border border-[#E9D4AE] text-xs sm:text-sm font-extrabold shadow-xs transition-all duration-200 hover:-translate-x-0.5 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-[#C86428]" />
              <span>Back to Gaushala</span>
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-2xl bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#382820] border border-[#E9D4AE] text-xs sm:text-sm font-extrabold shadow-xs transition-all duration-200 hover:-translate-x-0.5 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-[#C86428]" />
              <span>Back to Gaushala</span>
            </Link>
          )}

          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo.png"
              alt="GoMitra"
              className="w-8 h-8 object-contain"
            />
            <div className="leading-tight text-right sm:text-left">
              <p className="font-serif font-black text-sm sm:text-base text-[#382820] leading-none">
                GoMitra
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#2F6B3F]">
                Vision Showcase
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-8 sm:space-y-10 pb-14">
        {/* SECTION A: Hero Banner (Compact & Bold) */}
        <section
          style={reveal(40)}
          className={`text-center space-y-4 transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#D99B26]/20 via-[#FDF8EE] to-[#2F6B3F]/20 border border-[#D99B26]/45 text-[11px] font-black tracking-wider text-[#382820] uppercase shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>ANAADI ECO FUTURES</span>
              <span className="text-[#79513A]">•</span>
              <span className="text-[#2F6B3F]">INDIC FUTURES FESTIVAL (IFF 27)</span>
            </span>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFAED] border border-[#E9D4AE] text-[11px] font-bold text-[#614337]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#C86428]" />
                <span>2 Jan 2027</span>
              </span>
              <span className="text-[#CFB585]">•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#3B4D6B]" />
                <span>ESCI Auditorium, Hyderabad</span>
              </span>
            </span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-[#382820] leading-[1.15] tracking-tight max-w-4xl mx-auto">
            What if the{' '}
            <span className="text-[#C86428] underline decoration-[#C86428]/35 decoration-4 underline-offset-4">
              Cow
            </span>
            , the{' '}
            <span className="text-[#2F6B3F] underline decoration-[#2F6B3F]/35 decoration-4 underline-offset-4">
              Soil
            </span>
            , and the{' '}
            <span className="whitespace-nowrap text-[#D99B26] underline decoration-[#D99B26]/45 decoration-4 underline-offset-4">
              Solar Panel
            </span>{' '}
            worked as one system?
          </h1>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3B4D6B]/10 border border-[#3B4D6B]/25 text-xs sm:text-sm font-extrabold text-[#3B4D6B]">
            <Sun className="w-4 h-4 text-[#D99B26]" />
            <span>Gaushala to Galaxy — Bio-Energy &amp; Dharmic Tech Vision</span>
          </div>
        </section>

        {/* SECTION B: Compact 6-Line Vision Statement */}
        <section
          style={reveal(120)}
          className={`transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="relative bg-[#FFFAED]/95 backdrop-blur-sm rounded-3xl border border-[#E9D4AE] border-l-[6px] border-l-[#C86428] shadow-card p-5 sm:p-7 max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-7 h-7 rounded-xl bg-[#C86428]/15 border border-[#C86428]/30 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-[#C86428]" />
              </span>
              <h2 className="font-serif font-black text-base sm:text-lg text-[#382820] tracking-tight">
                Our Vision
              </h2>
            </div>

            <div className="space-y-1.5 text-[13.5px] sm:text-[15px] leading-[1.65] text-[#4A3528] font-medium">
              <p>
                At <strong className="text-[#2F6B3F] font-extrabold">Anaadi Eco Futures</strong>, we envision a world where timeless Indic wisdom and frontier technology work as one living system.
              </p>
              <p>
                At the heart of this ecosystem stands <strong className="text-[#C86428] font-extrabold">Gomātā</strong>—anchoring living soil, clean bio-energy, nourishment, and zero-waste rural life.
              </p>
              <p>
                <strong className="text-[#382820] font-extrabold">GoMitra</strong> bridges this sacred heritage with grounded AI, placing verified ethnoveterinary care directly in every Gausevak&apos;s hands.
              </p>
              <p>
                Instead of cold dashboards, we invite users into an interactive Gaushala that honours our partnership with animals, soil, and nature.
              </p>
              <p>
                Presented at the <strong className="text-[#3B4D6B] font-extrabold">Indic Futures Festival (IFF 27)</strong>, GoMitra is our living step on the <strong className="text-[#C86428] font-extrabold">Road to Gokul</strong>.
              </p>
              <p>
                When technology is guided by <strong className="text-[#8A5E0C] font-extrabold">Dharma</strong>, it does not replace nature—it heals, sustains, and regenerates our shared future.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION C: 4 Colour-Coded Vision Pillars (2×2 Grid) */}
        <section
          style={reveal(200)}
          className={`space-y-4 transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#382820] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D99B26]" />
              <span>Four Living Pillars</span>
            </h2>
            <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-[#79513A]">
              Integral Ecosystem
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.id}
                  style={{ transitionDelay: `${220 + idx * 55}ms` }}
                  className="group relative bg-[#FFFAED]/95 rounded-3xl border border-[#E9D4AE] shadow-card overflow-hidden transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-elevated"
                >
                  {/* Colored Top Accent Bar */}
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: pillar.accent }}
                    aria-hidden="true"
                  />

                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-11 h-11 rounded-2xl flex items-center justify-center border flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                        style={{
                          backgroundColor: pillar.softBg,
                          borderColor: pillar.borderTint,
                          color: pillar.accent,
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <h3 className="font-serif font-black text-lg sm:text-xl text-[#382820] tracking-tight">
                        {pillar.title}
                      </h3>
                    </div>

                    <ul className="space-y-2">
                      {pillar.chips.map(chip => (
                        <li
                          key={chip.term}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border transition-colors"
                          style={{
                            backgroundColor: pillar.softBg,
                            borderColor: pillar.borderTint,
                          }}
                        >
                          <span
                            className="text-xs sm:text-[13px] font-black tracking-tight"
                            style={{ color: pillar.badgeText }}
                          >
                            {chip.term}
                          </span>
                          <span className="text-[11px] sm:text-xs font-semibold text-[#4A3528] text-right">
                            {chip.desc}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION D: Circular Gaushala Ecosystem (6 Visual Icon Tiles) */}
        <section
          style={reveal(300)}
          className={`space-y-4 transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-1">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#382820] flex items-center gap-2">
              <Recycle className="w-5 h-5 text-[#2F6B3F]" />
              <span>Anaadi Gau &amp; Nandi Śālā — 6 Zero-Waste Practices</span>
            </h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B3F]">
              Circular Loop
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ZERO_WASTE_PRACTICES.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group bg-[#FFFAED]/95 rounded-2xl border border-[#E9D4AE] p-4 flex flex-col items-center text-center gap-2.5 shadow-card transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-elevated"
                >
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                    style={{
                      backgroundColor: item.softBg,
                      color: item.accent,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-xs sm:text-[13px] font-extrabold text-[#382820] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#79513A] font-medium leading-tight">
                      {item.caption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION E: The GoMitra Bridge (3-Step Visual Flow) */}
        <section
          style={reveal(370)}
          className={`space-y-4 transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="px-1">
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#382820] flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[#3B4D6B]" />
              <span>The GoMitra Bridge</span>
            </h2>
          </div>

          <div className="bg-[#FFFAED]/95 rounded-3xl border border-[#E9D4AE] shadow-card p-5 sm:p-6">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-4">
              {BRIDGE_STEPS.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <React.Fragment key={node.step}>
                    <div
                      className="flex-1 flex items-center gap-3.5 p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        backgroundColor: node.softBg,
                        borderColor: `${node.accent}35`,
                      }}
                    >
                      <span
                        className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 text-white shadow-sm"
                        style={{ backgroundColor: node.accent }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <span
                          className="text-[10px] font-black tracking-widest uppercase block"
                          style={{ color: node.accent }}
                        >
                          Step {node.step}
                        </span>
                        <h3 className="font-serif font-black text-sm sm:text-base text-[#382820] leading-tight">
                          {node.label}
                        </h3>
                        <p className="text-[11px] font-medium text-[#614337] mt-0.5">
                          {node.sub}
                        </p>
                      </div>
                    </div>

                    {idx < BRIDGE_STEPS.length - 1 && (
                      <div
                        className="flex items-center justify-center text-[#D99B26] flex-shrink-0"
                        aria-hidden="true"
                      >
                        <ArrowRight className="hidden md:block w-6 h-6" />
                        <ArrowDown className="md:hidden w-5 h-5" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION F: Official Links & Footer Strip */}
        <section
          style={reveal(430)}
          className={`bg-gradient-to-br from-[#FFFAED] to-[#F5E1BA]/65 rounded-3xl border border-[#E9D4AE] shadow-card p-6 sm:p-7 space-y-6 transform transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${revealClass}`}
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
            <a
              href="https://anaadi.org/ecofutures"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[50px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-[#2F6B3F] hover:bg-[#255632] text-white font-extrabold text-sm shadow-elevated transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <Sprout className="w-4 h-4 text-[#D9EED9]" />
              <span>Explore Anaadi Eco Futures</span>
              <ExternalLink className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="https://anaadi.org/iff27/"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[50px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#C86428] to-[#D99B26] hover:from-[#B3561F] hover:to-[#C58A1D] text-white font-extrabold text-sm shadow-elevated transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <Sun className="w-4 h-4 text-[#FFF6DC]" />
              <span>Indic Futures Festival (IFF 27)</span>
              <ExternalLink className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div className="pt-4 border-t border-[#E9D4AE] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-center sm:text-left">
              <img
                src="/images/logo.png"
                alt=""
                className="w-7 h-7 object-contain flex-shrink-0"
              />
              <p className="text-xs sm:text-sm font-extrabold text-[#382820]">
                GoMitra <span className="text-[#79513A] font-semibold">— An Anaadi Eco Futures Initiative</span>
              </p>
            </div>

            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#382820] hover:bg-[#4E352B] text-[#FFFAED] text-xs sm:text-sm font-extrabold shadow-sm transition-all duration-200 hover:-translate-x-0.5 active:scale-95"
              >
                <ArrowLeft className="w-4 h-4 text-[#D99B26]" />
                <span>Return to Gaushala</span>
              </button>
            ) : (
              <Link
                href="/"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#382820] hover:bg-[#4E352B] text-[#FFFAED] text-xs sm:text-sm font-extrabold shadow-sm transition-all duration-200 hover:-translate-x-0.5 active:scale-95"
              >
                <ArrowLeft className="w-4 h-4 text-[#D99B26]" />
                <span>Return to Gaushala</span>
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
