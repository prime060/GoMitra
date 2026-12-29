'use client';

import React, { useState } from 'react';
import { History, Plus, Search, Trash2, Edit3, Check, X } from 'lucide-react';
import { ChatMessage, ConversationHistorySession } from '@/lib/types';

export interface SavedChatSession {
  id: string;
  title: string;
  updatedAt: string;
  animalKind?: string;
  messages: ChatMessage[];
}

interface ConsultationHistoryProps {
  open: boolean;
  onClose: () => void;
  activeSessionId: string;
  sessions: SavedChatSession[];
  sampleSessions: ConversationHistorySession[];
  onNewChat: () => void;
  onSelectSession: (session: SavedChatSession) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onRenameSession: (id: string, nextTitle: string) => void;
  onSelectSample: (session: ConversationHistorySession) => void;
  language: 'en' | 'te' | 'hi';
}

/**
 * Elegant collapsible "Past chats" drawer with search, animal filter,
 * new conversation, rename, delete, and sample care cases.
 */
export function ConsultationHistory({
  open,
  onClose,
  activeSessionId,
  sessions,
  sampleSessions,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
  onSelectSample,
  language,
}: ConsultationHistoryProps) {
  const [search, setSearch] = useState('');
  const [animalFilter, setAnimalFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  if (!open) return null;

  const filtered = sessions.filter(s => {
    const matchesText =
      !search.trim() || s.title.toLowerCase().includes(search.toLowerCase());
    const matchesAnimal =
      animalFilter === 'all' || (s.animalKind || 'all') === animalFilter;
    return matchesText && matchesAnimal;
  });

  const startRename = (s: SavedChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(s.id);
    setEditDraft(s.title);
  };

  const commitRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editDraft.trim()) onRenameSession(id, editDraft.trim());
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#173B29]/35 backdrop-blur-xs">
      <div className="w-full max-w-sm h-full bg-[#FFFDF7] border-l border-[#E6D6B8] shadow-2xl flex flex-col p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#ECE0C6] pb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#244735]" />
            <h3 className="font-subheading text-base text-[#173B29]">Past chats</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close past chats drawer"
            className="p-1.5 rounded-full hover:bg-[#F5EBD4] text-[#244735]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="w-full py-2.5 px-4 rounded-full bg-[#FFBD38] hover:bg-[#F2AF27] text-[#173B29] font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          <span>New chat</span>
        </button>

        {/* Search + Animal filter */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#647366] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-full bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {['all', 'cow', 'bull', 'bullock', 'calf', 'heifer'].map(kind => (
              <button
                key={kind}
                type="button"
                onClick={() => setAnimalFilter(kind)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize border transition ${
                  animalFilter === kind
                    ? 'bg-[#244735] text-[#FFF8E8] border-[#173B29]'
                    : 'bg-[#FFF8E8] text-[#244735] border-[#DFCFAF]'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
        </div>

        {/* Saved conversations */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#647366]">
              Recent conversations
            </p>
            {filtered.length > 0 ? (
              filtered.map(s => (
                <div
                  key={s.id}
                  onClick={() => {
                    onSelectSession(s);
                    onClose();
                  }}
                  className={`p-2.5 rounded-2xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition ${
                    s.id === activeSessionId
                      ? 'bg-[#DCE8CF]/65 border-[#244735] text-[#173B29]'
                      : 'bg-[#FFF8E8] border-[#E7D8B8] hover:border-[#B96839] text-[#244735]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {editingId === s.id ? (
                      <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editDraft}
                          onChange={e => setEditDraft(e.target.value)}
                          className="w-full px-2 py-1 rounded-lg bg-white border border-[#244735] text-xs"
                          autoFocus
                        />
                        <button onClick={e => commitRename(s.id, e)} className="p-1 text-[#244735]">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="truncate font-bold">{s.title}</div>
                        <div className="text-[10px] text-[#5B6B5C] flex items-center gap-1.5">
                          <span>{s.updatedAt}</span>
                          {s.animalKind && (
                            <span className="capitalize px-1.5 py-0.2 rounded-full bg-[#E9DEC4] text-[#244735]">
                              {s.animalKind}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={e => startRename(s, e)}
                      className="p-1 text-[#647366] hover:text-[#244735]"
                      title="Rename chat"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={e => onDeleteSession(s.id, e)}
                      className="p-1 text-[#647366] hover:text-[#B43D2C]"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[11px] text-[#647366] bg-[#FFF8E8] border border-dashed border-[#DFCFAF] rounded-2xl p-3 text-center">
                No saved conversations match this filter yet.
              </p>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#ECE0C6]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#647366]">
              Example care consultations
            </p>
            {sampleSessions.slice(0, 4).map(session => {
              const title =
                language === 'te'
                  ? session.title_te
                  : language === 'hi'
                  ? session.title_hi || session.title_en
                  : session.title_en;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => {
                    onSelectSample(session);
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-2xl bg-[#FFF8E8] border border-[#E7D8B8] hover:border-[#244735] text-xs transition"
                >
                  <div className="font-bold text-[#173B29] truncate">{title}</div>
                  {session.resolved_book_page && (
                    <div className="text-[10px] text-[#B96839] font-semibold mt-0.5">
                      Go Sanjeevani · p. {session.resolved_book_page}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
