import React, { useState } from 'react';
import { ArrowRight, Compass, Cpu, Puzzle, Trophy } from 'lucide-react';
import heroWorkshopImg from '../assets/images/hero_coding_workshop_1796797727917.jpg';
import { StudentProgress } from '../types/curriculum';

interface HeroSectionProps {
  progress: StudentProgress;
  onStartCoding: () => void;
  onOpenLessons: () => void;
}

const HERO_IMAGE_PATH = heroWorkshopImg;

export const HeroSection: React.FC<HeroSectionProps> = ({
  progress,
  onStartCoding,
  onOpenLessons,
}) => {
  const [imgError, setImgError] = useState(false);

  const totalMazeStars = Object.values(progress.mazeStars).reduce((sum, s) => sum + s, 0);
  const completedMazeCount = Object.keys(progress.mazeStars).length;
  const totalPuzzlesSolved =
    progress.solvedPixelPuzzles.length +
    progress.solvedBinaryNumbers.length +
    progress.solvedDebugPuzzles.length +
    progress.solvedLogicPuzzles.length;

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#DCE3ED] rounded-2xl p-7 sm:p-10">
            <div>
              <p className="text-sm font-medium text-[#4B5563] mb-4">
                5. Sınıf Bilişim Teknolojileri ve Yazılım · Etkileşimli Öğrenme
              </p>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#111827] leading-[1.15] mb-5">
                Algoritmaları oyunlarla keşfet, kendi kodunu çalıştır.
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-xl mb-8">
                Blok kodlama labirentleri, 0 ve 1 piksel şifreleri, hata avcısı görevleri ve mantık
                kapılarıyla bilgisayar biliminin temellerini deneyerek öğren.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartCoding}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB]"
              >
                <span>Kodlama Oyununa Başla</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLessons}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#111827] bg-[#EEF2F7] hover:bg-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB]"
              >
                <span>Konuları İncele</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-[#DCE3ED] bg-[#EEF2F7] relative">
              {!imgError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="İzometrik kodlama robotu ve mavi yön bloklarıyla algoritma ızgarası"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full blueprint-grid flex flex-col items-center justify-center p-8 text-center">
                  <Cpu className="w-14 h-14 text-[#2563EB] mb-3" />
                  <p className="font-display text-lg font-semibold text-[#111827]">
                    KodAtölye 5 Görsel Sahnesi
                  </p>
                  <p className="text-sm text-[#4B5563] mt-1">
                    Algoritma blokları ve enerji küpleri sahnesi hazır.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-column progress strip placed cleanly below the hero split */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE3ED] rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Temel Dersler</div>
              <div className="font-display text-xl font-bold text-[#111827] tabular-nums mt-0.5">
                {progress.completedLessons.length} / 5
              </div>
              <div className="text-xs text-[#4B5563] mt-0.5">Algoritma ve akış şeması</div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE3ED] rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Robo-Kaşif Bölümleri</div>
              <div className="font-display text-xl font-bold text-[#111827] tabular-nums mt-0.5">
                {completedMazeCount} / 6
              </div>
              <div className="text-xs text-[#4B5563] mt-0.5">
                Toplam {totalMazeStars} / 18 yıldız
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE3ED] rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
              <Puzzle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Çözülen Bulmacalar</div>
              <div className="font-display text-xl font-bold text-[#111827] tabular-nums mt-0.5">
                {totalPuzzlesSolved} / 21
              </div>
              <div className="text-xs text-[#4B5563] mt-0.5">0-1 piksel, hata avı, mantık</div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE3ED] rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2F7] text-[#111827] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Sınıf Seviyesi</div>
              <div className="font-display text-xl font-bold text-[#111827] mt-0.5">
                5. Sınıf
              </div>
              <div className="text-xs text-[#4B5563] mt-0.5">MEB müfredatına uyumlu</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
