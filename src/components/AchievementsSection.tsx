import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw } from 'lucide-react';
import badgeMasterImg from '../assets/images/badge_algorithm_master_1796797728579.jpg';
import { BADGES } from '../data/gamesData';
import { StudentProgress } from '../types/curriculum';

interface AchievementsSectionProps {
  progress: StudentProgress;
  onResetProgress: () => void;
}

const BADGE_ARTWORK_PATH = badgeMasterImg;

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  progress,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [imgError, setImgError] = useState(false);

  const unlockedMap: Record<string, boolean> = {
    'badge-first-lesson': progress.completedLessons.length >= 1,
    'badge-maze-explorer': Object.keys(progress.mazeStars).length >= 3,
    'badge-loop-master': Object.keys(progress.mazeStars).length >= 6,
    'badge-binary-decoder':
      progress.solvedPixelPuzzles.length >= 3 && progress.solvedBinaryNumbers.length >= 2,
    'badge-bug-hunter': progress.solvedDebugPuzzles.length >= 3,
    'badge-logic-architect': progress.solvedLogicPuzzles.length >= 3,
  };

  const unlockedCount = Object.values(unlockedMap).filter(Boolean).length;

  return (
    <section id="basarilar" className="py-12 sm:py-16 border-t border-[#DCE3ED] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Summary Card with Bespoke Medal Artwork */}
          <div className="lg:col-span-4 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-6">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border border-[#DCE3ED] bg-white mb-5">
              {!imgError ? (
                <img
                  src={BADGE_ARTWORK_PATH}
                  alt="KodAtölye 5 başarı madalyası"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] text-[#2563EB]">
                  <Award className="w-12 h-12" />
                </div>
              )}
            </div>

            <p className="text-xs font-medium text-[#6B7280]">Başarı Koleksiyonu</p>
            <h2 className="font-display text-2xl font-bold text-[#111827] mt-1">
              Kodlama Rozetlerin
            </h2>
            <p className="text-sm text-[#4B5563] mt-2 leading-relaxed">
              Dersleri tamamladıkça ve bulmacaları çözdükçe koleksiyonundaki rozetler otomatik
              olarak açılır. İlerlemen tarayıcında güvenle saklanır.
            </p>

            <div className="mt-5 pt-4 border-t border-[#DCE3ED] flex items-center justify-between">
              <div className="text-sm font-medium text-[#374151]">Açılan Rozet</div>
              <div className="font-display text-xl font-bold text-[#2563EB] tabular-nums">
                {unlockedCount} / {BADGES.length}
              </div>
            </div>

            <div className="mt-5">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>İlerlemeyi Sıfırla</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-2">
                  <p className="text-xs font-medium text-[#991B1B]">
                    Tüm yıldızların ve rozetlerin silinecek. Emin misin?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#374151] bg-white border border-[#DCE3ED] rounded-lg cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Badge Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BADGES.map((badge) => {
              const unlocked = unlockedMap[badge.id];
              return (
                <div
                  key={badge.id}
                  className={`p-5 rounded-2xl border transition-colors ${
                    unlocked
                      ? 'bg-[#ECFDF5]/60 border-[#A7F3D0]'
                      : 'bg-[#F8FAFC] border-[#DCE3ED]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-[#6B7280]">{badge.category}</span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                        <CheckCircle2 className="w-4 h-4" />
                        Kazanıldı
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280]">
                        <Lock className="w-3.5 h-3.5" />
                        Kilitli
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {badge.title}
                  </h3>
                  <p className="text-sm text-[#4B5563] mt-1">{badge.description}</p>
                  <p className="text-xs font-medium text-[#374151] mt-3 pt-2.5 border-t border-[#DCE3ED]">
                    Koşul: {badge.requirementText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
