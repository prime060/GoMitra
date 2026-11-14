'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_COMMUNITY_CASES } from '@/lib/data/sample-cases';
import { CommunityCase, RecoveryMilestone } from '@/lib/types';
import { 
  Users, ThumbsUp, MessageSquare, AlertTriangle, Plus, X, 
  CheckCircle2, Clock, ShieldCheck, ChevronDown, ChevronUp, Camera
} from 'lucide-react';

export function CommunitySection() {
  const { language, t } = useApp();
  const [cases, setCases] = useState<CommunityCase[]>(SAMPLE_COMMUNITY_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(cases[0]?.id || null);
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);

  // New Case form state
  const [newFarmerName, setNewFarmerName] = useState('');
  const [newVillage, setNewVillage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newBreed, setNewBreed] = useState('Ongole (ఒంగోలు)');
  const [newPhotoUrl, setNewPhotoUrl] = useState('https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80');

  const handleUpvote = (caseId: string) => {
    setCases(prev =>
      prev.map(c => (c.id === caseId ? { ...c, helpful_votes: c.helpful_votes + 1 } : c))
    );
  };

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const newCase: CommunityCase = {
      id: `case-${Date.now()}`,
      farmer_name: newFarmerName.trim() || 'Farmer Caretaker',
      village_state: newVillage.trim() || 'Andhra Pradesh',
      title_en: newTitle.trim(),
      title_te: newTitle.trim(),
      title_hi: newTitle.trim(),
      description_en: newDescription.trim(),
      description_te: newDescription.trim(),
      description_hi: newDescription.trim(),
      photo_url: newPhotoUrl,
      cattle_breed: newBreed,
      condition_category: 'Observed Care',
      helpful_votes: 1,
      created_at: 'Just now',
      is_sample_data: true,
      recovery_updates: [
        {
          day_number: 1,
          title_en: 'Day 1: Observation',
          title_te: 'మొదటి రోజు: పరిశీలన',
          description_en: newDescription.trim(),
          description_te: newDescription.trim(),
          status: 'observed'
        }
      ],
      community_responses: []
    };

    setCases([newCase, ...cases]);
    setSelectedCaseId(newCase.id);
    setShowNewCaseModal(false);
    setNewTitle('');
    setNewDescription('');
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1 text-nature-800 text-[11px] font-bold uppercase tracking-wider mb-0.5">
            <Users className="w-3.5 h-3.5" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl font-black text-charcoal-900 leading-tight">
            {t.community.title}
          </h2>
          <p className="text-xs text-charcoal-500 font-medium">
            {t.community.subtitle}
          </p>
        </div>
        <button
          onClick={() => setShowNewCaseModal(true)}
          className="flex items-center space-x-1.5 bg-nature-700 hover:bg-nature-800 text-white px-3.5 py-2.5 rounded-2xl text-xs font-bold shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.community.newPost}</span>
        </button>
      </div>

      {/* Mandatory Safety Notice */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-start space-x-2 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-snug">
          {t.community.warningNotice}
        </p>
      </div>

      {/* Case Studies List */}
      <div className="space-y-4">
        {cases.map(caseItem => {
          const isExpanded = selectedCaseId === caseItem.id;
          const title = language === 'te' ? caseItem.title_te : language === 'hi' ? caseItem.title_hi : caseItem.title_en;
          const description = language === 'te' ? caseItem.description_te : language === 'hi' ? caseItem.description_hi : caseItem.description_en;

          return (
            <div
              key={caseItem.id}
              className="bg-white rounded-3xl border border-earth-200 overflow-hidden shadow-card transition"
            >
              {/* Card Header & Photo */}
              <div className="p-4 space-y-3">
                {/* Farmer & Watermark Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-nature-100 flex items-center justify-center font-bold text-xs text-nature-800">
                      👨‍🌾
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-charcoal-900 leading-none">
                        {caseItem.farmer_name}
                      </h4>
                      <p className="text-[10px] text-charcoal-400 mt-0.5">
                        {caseItem.village_state} • {caseItem.created_at}
                      </p>
                    </div>
                  </div>

                  <span className="text-[9px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                    ⚠️ {t.actions.unverifiedCommunityBadge}
                  </span>
                </div>

                {/* Case Title */}
                <h3 className="font-black text-sm text-charcoal-900 leading-snug">
                  {title}
                </h3>

                {/* Photograph Preview */}
                <div className="w-full h-44 rounded-2xl overflow-hidden bg-earth-100 relative border border-earth-200">
                  <img
                    src={caseItem.photo_url}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-charcoal-900/70 backdrop-blur text-white text-[9px] px-2 py-0.5 rounded-lg font-bold">
                    🐄 {caseItem.cattle_breed}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur text-nature-900 text-[10px] px-2.5 py-1 rounded-xl font-bold shadow-sm">
                    {caseItem.condition_category}
                  </div>
                </div>

                {/* Detailed Description */}
                <p className="text-xs text-charcoal-700 leading-relaxed bg-ivory-100 p-3 rounded-2xl border border-earth-200">
                  {description}
                </p>

                {/* Toggle Recovery Updates Timeline */}
                <button
                  onClick={() => setSelectedCaseId(isExpanded ? null : caseItem.id)}
                  className="w-full py-2 px-3 rounded-2xl bg-earth-100 hover:bg-earth-200 text-charcoal-800 font-extrabold text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-nature-700" />
                    <span>{t.community.recoveryTimeline} ({caseItem.recovery_updates.length} updates)</span>
                  </span>
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Expanded Recovery Updates Timeline & Community Responses */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 bg-ivory-50/70 border-t border-earth-100 space-y-4 text-xs">
                  {/* Recovery Milestones */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-500 block">
                      Chronological Recovery Timeline:
                    </span>
                    <div className="space-y-2 border-l-2 border-nature-300 ml-2 pl-3">
                      {caseItem.recovery_updates.map((update, idx) => (
                        <div key={idx} className="relative space-y-0.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-nature-600 absolute -left-[17px] top-1" />
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-xs text-charcoal-900">
                              {language === 'te' ? update.title_te : update.title_en}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded capitalize ${
                              update.status === 'recovered'
                                ? 'bg-nature-100 text-nature-800'
                                : update.status === 'vet_inspected'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-earth-200 text-charcoal-700'
                            }`}>
                              {update.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-[11px] text-charcoal-600 leading-relaxed">
                            {language === 'te' ? update.description_te : update.description_en}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Community Responses */}
                  {caseItem.community_responses.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-earth-200">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-charcoal-500 block">
                        {t.community.responsesTitle}:
                      </span>
                      {caseItem.community_responses.map((resp, idx) => (
                        <div key={idx} className="p-2.5 bg-white rounded-2xl border border-earth-200 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-charcoal-800">
                              {resp.author} ({resp.role})
                            </span>
                            <span className="text-[9px] text-charcoal-400">{resp.time_ago}</span>
                          </div>
                          <p className="text-[11px] text-charcoal-600">
                            {resp.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Card Footer: Helpful Upvote & Meta */}
              <div className="px-4 py-2.5 border-t border-earth-100 flex items-center justify-between bg-white text-xs">
                <button
                  onClick={() => handleUpvote(caseItem.id)}
                  className="flex items-center space-x-1.5 text-charcoal-700 hover:text-nature-700 font-bold px-2 py-1 rounded-xl hover:bg-nature-50 transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-nature-700" />
                  <span>{caseItem.helpful_votes} {t.community.upvote}</span>
                </button>

                <span className="text-[10px] text-charcoal-400 font-medium">
                  {t.sampleDataBadge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Share Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-earth-200 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-earth-100 pb-2.5">
              <h3 className="font-extrabold text-base text-charcoal-900">{t.community.newPost}</h3>
              <button onClick={() => setShowNewCaseModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-3">
              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Your Name & Village</label>
                <input
                  type="text"
                  required
                  value={newFarmerName}
                  onChange={(e) => setNewFarmerName(e.target.value)}
                  placeholder="e.g. Ramesh - Ongole, AP"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Case Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Traditional neem wash for summer ticks"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Cattle Breed</label>
                <select
                  value={newBreed}
                  onChange={(e) => setNewBreed(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                >
                  <option value="Ongole (ఒంగోలు)">Ongole (ఒంగోలు)</option>
                  <option value="Gir (గీర్)">Gir (గీర్)</option>
                  <option value="Sahiwal (సాహివాల్)">Sahiwal (సాహివాల్)</option>
                  <option value="Murrah Buffalo (ముర్రా గేదె)">Murrah Buffalo (ముర్రా గేదె)</option>
                  <option value="Local / Desi">Local / Desi</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Detailed Observation & Care Given</label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe observed signs, preparation used, and recovery notes."
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                />
              </div>

              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[10px] text-amber-900 leading-tight">
                ⚠️ Farmer observations must not prescribe prescription drugs or invasive procedures.
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="flex-1 py-3 bg-earth-100 text-charcoal-700 font-bold rounded-2xl"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-nature-700 text-white font-bold rounded-2xl hover:bg-nature-800 shadow-tactile transition active:scale-95"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
