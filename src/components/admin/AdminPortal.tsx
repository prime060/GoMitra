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
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Veterinary Review & Audit Portal</span>
        </div>
        <h2 className="text-xl font-extrabold leading-tight">
          Knowledge Verification & Clinical Safety
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Only items signed off by registered veterinarians are activated for Surabhi AI RAG retrieval.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('verification')}
          className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'verification'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Book Verification Queue ({chunks.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-2.5 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'audit'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-gray-500 hover:text-gray-700'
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
              className={`p-4 rounded-2xl border transition shadow-sm space-y-2.5 ${
                chunk.is_verified
                  ? 'bg-white border-emerald-200 ring-1 ring-emerald-500/10'
                  : 'bg-amber-50/50 border-amber-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-gray-500 uppercase">
                    Go Sanjeevani • Page {chunk.page_number}
                  </span>
                  <h3 className="font-extrabold text-sm text-gray-900 leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                <span
                  className={`text-[10px] font-black px-2.5 py-1 rounded-full flex items-center space-x-1 ${
                    chunk.is_verified
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{chunk.is_verified ? 'Verified & Active' : 'Pending Sign-off'}</span>
                </span>
              </div>

              {/* Telugu Excerpt */}
              <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-gray-100 text-gray-800 font-telugu">
                {chunk.content_te}
              </div>

              {/* English Clinical Translation */}
              <div className="text-xs text-gray-600">
                <strong>Clinical Translation:</strong> {chunk.content_en}
              </div>

              {/* Ingredients Checklist */}
              <div className="text-xs">
                <span className="font-bold text-gray-700">Verified Ingredients:</span>{' '}
                <span className="text-emerald-800 font-medium">
                  {chunk.ingredients.join(', ')}
                </span>
              </div>

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => handleToggleVerify(chunk.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1 ${
                    chunk.is_verified
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{chunk.is_verified ? 'Revoke Sign-off' : 'Approve & Activate for AI'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between text-red-900 font-bold">
              <span>Incident #TR-9821: Acute Bloat with Gas Distress</span>
              <span className="text-[10px] text-gray-500 font-mono">10 mins ago</span>
            </div>
            <p className="text-gray-700">
              User query: &quot;ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది&quot;
            </p>
            <div className="text-red-700 font-semibold text-[11px]">
              Triage action: Intercepted red-flag. Displayed 1962 hotline. Blocked ungrounded generation.
            </div>
          </div>

          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between text-red-900 font-bold">
              <span>Incident #TR-9819: Calving Complication (Dystocia)</span>
              <span className="text-[10px] text-gray-500 font-mono">2 hours ago</span>
            </div>
            <p className="text-gray-700">
              User query: &quot;cow cannot deliver calf stuck inside for 6 hours&quot;
            </p>
            <div className="text-red-700 font-semibold text-[11px]">
              Triage action: Immediate veterinary summons triggered. Advised against manual traction.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
