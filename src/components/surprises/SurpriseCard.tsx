import React, { useState } from 'react';
import { Edit3, Heart, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  AFFIRMATIONS,
  COMPLIMENTS,
  LOVE_LETTERS,
} from '../../data/wellnessContent';
import type { PersonalMessage } from '../../types/wellness';
import {
  BotanicalIllustration,
  type IllustrationKind,
} from '../ui/BotanicalIllustrations';
import { AffirmationCard } from './AffirmationCard';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';

interface SurpriseCardProps {
  favoriteAffirmationIds: string[];
  personalMessages: PersonalMessage[];
  onToggleFavoriteAffirmation: (id: string) => void;
  onAddPersonalMessage: (text: string) => void;
  onUpdatePersonalMessage: (id: string, text: string) => void;
  onToggleFavoriteMessage: (id: string) => void;
  onDeletePersonalMessage: (id: string) => void;
  onNavigateToRelax: () => void;
}

type SurpriseResult = {
  id: string;
  kind: 'letter' | 'bouquet' | 'affirmation' | 'compliment' | 'breathing' | 'illustration';
  title: string;
  body: string;
  illustration?: IllustrationKind;
};

const ILLUSTRATIONS: { kind: IllustrationKind; label: string; note: string }[] = [
  { kind: 'flower', label: 'Wildflower', note: 'A gentle bloom for your day.' },
  { kind: 'teddy', label: 'Cozy bear', note: 'Soft warmth and comfort.' },
  { kind: 'butterfly', label: 'Butterfly', note: 'Lightness at your own pace.' },
  { kind: 'heart', label: 'Warm heart', note: 'Kindness with no strings attached.' },
  { kind: 'star', label: 'Quiet star', note: 'A tiny spark of brightness.' },
  { kind: 'cloud', label: 'Soft cloud', note: 'Permission to drift and rest.' },
];

