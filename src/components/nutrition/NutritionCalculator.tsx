'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Calculator, Droplets, Leaf, Wheat, Sparkles } from 'lucide-react';

export function NutritionCalculator() {
  const { language, t } = useApp();
  const [weight, setWeight] = useState<number>(380); // default Desi cow weight in kg
  const [milkYield, setMilkYield] = useState<number>(8); // default milk yield in litres

  // Calculation formulas
  const dryMatter = (weight * 0.025) + (milkYield * 0.3);
  const greenFodder = Math.round(weight * 0.04 + milkYield * 1.2);
  const dryFodder = Math.round(weight * 0.012);
  const concentrate = Math.max(1.5, Math.round((milkYield * 0.4) + 1.2 * 10) / 10);
  const mineralMixture = Math.round(50 + milkYield * 5); // grams
  const salt = 30; // grams
  const waterLiters = Math.round(35 + milkYield * 3.5);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="bg-[#614337] text-white rounded-2xl p-4 shadow-sm border border-[#4E352B]">
        <div className="flex items-center space-x-2 text-[#EAF3DF] text-xs font-bold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4 text-[#81ae46]" />
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="text-xl font-extrabold leading-tight">
          {t.nutrition.headerHeading}
        </h2>
        <p className="text-xs text-[#F5E1BA] mt-1 font-medium">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Input Sliders */}
      <div className="bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] p-4 shadow-sm space-y-4">
        {/* Cow Weight Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
            <span>{t.nutrition.bodyWeight}</span>
            <span className="text-[#24420A] font-extrabold text-sm bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg border border-[#81ae46]/30">
              {weight} {language === 'te' ? 'కిలోలు' : language === 'hi' ? 'किग्रा' : 'kg'}
            </span>
          </div>
          <input
            type="range"
            min={200}
            max={650}
            step={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full h-2 bg-[#E9D4AE] rounded-lg appearance-none cursor-pointer accent-[#B85A2B]"
          />
          <div className="flex justify-between text-[10px] text-[#79513A] font-medium">
            <span>{t.nutrition.weightRange.small}</span>
            <span>{t.nutrition.weightRange.desi}</span>
            <span>{t.nutrition.weightRange.crossbred}</span>
          </div>
        </div>

        {/* Milk Yield Slider */}
        <div className="space-y-1.5 pt-2 border-t border-[#E9D4AE]">
          <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
            <span>{t.nutrition.milkYield}</span>
            <span className="text-[#24420A] font-extrabold text-sm bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg border border-[#81ae46]/30">
              {milkYield} {language === 'te' ? 'లీ' : language === 'hi' ? 'ली' : 'L'} / {t.nutrition.dayUnit}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={25}
            step={1}
            value={milkYield}
            onChange={(e) => setMilkYield(Number(e.target.value))}
            className="w-full h-2 bg-[#E9D4AE] rounded-lg appearance-none cursor-pointer accent-[#B85A2B]"
          />
          <div className="flex justify-between text-[10px] text-[#79513A] font-medium">
            <span>{t.nutrition.yieldRange.dry}</span>
            <span>{t.nutrition.yieldRange.avg}</span>
            <span>{t.nutrition.yieldRange.high}</span>
          </div>
        </div>
      </div>

      {/* Daily Ration Calculation Results */}
      <div className="grid grid-cols-2 gap-3">
        {/* Green Fodder */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#2E7D32] text-xs font-bold">
            <Leaf className="w-4 h-4 text-[#2E7D32]" />
            <span>{t.nutrition.greenFodder}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {greenFodder} <span className="text-sm font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {t.nutrition.greenFodderHint}
          </p>
        </div>

        {/* Dry Fodder */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#B85A2B] text-xs font-bold">
            <Wheat className="w-4 h-4 text-[#B85A2B]" />
            <span>{t.nutrition.dryFodder}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {dryFodder} <span className="text-sm font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {t.nutrition.dryFodderHint}
          </p>
        </div>

        {/* Concentrate Feed */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#D76A2E] text-xs font-bold">
            <Sparkles className="w-4 h-4 text-[#D76A2E]" />
            <span>{t.nutrition.concentrate}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {concentrate} <span className="text-sm font-semibold text-[#79513A]">{t.nutrition.kgPerDay}</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {t.nutrition.concentrateHint}
          </p>
        </div>

        {/* Clean Water */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#1976D2] text-xs font-bold">
            <Droplets className="w-4 h-4 text-[#1976D2]" />
            <span>{t.nutrition.cleanWater}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {waterLiters} <span className="text-sm font-semibold text-[#79513A]">{t.nutrition.litersUnit}</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {t.nutrition.waterHint}
          </p>
        </div>
      </div>

      {/* Minerals and Salt */}
      <div className="bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] p-4 shadow-sm flex items-center justify-between text-xs">
        <div>
          <h4 className="font-bold text-[#382820]">
            {t.nutrition.mineralMix}
          </h4>
          <p className="text-[#79513A] text-[11px]">
            {t.nutrition.mineralDailyHint}
          </p>
        </div>
        <div className="text-right">
          <span className="font-black text-[#B85A2B] text-base">{mineralMixture}{language === 'te' ? 'గ్రా' : language === 'hi' ? 'ग्राम' : 'g'}</span> {t.nutrition.mineralUnitLabel} + <span className="font-black text-[#B85A2B] text-base">{salt}{language === 'te' ? 'గ్రా' : language === 'hi' ? 'ग्राम' : 'g'}</span> {t.nutrition.saltUnitLabel}
        </div>
      </div>

      {/* Traditional Galactagogue Highlight Card */}
      <div className="bg-[#81ae46]/20 border border-[#81ae46]/30 rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center space-x-2 text-[#24420A] font-extrabold text-xs uppercase">
          <Wheat className="w-4 h-4 text-[#3B5E1A]" />
          <span>
            {language === 'te'
              ? 'ప్రత్యేక సహజ పాల వృద్ధి సూత్రం'
              : language === 'hi'
              ? 'विशेष प्राकृतिक दूध वृद्धि सूत्र'
              : 'Traditional Milk Booster Formula'}
          </span>
        </div>
        <p className="text-xs text-[#382820] leading-relaxed font-medium">
          {language === 'te'
            ? 'ఈనిన 15 రోజుల తర్వాత: మొలకెత్తిన మెంతులు (150 గ్రాములు) ఉడికించి, బెల్లం (100 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు) కలిపి బియ్యపు గంజిలో సాయంత్రం వేళ ఇవ్వడం వలన పాల నాణ్యత మరియు పరిమాణం సహజంగా మెరుగుపడుతుంది. (పేజీ 95).'
            : language === 'hi'
            ? 'ब्यात के 15 दिनों बाद: अंकुरित मेथी (150 ग्राम) उबालकर उसमें गुड़ (100 ग्राम) और शतावरी चूर्ण (25 ग्राम) मिलाकर शाम को चावल की कांजी में देने से दूध की गुणवत्ता और मात्रा प्राकृतिक रूप से बढ़ती है। (पृष्ठ 95)।'
            : 'Post-calving vitality: Sprouted Fenugreek seeds (150g) boiled soft with organic jaggery (100g) and Shatavari powder (25g) in rice gruel fed in the evening supports natural milk letdown and cow health. (Page 95).'}
        </p>
      </div>
    </div>
  );
}
