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
      <div className="bg-[#382820] text-white rounded-3xl p-5 shadow-card border border-[#79513A]">
        <div className="flex items-center space-x-2 text-[#EAF3DF] text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4 text-[#81ae46]" />
          <span>Veterinary Review & Audit Portal</span>
        </div>
        <h2 className="text-xl font-black leading-tight text-white">
          Knowledge Verification & Clinical Safety
        </h2>
        <p className="text-xs text-[#F5E1BA] mt-1 leading-relaxed font-medium">
          Registered veterinarians sign off on digitized Go Sanjeevani excerpts before they are queried by Surabhi AI.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E9D4AE]">
        <button
          onClick={() => setActiveTab('verification')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'verification'
              ? 'border-[#B85A2B] text-[#B85A2B] font-extrabold'
              : 'border-transparent text-[#79513A] hover:text-[#382820]'
          }`}
        >
          Book Verification Queue ({chunks.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'audit'
              ? 'border-[#B85A2B] text-[#B85A2B] font-extrabold'
              : 'border-transparent text-[#79513A] hover:text-[#382820]'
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
                  ? 'bg-[#FFFAED] border-[#E9D4AE]'
                  : 'bg-[#81ae46]/20 border-[#81ae46]/30'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#79513A] uppercase">
                    Go Sanjeevani • Page {chunk.page_number}
                  </span>
                  <h3 className="font-extrabold text-sm text-[#382820] leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 ${
                    chunk.is_verified
                      ? 'bg-[#E2F0E6] text-[#2E7D32] border border-[#2E7D32]/20'
                      : 'bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{chunk.is_verified ? 'Verified & Active' : 'Pending Sign-off'}</span>
                </span>
              </div>

              {/* Telugu Excerpt */}
              <div className="text-xs bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE] text-[#382820] font-telugu">
                {chunk.content_te}
              </div>

              {/* English Clinical Translation */}
              <div className="text-xs text-[#5C3A27]">
                <strong className="text-[#382820]">Clinical Translation:</strong> {chunk.content_en}
              </div>

              {/* Ingredients Checklist */}
              <div className="text-xs">
                <span className="font-bold text-[#382820]">Verified Ingredients:</span>{' '}
                <span className="text-[#B85A2B] font-semibold">
                  {chunk.ingredients.join(', ')}
                </span>
              </div>

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => handleToggleVerify(chunk.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 touch-target ${
                    chunk.is_verified
                      ? 'bg-[#F5E1BA] text-[#79513A] hover:bg-[#E9D4AE] border border-[#E9D4AE]'
                      : 'bg-[#FFBC4C] text-[#382820] hover:bg-[#FFB033] shadow-tactile font-black'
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
          <div className="p-4 bg-[#FDEDEC] border border-[#F5B7B1] rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#78281F] font-black">
              <span>Incident #TR-9821: Acute Bloat with Gas Distress</span>
              <span className="text-[10px] text-[#79513A] font-mono">10 mins ago</span>
            </div>
            <p className="text-[#382820]">
              User query: &quot;ఆవు కడుపు ఉబ్బరంతో బాధపడుతోంది, శ్వాస తీసుకోవడం కష్టంగా ఉంది&quot;
            </p>
            <div className="text-[#C0392B] font-bold text-[11px]">
              Triage action: Intercepted red-flag. Displayed 1962 hotline. Blocked ungrounded generation.
            </div>
          </div>

          <div className="p-4 bg-[#FDEDEC] border border-[#F5B7B1] rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#78281F] font-black">
              <span>Incident #TR-9819: Calving Complication (Dystocia)</span>
              <span className="text-[10px] text-[#79513A] font-mono">2 hours ago</span>
            </div>
            <p className="text-[#382820]">
              User query: &quot;cow cannot deliver calf stuck inside for 6 hours&quot;
            </p>
            <div className="text-[#C0392B] font-bold text-[11px]">
              Triage action: Immediate veterinary summons triggered. Advised against manual traction.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
