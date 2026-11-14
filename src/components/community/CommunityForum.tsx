'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { CommunityPost } from '@/lib/types';
import { Users, ThumbsUp, MessageSquare, AlertTriangle, Plus, X } from 'lucide-react';

export function CommunityForum() {
  const { language, t } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: 'post-1',
      author_id: 'user-1',
      author_name: 'వెంకటేశ్వర్లు (Venkateswarlu - Guntur)',
      title: 'వేసవి కాలంలో పశువుల దాహార్తికి తాటి ముంజల నీరు & బెల్లం అనుభవం',
      content: 'గత వేసవిలో తీవ్ర ఎండలకు నా ఒంగోలు ఆవులు బడలికకు గురయ్యాయి. మధ్యాహ్నం వేళ పల్చటి మజ్జిగలో కొద్దిగా రాతి ఉప్పు, బెల్లం కలిపి ఇచ్చినప్పుడు పశువులు ఉల్లాసంగా మేత మేసాయి. ఇది నా స్వంత తోట అనుభవం.',
      language: 'te',
      symptom_tags: ['Summer Care', 'Hydration', 'Desi Cow'],
      status: 'approved',
      upvotes_count: 14,
      created_at: '2 days ago'
    },
    {
      id: 'post-2',
      author_id: 'user-2',
      author_name: 'సురేష్ యాదవ్ (Suresh Yadav - Warangal)',
      title: 'వర్షాకాలంలో కొట్టంలో వేప పొగ మరియు ఈగల బెడద',
      content: 'వర్షాకాలం ప్రారంభంలో కొట్టం వద్ద ఎండిన వేప ఆకులు, సాంబ్రాణి పొగ వేయడం వలన దోమలు, ఈగలు పశువుల దగ్గరకు రాకుండా ఆపగలిగాము. పశువులు హాయిగా నిద్రపోతున్నాయి.',
      language: 'te',
      symptom_tags: ['Fly Repellent', 'Monsoon Care', 'Neem Smoke'],
      status: 'approved',
      upvotes_count: 21,
      created_at: '4 days ago'
    }
  ]);

  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newAuthor, setNewAuthor] = useState('');

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author_id: 'user-demo',
      author_name: newAuthor.trim() || (language === 'te' ? 'రైతు మిత్రుడు' : 'Farmer Friend'),
      title: newTitle.trim(),
      content: newContent.trim(),
      language: language,
      symptom_tags: ['Farmer Practice'],
      status: 'approved',
      upvotes_count: 1,
      created_at: 'Just now'
    };

    setPosts([newPost, ...posts]);
    setShowNewPostModal(false);
    setNewTitle('');
    setNewContent('');
    setNewAuthor('');
  };

  const handleUpvote = (postId: string) => {
    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, upvotes_count: p.upvotes_count + 1 } : p))
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 leading-tight">
            {t.community.title}
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            {t.community.subtitle}
          </p>
        </div>
        <button
          onClick={() => setShowNewPostModal(true)}
          className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow transition touch-btn"
        >
          <Plus className="w-4 h-4" />
          <span>{t.community.newPost}</span>
        </button>
      </div>

      {/* Mandatory Safety Quarantine Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-start space-x-2 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-snug">
          {t.community.warningNotice}
        </p>
      </div>

      {/* Posts List */}
      <div className="space-y-3">
        {posts.map(post => (
          <div
            key={post.id}
            className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-2.5 relative"
          >
            {/* Watermark Label */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                ⚠️ {t.actions.unverifiedCommunityBadge}
              </span>
              <span className="text-[10px] text-gray-400 font-medium">
                {post.created_at}
              </span>
            </div>

            {/* Author */}
            <div className="flex items-center space-x-2 pt-1">
              <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-800">
                👨‍🌾
              </div>
              <span className="text-xs font-bold text-gray-700">{post.author_name}</span>
            </div>

            {/* Title & Body */}
            <h3 className="font-extrabold text-sm text-gray-950 leading-snug">
              {post.title}
            </h3>
            <p className="text-xs text-gray-700 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-gray-100">
              {post.content}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {post.symptom_tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Actions: Upvote & Feedback */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
              <button
                onClick={() => handleUpvote(post.id)}
                className="flex items-center space-x-1.5 text-gray-600 hover:text-emerald-700 font-bold px-2 py-1 rounded-lg hover:bg-emerald-50 transition"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{post.upvotes_count} {t.community.upvote}</span>
              </button>

              <span className="text-[11px] text-gray-400">
                Community Discussion
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* New Post Modal */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-extrabold text-base text-gray-900">{t.community.newPost}</h3>
              <button onClick={() => setShowNewPostModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Your Name & Village</label>
                <input
                  type="text"
                  required
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="e.g. Ramesh - Ongole"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Brief summary of practice"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Your Experience / Observation</label>
                <textarea
                  rows={4}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Describe what you observed. (Do not prescribe medicines)."
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="text-[10px] text-gray-500 leading-tight">
                * By submitting, you confirm this is an agricultural observation and not clinical veterinary advice.
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewPostModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl text-xs"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 shadow"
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
