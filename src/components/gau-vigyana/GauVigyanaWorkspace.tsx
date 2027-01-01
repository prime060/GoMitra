'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Wheat,
  Package,
  Pill,
  Search,
  MapPin,
  X,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react';
import {
  GAU_VIGYANA_DATA,
  BREED_REGIONS,
  BREED_ASSET_MANIFEST,
  PRODUCT_ASSET_MANIFEST,
  BreedEntry,
  ProductEntry,
  GauVigyanaTabId,
  filterBreeds,
  filterProducts,
  resolveGauVigyanaTab,
} from '@/lib/data/gau-vigyana';
import { BreedDetailSheet } from './BreedDetailSheet';
import { ProductDetailSheet } from './ProductDetailSheet';
import { NutritionSection } from '@/components/nutrition/NutritionSection';

const PAGE_BATCH_SIZE = 6;

const TAB_ITEMS: {
  id: GauVigyanaTabId;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: 'breeds', label: 'Indian Breeds', Icon: BookOpen },
  { id: 'nutrition', label: 'Nutrition', Icon: Wheat },
  { id: 'products', label: 'Gau Products', Icon: Package },
  { id: 'medicine', label: 'Medicine', Icon: Pill },
];

export function GauVigyanaWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlTab = useMemo(() => resolveGauVigyanaTab(new URLSearchParams(searchParams.toString())), [searchParams]);
  const [activeTab, setActiveTab] = useState<GauVigyanaTabId>(urlTab);

  // Sync local state on Back / Forward / direct reload
  useEffect(() => {
    setActiveTab(urlTab);
  }, [urlTab]);

  // Preserve independent per-tab scroll positions across tab switches in current session
  const scrollPositionsRef = useRef<Record<GauVigyanaTabId, number>>({
    breeds: 0,
    nutrition: 0,
    products: 0,
    medicine: 0,
  });

  const handleSelectTab = useCallback(
    (nextTab: GauVigyanaTabId) => {
      if (nextTab === activeTab) return;
      if (typeof window !== 'undefined') {
        scrollPositionsRef.current[activeTab] = window.scrollY;
      }

      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set('tab', nextTab);
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const targetUrl = `/nutrition?${nextParams.toString()}${hash}`;

      setActiveTab(nextTab);
      router.push(targetUrl, { scroll: false });

      if (typeof window !== 'undefined') {
        const restoreY = scrollPositionsRef.current[nextTab] || 0;
        requestAnimationFrame(() => window.scrollTo({ top: restoreY, behavior: 'auto' }));
      }
    },
    [activeTab, router, searchParams]
  );

  // Indian Breeds state
  const [breedQuery, setBreedQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All regions');
  const [visibleBreedCount, setVisibleBreedCount] = useState(PAGE_BATCH_SIZE);
  const [activeBreed, setActiveBreed] = useState<BreedEntry | null>(null);
  const breedTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Reset pagination whenever search or region filter changes
  useEffect(() => {
    setVisibleBreedCount(PAGE_BATCH_SIZE);
  }, [breedQuery, selectedRegion]);

  const filteredBreeds = useMemo(
    () => filterBreeds(GAU_VIGYANA_DATA.breeds, breedQuery, selectedRegion),
    [breedQuery, selectedRegion]
  );

  const visibleBreeds = useMemo(
    () => filteredBreeds.slice(0, visibleBreedCount),
    [filteredBreeds, visibleBreedCount]
  );

  const remainingBreeds = Math.max(0, filteredBreeds.length - visibleBreeds.length);

  // Gau Products state
  const [productQuery, setProductQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<ProductEntry | null>(null);
  const productTriggerRef = useRef<HTMLButtonElement | null>(null);

  const filteredProducts = useMemo(
    () => filterProducts(GAU_VIGYANA_DATA.products, productQuery),
    [productQuery]
  );

  const closeBreedSheet = useCallback(() => {
    setActiveBreed(null);
    requestAnimationFrame(() => breedTriggerRef.current?.focus());
  }, []);

  const closeProductSheet = useCallback(() => {
    setActiveProduct(null);
    requestAnimationFrame(() => productTriggerRef.current?.focus());
  }, []);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (idx + delta + TAB_ITEMS.length) % TAB_ITEMS.length;
      const nextTab = TAB_ITEMS[nextIdx].id;
      handleSelectTab(nextTab);
      const nextBtn = document.getElementById(`gv-tab-${nextTab}`);
      nextBtn?.focus();
    }
  };

  return (
    <div className="w-full px-4 lg:px-8 py-5 sm:py-6 pb-28 md:pb-12 space-y-5 bg-[#FAF7EF] min-h-[calc(100dvh-72px)]">
      {/* Page Title */}
      <div className="space-y-4">
        <h1 className="gm-heading text-[34px] leading-[1.15] font-bold text-[#214D3C]">
          Gau Vigyana
        </h1>

        {/* Four Linked Tabs — single row on desktop, wrapping cleanly on phones */}
        <div
          role="tablist"
          aria-label="Gau Vigyana sections"
          className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2 border-b border-[#E7E0D3] pb-3"
        >
          {TAB_ITEMS.map(({ id, label, Icon }, idx) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                id={`gv-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`gv-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => handleSelectTab(id)}
                onKeyDown={e => handleTabKeyDown(e, idx)}
                className={`min-h-[44px] px-4 rounded-[12px] inline-flex items-center justify-center sm:justify-start gap-2 text-[14px] font-bold whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7EF] ${
                  selected
                    ? 'bg-[#214D3C] text-white'
                    : 'bg-[#FFFEFA] text-[#30271F] border border-[#E7E0D3] hover:bg-[#E9F0E1] hover:text-[#214D3C]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: INDIAN BREEDS (kept mounted via hidden to preserve search/scroll/pagination) */}
      <div
        id="gv-panel-breeds"
        role="tabpanel"
        aria-labelledby="gv-tab-breeds"
        hidden={activeTab !== 'breeds'}
        className="space-y-5"
      >
        {/* Toolbar: Title/subtitle left + search/region filter right */}
        <div className="space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="gm-heading text-[26px] leading-tight text-[#214D3C]">
                Indian Breeds
              </h2>
              <p className="text-[16px] leading-[1.5] text-[#30271F]">
                Honouring the cows and bulls of Bharat.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-[330px]">
                <Search
                  className="w-[18px] h-[18px] text-[#70685E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.8}
                />
                <input
                  type="search"
                  value={breedQuery}
                  onChange={e => setBreedQuery(e.target.value)}
                  placeholder="Search by breed or native region"
                  aria-label="Search by breed or native region"
                  className="w-full h-11 pl-10 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3] text-[14px] text-[#30271F] placeholder-[#70685E] focus:outline-none focus:border-[#214D3C]"
                />
                {breedQuery && (
                  <button
                    type="button"
                    onClick={() => setBreedQuery('')}
                    aria-label="Clear breed search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#70685E] hover:text-[#30271F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="relative sm:w-[190px]">
                <select
                  value={selectedRegion}
                  onChange={e => setSelectedRegion(e.target.value)}
                  aria-label="Filter breeds by region"
                  style={{ appearance: 'none', WebkitAppearance: 'none', backgroundImage: 'none' }}
                  className="w-full h-11 !appearance-none pl-3.5 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3] text-[14px] font-semibold text-[#30271F] focus:outline-none focus:border-[#214D3C] cursor-pointer"
                >
                  {BREED_REGIONS.map(region => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#70685E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.8}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#70685E]">
            <p>Features vary between animals. Appearance alone cannot confirm ancestry.</p>
            <span className="font-semibold text-[#30271F]">
              {filteredBreeds.length === 0
                ? '0 breeds'
                : `Showing ${visibleBreeds.length} of ${filteredBreeds.length} breeds`}
            </span>
          </div>
        </div>

        {/* Results Grid: 1 col (<700px), 2 cols (700-1079px), 3 cols (>=1080px) */}
        {filteredBreeds.length === 0 ? (
          <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E0D3] p-8 text-center space-y-3">
            <p className="text-[18px] font-bold text-[#30271F]">No matching breeds</p>
            <button
              type="button"
              onClick={() => {
                setBreedQuery('');
                setSelectedRegion('All regions');
              }}
              className="min-h-[44px] px-5 rounded-[12px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[14px] font-bold transition-colors duration-150"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 min-[700px]:grid-cols-2 min-[1080px]:grid-cols-3 gap-5 items-stretch">
              {visibleBreeds.map((breed, idx) => {
                const asset = BREED_ASSET_MANIFEST[breed.slug];
                const hasImage = Boolean(asset?.path && asset.status !== 'pending');
                return (
                  <button
                    key={breed.slug}
                    type="button"
                    onClick={e => {
                      breedTriggerRef.current = e.currentTarget;
                      setActiveBreed(breed);
                    }}
                    className="h-full text-left flex flex-col rounded-[20px] bg-[#FFFEFA] border border-[#E7E0D3] shadow-[0_2px_10px_rgba(48,39,31,0.04)] overflow-hidden hover:border-[#214D3C]/50 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C]"
                  >
                    {/* 1. Large wide 16:9 image (cow left, bull right) */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#E9F0E1] flex-shrink-0">
                      {hasImage && asset?.path ? (
                        <>
                          <img
                            src={asset.path}
                            alt={asset.alt}
                            width={asset.width || 1600}
                            height={asset.height || 900}
                            loading={idx < 3 ? 'eager' : 'lazy'}
                            className="w-full h-full object-cover object-center"
                          />
                          {asset.status === 'ai-generated' && (
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#30271F]/75 text-[#FFFEFA] text-[12px] font-medium">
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

                    {/* Card body — NO line clamping! */}
                    <div className="p-5 flex-1 flex flex-col gap-3.5">
                      {/* 2. Exact breed name + 3. MapPin & origin */}
                      <div className="space-y-1.5">
                        <h3 className="gm-heading text-[24px] leading-tight font-bold text-[#214D3C]">
                          {breed.name}
                        </h3>
                        <p className="text-[14px] leading-[1.4] text-[#70685E] flex items-start gap-1.5">
                          <MapPin
                            className="w-4 h-4 text-[#914721] flex-shrink-0 mt-0.5"
                            strokeWidth={1.8}
                          />
                          <span>{breed.origin}</span>
                        </p>
                      </div>

                      {/* 4. How they help */}
                      <div className="space-y-0.5">
                        <div className="text-[14px] font-bold text-[#914721]">
                          How they help
                        </div>
                        <p className="text-[16px] leading-[1.5] text-[#30271F]">
                          {breed.howTheyHelp}
                        </p>
                      </div>

                      {/* 5. How to identify */}
                      <div className="space-y-0.5">
                        <div className="text-[14px] font-bold text-[#914721]">
                          How to identify
                        </div>
                        <p className="text-[16px] leading-[1.5] text-[#30271F]">
                          {breed.howToIdentify}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {remainingBreeds > 0 && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleBreedCount(c => c + PAGE_BATCH_SIZE)}
                  className="min-h-[44px] px-6 rounded-[12px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[14px] font-bold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C]"
                >
                  Show {Math.min(PAGE_BATCH_SIZE, remainingBreeds)} more
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* TAB 2: NUTRITION (keeps existing calculator & ingredient library mounted with zero loss) */}
      <div
        id="gv-panel-nutrition"
        role="tabpanel"
        aria-labelledby="gv-tab-nutrition"
        hidden={activeTab !== 'nutrition'}
      >
        <NutritionSection embedded />
      </div>

      {/* TAB 3: GAU PRODUCTS */}
      <div
        id="gv-panel-products"
        role="tabpanel"
        aria-labelledby="gv-tab-products"
        hidden={activeTab !== 'products'}
        className="space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="gm-heading text-[26px] leading-tight text-[#214D3C]">
              Gau Products
            </h2>
            <p className="text-[16px] leading-[1.5] text-[#30271F]">
              From the goshala to our homes, farms and daily rituals.
            </p>
          </div>

          <div className="relative w-full lg:w-[290px]">
            <Search
              className="w-[18px] h-[18px] text-[#70685E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              type="search"
              value={productQuery}
              onChange={e => setProductQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search Gau Products"
              className="w-full h-11 pl-10 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E0D3] text-[15px] text-[#30271F] placeholder-[#70685E] focus:outline-none focus:border-[#214D3C]"
            />
            {productQuery && (
              <button
                type="button"
                onClick={() => setProductQuery('')}
                aria-label="Clear product search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#70685E] hover:text-[#30271F]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 min-[700px]:grid-cols-2 min-[1080px]:grid-cols-3 gap-5 items-stretch">
          {filteredProducts.map(product => {
            const asset = PRODUCT_ASSET_MANIFEST[product.slug];
            const hasImage = Boolean(asset?.path && asset.status !== 'pending');
            return (
              <button
                key={product.slug}
                type="button"
                onClick={e => {
                  productTriggerRef.current = e.currentTarget;
                  setActiveProduct(product);
                }}
                className="h-full text-left flex flex-col rounded-[20px] bg-[#FFFEFA] border border-[#E7E0D3] shadow-[0_2px_10px_rgba(48,39,31,0.04)] overflow-hidden hover:border-[#214D3C]/50 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#214D3C]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#E9F0E1] flex-shrink-0">
                  {hasImage && asset?.path ? (
                    <>
                      <img
                        src={asset.path}
                        alt={asset.alt}
                        width={asset.width || 1600}
                        height={asset.height || 900}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                      {asset.status === 'ai-generated' && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#30271F]/75 text-[#FFFEFA] text-[12px] font-medium">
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

                <div className="p-5 flex-1 flex flex-col gap-2">
                  <span className="text-[14px] font-bold text-[#914721]">
                    {product.category}
                  </span>
                  <h3 className="gm-heading text-[24px] leading-tight font-bold text-[#214D3C]">
                    {product.name}
                  </h3>
                  {product.badge && (
                    <span className="w-fit inline-flex items-center px-2.5 py-1 rounded-full bg-[#E9F0E1] border border-[#D4DFC8] text-[#214D3C] text-[13px] font-semibold">
                      {product.badge}
                    </span>
                  )}
                  <p className="text-[16px] leading-[1.5] text-[#30271F] pt-1">
                    {product.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 4: MEDICINE — INTENTIONALLY COMPLETELY EMPTY */}
      <div
        id="gv-panel-medicine"
        role="tabpanel"
        aria-labelledby="gv-tab-medicine"
        hidden={activeTab !== 'medicine'}
      />

      {/* Detail Sheets */}
      <BreedDetailSheet
        breed={activeBreed}
        asset={activeBreed ? BREED_ASSET_MANIFEST[activeBreed.slug] : undefined}
        register={GAU_VIGYANA_DATA.breedRegister}
        onClose={closeBreedSheet}
      />

      <ProductDetailSheet
        product={activeProduct}
        asset={activeProduct ? PRODUCT_ASSET_MANIFEST[activeProduct.slug] : undefined}
        onClose={closeProductSheet}
      />
    </div>
  );
}