export const SurpriseCard: React.FC<SurpriseCardProps> = ({
  favoriteAffirmationIds,
  personalMessages,
  onToggleFavoriteAffirmation,
  onAddPersonalMessage,
  onUpdatePersonalMessage,
  onToggleFavoriteMessage,
  onDeletePersonalMessage,
  onNavigateToRelax,
}) => {
  const [bouquetOpened, setBouquetOpened] = useState(false);
  const [bouquetImgError, setBouquetImgError] = useState(false);
  const [currentSurprise, setCurrentSurprise] = useState<SurpriseResult | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const [newMessage, setNewMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [deleteMsgId, setDeleteMsgId] = useState<string | null>(null);

  const surprisePool: SurpriseResult[] = [
    ...LOVE_LETTERS.map((l) => ({
      id: `s-${l.id}`,
      kind: 'letter' as const,
      title: l.title,
      body: l.body,
      illustration: 'heart' as IllustrationKind,
    })),
    ...COMPLIMENTS.map((c, idx) => ({
      id: `s-comp-${idx}`,
      kind: 'compliment' as const,
      title: 'A gentle compliment',
      body: c,
      illustration: 'star' as IllustrationKind,
    })),
    ...AFFIRMATIONS.slice(0, 4).map((a) => ({
      id: `s-${a.id}`,
      kind: 'affirmation' as const,
      title: 'Daily affirmation',
      body: a.text,
      illustration: 'flower' as IllustrationKind,
    })),
    {
      id: 's-bouquet',
      kind: 'bouquet',
      title: 'A fresh virtual bouquet',
      body: 'Peonies, chamomile, and lavender gathered just to brighten your screen for a moment.',
    },
    {
      id: 's-breathing',
      kind: 'breathing',
      title: 'A two-minute pause',
      body: 'Drop your shoulders, unclench your jaw, and take three slow breaths—no rush at all.',
      illustration: 'cloud',
    },
    {
      id: 's-teddy',
      kind: 'illustration',
      title: 'A cozy little companion',
      body: 'Here is a small moment of warmth—whether today is busy, quiet, or somewhere in between.',
      illustration: 'teddy',
    },
  ];

  const handleSurpriseMe = () => {
    const candidates = surprisePool.filter((item) => !recentIds.includes(item.id));
    const pool = candidates.length > 0 ? candidates : surprisePool;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setCurrentSurprise(picked);
    setRecentIds((prev) => [...prev.slice(-4), picked.id]);
    if (picked.kind === 'bouquet') {
      setBouquetOpened(true);
    }
  };

  const handleMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onAddPersonalMessage(newMessage.trim());
    setNewMessage('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
          Little Surprises
        </h1>
        <p className="mt-1 text-sm text-[#6E5B6B]">
          Optional, lighthearted moments of care—love letters, flowers, affirmations, and notes you
          write for yourself.
        </p>
      </div>

      {/* Random Surprise Generator + Interactive Bouquet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-3xl bg-[#F9EAF0]/75 border border-[#493747]/10 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-[#493747]">
                Open a small moment
              </h2>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>Surprise me</span>
              </button>
            </div>

            {currentSurprise ? (
              <div className="rounded-2xl bg-white border border-[#493747]/10 p-5 flex flex-col sm:flex-row items-center gap-5">
                {currentSurprise.illustration && (
                  <div className="shrink-0">
                    <BotanicalIllustration
                      kind={currentSurprise.illustration}
                      className="w-20 h-20"
                    />
                  </div>
                )}
                <div className="space-y-2 text-center sm:text-left">
                  <div className="text-xs font-medium text-[#7A4B6A]">
                    {currentSurprise.title}
                  </div>
                  <p className="font-display text-xl font-medium text-[#493747] leading-snug">
                    {currentSurprise.body}
                  </p>
                  {currentSurprise.kind === 'breathing' && (
                    <button
                      type="button"
                      onClick={onNavigateToRelax}
                      className="inline-flex items-center text-xs font-medium text-[#7A4B6A] hover:underline pt-1"
                    >
                      Open guided breathing studio →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white/80 border border-[#493747]/10 p-6 text-center space-y-2">
                <p className="font-display text-lg text-[#493747]">
                  Click “Surprise me” whenever you want a gentle note, flower, or calming prompt.
                </p>
                <p className="text-xs text-[#6E5B6B]">
                  Surprises are random and never assume how you are feeling.
                </p>
              </div>
            )}
          </div>

          {/* Cute Illustration Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {ILLUSTRATIONS.map((ill) => (
              <div
                key={ill.kind}
                title={ill.note}
                className="rounded-2xl bg-white/85 border border-[#493747]/8 p-2.5 flex flex-col items-center text-center gap-1"
              >
                <BotanicalIllustration kind={ill.kind} className="w-11 h-11" />
                <span className="text-[11px] font-medium text-[#6E5B6B]">{ill.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Virtual Bouquet */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FFF9F1] border border-[#493747]/12 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-medium text-[#493747]">
              Virtual Bouquet
            </h2>
            <p className="text-xs text-[#6E5B6B]">
              {bouquetOpened
                ? 'Fresh blush roses, chamomile, and lavender arranged for you.'
                : 'Tap to unwrap your bouquet whenever you want a touch of bloom.'}
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-white border border-[#493747]/10 aspect-square max-h-64 w-full mx-auto flex items-center justify-center">
            {bouquetOpened ? (
              !bouquetImgError ? (
                <img
                  src="/src/assets/images/herbloom_surprise_bouquet_1795730874687.jpg"
                  alt="Hand-tied pastel bouquet of blush roses, chamomile, and lavender"
                  referrerPolicy="no-referrer"
                  onError={() => setBouquetImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BotanicalIllustration kind="flower" className="w-32 h-32" />
              )
            ) : (
              <div className="p-6 text-center space-y-3">
                <BotanicalIllustration kind="flower" className="w-24 h-24 mx-auto" />
                <span className="block text-xs text-[#6E5B6B]">Wrapped and waiting</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setBouquetOpened((v) => !v)}
            className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white text-sm font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors"
          >
            {bouquetOpened ? 'Wrap bouquet gently' : 'Open virtual bouquet'}
          </button>
        </section>
      </div>

      {/* Love Letters */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium text-[#493747]">Love Letters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LOVE_LETTERS.map((letter) => (
            <div
              key={letter.id}
              className="rounded-3xl bg-[#F9EEDC]/65 border border-[#493747]/10 p-5 space-y-2"
            >
              <h3 className="font-display text-lg font-medium text-[#493747]">{letter.title}</h3>
              <p className="text-sm leading-relaxed text-[#6E5B6B]">{letter.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Affirmations */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-[#493747]">Affirmations</h2>
          <span className="text-xs text-[#6E5B6B] tabular-nums">
            {favoriteAffirmationIds.length} saved
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AFFIRMATIONS.map((aff) => (
            <AffirmationCard
              key={aff.id}
              affirmation={aff}
              isFavorite={favoriteAffirmationIds.includes(aff.id)}
              onToggleFavorite={onToggleFavoriteAffirmation}
            />
          ))}
        </div>
      </section>

      {/* Personal Messages */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#493747]">
            Personal Notes for Yourself
          </h2>
          <p className="text-xs text-[#6E5B6B] mt-0.5">
            Write your own encouraging reminders. Completely private—no partner account or sharing
            required.
          </p>
        </div>

        <form onSubmit={handleMessageSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write a kind reminder to future you..."
            aria-label="Write a personal message"
            className="flex-1 min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-4 text-sm text-[#493747]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add note</span>
          </button>
        </form>

        {personalMessages.length === 0 ? (
          <p className="text-sm text-[#6E5B6B]">
            No personal notes added yet. Add one whenever you want a message written in your own
            voice.
          </p>
        ) : (
          <div className="space-y-2.5">
            {personalMessages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {editingId === msg.id ? (
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="flex-1 min-h-[40px] rounded-xl border border-[#493747]/15 bg-white px-3 text-sm text-[#493747]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (editingText.trim()) {
                            onUpdatePersonalMessage(msg.id, editingText.trim());
                          }
                          setEditingId(null);
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#7A4B6A] text-white text-xs font-medium"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[40px] px-3 rounded-xl border border-[#493747]/15 bg-white text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-[#493747] flex-1">{msg.text}</p>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteMessage(msg.id)}
                        aria-label="Toggle favorite note"
                        aria-pressed={msg.isFavorite}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#7A4B6A] hover:bg-[#F4DCE7]/60"
                      >
                        <Heart
                          className={`w-4 h-4 ${msg.isFavorite ? 'fill-[#7A4B6A]' : ''}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditingText(msg.text);
                        }}
                        aria-label="Edit personal note"
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-white"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteMsgId(msg.id)}
                        aria-label="Delete personal note"
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#843043] hover:bg-[#FCEBEF]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmationDialog
        open={deleteMsgId !== null}
        title="Delete this personal note?"
        description="This note will be permanently removed."
        confirmLabel="Delete note"
        destructive
        onConfirm={() => {
          if (deleteMsgId) onDeletePersonalMessage(deleteMsgId);
          setDeleteMsgId(null);
        }}
        onCancel={() => setDeleteMsgId(null)}
      />
    </div>
  );
};
