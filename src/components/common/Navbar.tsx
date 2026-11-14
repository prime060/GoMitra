'use client';

import React from 'react';
import { useApp } from '@/lib/context/AppContext';
import { PhoneCall, WifiOff, Globe, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function Navbar() {
  const { language, setLanguage, t, isOnline } = useApp();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-emerald-100 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between">
        {/* Logo and Brand */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
            🐄
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-extrabold text-xl text-emerald-950 tracking-tight leading-none">
                GoMitra
              </h1>
              <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                గో సంజీవని
              </span>
            </div>
            <p className="text-[11px] text-gray-500 font-medium">
              {language === 'te' ? 'గో సంజీవని ఆయుర్వేద సంరక్షణ' : language === 'hi' ? 'गो संजीवनी पारंपरिक पशु स्वास्थ्य' : 'Go Sanjeevani Care'}
            </p>
          </div>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Offline Indicator */}
          {!isOnline && (
            <div className="flex items-center space-x-1 px-2 py-1 bg-amber-100 border border-amber-300 rounded-full text-amber-800 text-xs font-semibold">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline</span>
            </div>
          )}

          {/* Emergency 1962 One-Touch Call */}
          <a
            href="tel:1962"
            className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-full text-xs font-bold shadow transition animate-pulse"
            title="Pashu Arogya Seva Hotline 1962"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>1962</span>
          </a>

          {/* Tri-Lingual Switcher */}
          <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200">
            <button
              onClick={() => setLanguage('te')}
              className={`px-2 py-1 text-xs font-bold rounded-md transition ${
                language === 'te'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-emerald-700'
              }`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 text-xs font-bold rounded-md transition ${
                language === 'hi'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-emerald-700'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 text-xs font-bold rounded-md transition ${
                language === 'en'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-emerald-700'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Top Safety Educational Disclaimer Bar */}
      <div className="bg-emerald-800 text-emerald-50 text-[11px] py-1 px-4 text-center font-medium flex items-center justify-center space-x-1">
        <span>🛡️</span>
        <span>{t.disclaimer}</span>
      </div>
    </header>
  );
}
