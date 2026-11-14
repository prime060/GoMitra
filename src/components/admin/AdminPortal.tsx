'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHUNKS } from '@/lib/data/seed-book';
import { ShieldCheck, Check, AlertTriangle, FileText, UserCheck, Eye } from 'lucide-react';
import { BookChunk } from '@/lib/types';

export function AdminPortal() {
  const { language, t } = useApp();
  const [chunks, setChunks] = useState<BookChunk[]>(SEED_CHUNKS);
  const [activeTab, setActiveTab] = useState<'verification' | 'audit'>('verification');

  const handleToggleVerify = (chunkId: string) => {
    setChunks(prev =>
      prev.map(c => (c.id === chunkId ? { ...c, is_verified: !c.is_verified } : c))
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="bg-charcoal-900 text-white rounded-3xl p-5 shadow-card border border-charcoal-800">
        <div className="flex items-center space-x-2 text-nature-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Veterinary Review & Audit Portal</span>
        </div>
        <h2 className="text-xl font-black leading-tight">
          Knowledge Verification & Clinical Safety
        </h2>
        <p className="text-xs text-charcoal-300 mt-1 leading-relaxed">
          Registered veterinarians sign off on digitized Go Sanjeevani excerpts before they are queried by Surabhi AI.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-earth-200">
        <button
          onClick={() => setActiveTab('verification')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'verification'
              ? 'border-nature-700 text-nature-800'
              : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
          }`}
        >
          Book Verification Queue ({chunks.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'audit'
              ? 'border-nature-700 text-nature-800'
              : 'border-transparent text-charcoal-500 hover:text-charcoal-800'
          }`}
        >
          Emergency Triage Audit Logs
        </button>
      </div>

      {/* Content */}
      {activeTab === 'verification' ? (
        <div className="space-y-3">
          {chunks.map(chunk => (
            <div
              key={chunk.id}
              className={`p-5 rounded-3xl border transition shadow-card space-y-3 ${
                chunk.is_verified
                  ? 'bg-white border-nature-200 ring-1 ring-nature-500/10'
                  : 'bg-amber-50/60 border-amber-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-charcoal-500 uppercase">
                    Go Sanjeevani • Page {chunk.page_number}
                  </span>
                  <h3 className="font-extrabold text-sm text-charcoal-900 leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 ${
                    chunk.is_verified
                      ? 'bg-nature-100 text-nature-900 border border-nature-300'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{chunk.is_verified ? 'Verified & Active' : 'Pending Sign-off'}</span>
                </span>
              </div>

              {/* Telugu Excerpt */}
              <div className="text-xs bg-ivory-100 p-3 rounded-2xl border border-earth-200 text-charcoal-800 font-telugu">
                {chunk.content_te}
              </div>

              {/* English Clinical Translation */}
              <div className="text-xs text-charcoal-600">
                <strong>Clinical Translation:</strong> {chunk.content_en}
              </div>

              {/* Ingredients Checklist */}
              <div className="text-xs">
                <span className="font-bold text-charcoal-700">Verified Ingredients:</span>{' '}
                <span className="text-nature-900 font-semibold">
                  {chunk.ingredients.join(', ')}
                </span>
              </div>

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => handleToggleVerify(chunk.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 touch-target ${
                    chunk.is_verified
                      ? 'bg-earth-100 text-charcoal-700 hover:bg-earth-200'
                      : 'bg-nature-700 text-white hover:bg-nature-800 shadow-tactile'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{chunk.is_verified ? 'Revoke Sign-off' : 'Approve & Activate for AI'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 bg-red-50 border border-red-200 rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-red-950 font-black">
              <span>Incident #TR-9821: Acute Bloat with Gas Distress</span>
              <span className="text-[10px] text-charcoal-500 font-mono">10 mins ago</span>
            </div>
            <p className="text-charcoal-700">
              User query: &quot;ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది&quot;
            </p>
            <div className="text-red-700 font-bold text-[11px]">
              Triage action: Intercepted red-flag. Displayed 1962 hotline. Blocked ungrounded generation.
            </div>
          </div>

          <div className="p-4 bg-red-50 border border-red-200 rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-red-950 font-black">
              <span>Incident #TR-9819: Calving Complication (Dystocia)</span>
              <span className="text-[10px] text-charcoal-500 font-mono">2 hours ago</span>
            </div>
            <p className="text-charcoal-700">
              User query: &quot;cow cannot deliver calf stuck inside for 6 hours&quot;
            </p>
            <div className="text-red-700 font-bold text-[11px]">
              Triage action: Immediate veterinary summons triggered. Advised against manual traction.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
