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
      <div className="bg-gradient-to-r from-[#D76A2E] via-[#B85A2B] to-[#79513A] text-white rounded-2xl p-4 shadow-sm border border-[#E8B49B]">
        <div className="flex items-center space-x-2 text-[#FFF8B4] text-xs font-bold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4" />
          <span>{t.nutrition.title}</span>
        </div>
        <h2 className="text-xl font-extrabold leading-tight">
          {language === 'te' ? 'సహజ మేత & పోషకాహార కాలిక్యులేటర్' : 'Natural Ration & Feeding Guide'}
        </h2>
        <p className="text-xs text-[#FFF8B4] mt-1 font-medium">
          {t.nutrition.subtitle}
        </p>
      </div>

      {/* Input Sliders */}
      <div className="bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] p-4 shadow-sm space-y-4">
        {/* Cow Weight Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
            <span>{t.nutrition.bodyWeight}</span>
            <span className="text-[#382820] font-extrabold text-sm bg-[#FFF8B4] px-2.5 py-0.5 rounded-lg border border-[#E9D4AE]">
              {weight} kg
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
            <span>200 kg (Small / Punganur)</span>
            <span>380 kg (Ongole / Gir)</span>
            <span>550 kg (Heavy Desi / Buffalo)</span>
          </div>
        </div>

        {/* Milk Yield Slider */}
        <div className="space-y-1.5 pt-2 border-t border-[#E9D4AE]">
          <div className="flex justify-between items-center text-xs font-bold text-[#382820]">
            <span>{t.nutrition.milkYield}</span>
            <span className="text-[#382820] font-extrabold text-sm bg-[#FFF8B4] px-2.5 py-0.5 rounded-lg border border-[#E9D4AE]">
              {milkYield} L / day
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
            <span>0 L (Dry Period)</span>
            <span>8 L (Average)</span>
            <span>25 L (High Yield)</span>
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
            {greenFodder} <span className="text-sm font-semibold text-[#79513A]">kg/day</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {language === 'te' ? 'నేపియర్, జొన్న, లూసర్న్ గడ్డి' : 'Napier, Sorghum, or Cowpea'}
          </p>
        </div>

        {/* Dry Fodder */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#B85A2B] text-xs font-bold">
            <Wheat className="w-4 h-4 text-[#B85A2B]" />
            <span>{t.nutrition.dryFodder}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {dryFodder} <span className="text-sm font-semibold text-[#79513A]">kg/day</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {language === 'te' ? 'వరి గడ్డి లేదా జొన్న చొప్ప' : 'Paddy or Wheat straw'}
          </p>
        </div>

        {/* Concentrate Feed */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#D76A2E] text-xs font-bold">
            <Sparkles className="w-4 h-4 text-[#D76A2E]" />
            <span>{t.nutrition.concentrate}</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {concentrate} <span className="text-sm font-semibold text-[#79513A]">kg/day</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {language === 'te' ? 'గింజల పిండి, తవుడు, చెక్క' : 'Grain mix + oilcake + bran'}
          </p>
        </div>

        {/* Clean Water */}
        <div className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center space-x-1.5 text-[#1976D2] text-xs font-bold">
            <Droplets className="w-4 h-4 text-[#1976D2]" />
            <span>Clean Fresh Water</span>
          </div>
          <div className="text-2xl font-extrabold text-[#382820]">
            {waterLiters} <span className="text-sm font-semibold text-[#79513A]">Liters</span>
          </div>
          <p className="text-[11px] text-[#79513A]">
            {language === 'te' ? 'రోజులో 3-4 సార్లు స్వచ్ఛమైన నీరు' : 'Clean ad-libitum water'}
          </p>
        </div>
      </div>

      {/* Minerals and Salt */}
      <div className="bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] p-4 shadow-sm flex items-center justify-between text-xs">
        <div>
          <h4 className="font-bold text-[#382820]">
            {language === 'te' ? 'ఖనిజ లవణాలు & ఉప్పు' : 'Mineral Mixture & Common Salt'}
          </h4>
          <p className="text-[#79513A] text-[11px]">
            {language === 'te' ? 'ప్రతిరోజూ దాణాలో కలపవలసిన మోతాదు' : 'Daily supplement in concentrate'}
          </p>
        </div>
        <div className="text-right">
          <span className="font-black text-[#B85A2B] text-base">{mineralMixture}g</span> Mineral + <span className="font-black text-[#B85A2B] text-base">{salt}g</span> Salt
        </div>
      </div>

      {/* Traditional Galactagogue Highlight Card from Go Sanjeevani */}
      <div className="bg-[#FFF8B4]/70 border border-[#E9D4AE] rounded-2xl p-4 shadow-sm space-y-2">
        <div className="flex items-center space-x-2 text-[#79513A] font-extrabold text-xs uppercase">
          <Wheat className="w-4 h-4 text-[#B85A2B]" />
          <span>
            {language === 'te' ? 'గో సంజీవని ప్రత్యేక సహజ పాల వృద్ధి సూత్రం' : 'Go Sanjeevani Traditional Milk Booster'}
          </span>
        </div>
        <p className="text-xs text-[#382820] leading-relaxed font-medium">
          {language === 'te'
            ? 'ఈనిన 15 రోజుల తర్వాత: మొలకెత్తిన మెంతులు (150 గ్రాములు) ఉడికించి, బెల్లం (100 గ్రాములు), శతావరి చూర్ణం (25 గ్రాములు) కలిపి బియ్యపు గంజిలో సాయంత్రం వేళ ఇవ్వడం వలన పాల నాణ్యత మరియు పరిమాణం సహజంగా మెరుగుపడుతుంది. (గో సంజీవని, పేజీ 95).'
            : 'Post-calving vitality: Sprouted Fenugreek seeds (150g) boiled soft with organic jaggery (100g) and Shatavari powder (25g) in rice gruel fed in the evening supports natural milk letdown and cow health. (Go Sanjeevani, Page 95).'}
        </p>
      </div>
    </div>
  );
}
