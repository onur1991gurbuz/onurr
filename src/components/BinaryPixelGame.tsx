import React, { useMemo, useState } from 'react';
import { Binary, CheckCircle2, Grid, HelpCircle, Lightbulb, RotateCcw } from 'lucide-react';
import { BINARY_NUMBER_CHALLENGES, PIXEL_PUZZLES } from '../data/gamesData';
import { soundFX } from '../utils/sound';

interface BinaryPixelGameProps {
  solvedPixelPuzzles: string[];
  solvedBinaryNumbers: string[];
  onSolvePixelPuzzle: (puzzleId: string) => void;
  onSolveBinaryNumber: (challengeId: string) => void;
}

const BIT_WEIGHTS = [16, 8, 4, 2, 1];

export const BinaryPixelGame: React.FC<BinaryPixelGameProps> = ({
  solvedPixelPuzzles,
  solvedBinaryNumbers,
  onSolvePixelPuzzle,
  onSolveBinaryNumber,
}) => {
  const [activeTab, setActiveTab] = useState<'pixel' | 'number'>('pixel');

  // Pixel puzzle state
  const [pixelIdx, setPixelIdx] = useState(0);
  const currentPuzzle = PIXEL_PUZZLES[pixelIdx];
  const [userGrid, setUserGrid] = useState<number[][]>(() =>
    Array.from({ length: currentPuzzle.size }, () => Array(currentPuzzle.size).fill(0))
  );
  const [showPixelHint, setShowPixelHint] = useState(false);

  // Number lab state
  const [numIdx, setNumIdx] = useState(0);
  const currentChallenge = BINARY_NUMBER_CHALLENGES[numIdx];
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0]);

  const selectPixelPuzzle = (idx: number) => {
    soundFX.click();
    const next = PIXEL_PUZZLES[idx];
    setPixelIdx(idx);
    setShowPixelHint(false);
    setUserGrid(Array.from({ length: next.size }, () => Array(next.size).fill(0)));
  };

  const toggleCell = (r: number, c: number) => {
    soundFX.click();
    setUserGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = next[r][c] === 1 ? 0 : 1;

      const allMatch = currentPuzzle.targetGrid.every((targetRow, ri) =>
        targetRow.every((val, ci) => val === next[ri][ci])
      );
      if (allMatch) {
        soundFX.victory();
        onSolvePixelPuzzle(currentPuzzle.id);
      }
      return next;
    });
  };

  const resetPixelGrid = () => {
    soundFX.click();
    setUserGrid(
      Array.from({ length: currentPuzzle.size }, () => Array(currentPuzzle.size).fill(0))
    );
  };

  const rowStatuses = useMemo(
    () =>
      currentPuzzle.targetGrid.map((targetRow, r) =>
        targetRow.every((val, c) => val === userGrid[r]?.[c])
      ),
    [currentPuzzle, userGrid]
  );

  const isPixelSolved = rowStatuses.every(Boolean);

  // Binary number calculation
  const decimalValue = bits.reduce((sum, b, i) => sum + b * BIT_WEIGHTS[i], 0);
  const isNumberMatched = decimalValue === currentChallenge.targetNumber;

  const toggleBit = (index: number) => {
    soundFX.click();
    setBits((prev) => {
      const next = [...prev];
      next[index] = next[index] === 1 ? 0 : 1;
      const val = next.reduce((sum, b, i) => sum + b * BIT_WEIGHTS[i], 0);
      if (val === currentChallenge.targetNumber) {
        soundFX.victory();
        onSolveBinaryNumber(currentChallenge.id);
      }
      return next;
    });
  };

  const selectNumberChallenge = (idx: number) => {
    soundFX.click();
    setNumIdx(idx);
    setBits([0, 0, 0, 0, 0]);
  };

  return (
    <div className="bg-white border border-[#DCE3ED] rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCE3ED]">
        <div>
          <div className="text-xs font-medium text-[#6B7280]">
            İkili Sayı Sistemi · 0 ve 1 Şifre Çözücü
          </div>
          <h3 className="font-display text-2xl font-bold text-[#111827] mt-1">
            Piksel Sanatı ve İkili Sayı Laboratuvarı
          </h3>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#EEF2F7] border border-[#DCE3ED] rounded-xl self-start">
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setActiveTab('pixel');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'pixel'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Piksel Şifreleri</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setActiveTab('number');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'number'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <Binary className="w-4 h-4" />
            <span>Sayı Ampulleri</span>
          </button>
        </div>
      </div>

      {activeTab === 'pixel' ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Puzzle Selector & Instructions */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm text-[#374151]">
              Bilgisayarlar resimleri kare piksellere böler. Her satırın solundaki{' '}
              <span className="font-mono font-bold text-[#2563EB]">1</span> yazan kareleri tıkla ve
              boya, <span className="font-mono font-bold text-[#6B7280]">0</span> yazanları boş
              bırak!
            </p>

            <div className="space-y-2 pt-2">
              {PIXEL_PUZZLES.map((p, idx) => {
                const active = idx === pixelIdx;
                const solved = solvedPixelPuzzles.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPixelPuzzle(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#111827]'
                        : 'bg-[#F8FAFC] border-[#DCE3ED] text-[#374151] hover:bg-[#EEF2F7]'
                    }`}
                  >
                    <div>
                      <div className="font-display text-sm font-semibold text-[#111827]">
                        {idx + 1}. {p.title}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        {p.size}×{p.size} ızgara · {p.difficulty}
                      </div>
                    </div>
                    {solved && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                        <CheckCircle2 className="w-4 h-4" />
                        Çözüldü
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Pixel Grid */}
          <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h4 className="font-display text-lg font-bold text-[#111827]">
                  {currentPuzzle.title} ({currentPuzzle.size}×{currentPuzzle.size})
                </h4>
                <div className="text-xs text-[#6B7280]">
                  Tamamlanan Satır: {rowStatuses.filter(Boolean).length} / {currentPuzzle.size}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setShowPixelHint((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#D97706]" />
                  İpucu
                </button>
                <button
                  type="button"
                  onClick={resetPixelGrid}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Temizle
                </button>
              </div>
            </div>

            {showPixelHint && (
              <div className="mb-4 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs sm:text-sm text-[#92400E]">
                {currentPuzzle.hint}
              </div>
            )}

            <div className="space-y-2.5 overflow-x-auto pb-2">
              {currentPuzzle.targetGrid.map((row, r) => {
                const rowOk = rowStatuses[r];
                return (
                  <div key={r} className="flex items-center gap-3 min-w-max">
                    {/* Binary Row Clue */}
                    <div
                      className={`w-32 sm:w-36 px-3 py-2 rounded-lg border font-mono text-xs sm:text-sm font-semibold tracking-widest text-center tabular-nums ${
                        rowOk
                          ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#059669]'
                          : 'bg-white border-[#DCE3ED] text-[#111827]'
                      }`}
                    >
                      {row.join(' ')}
                    </div>

                    {/* Interactive Pixel Squares */}
                    <div className="flex items-center gap-2">
                      {row.map((_, c) => {
                        const active = userGrid[r]?.[c] === 1;
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-label={`Satır ${r + 1}, Sütun ${c + 1}: ${
                              active ? 'Boyalı (1)' : 'Boş (0)'
                            }`}
                            onClick={() => toggleCell(r, c)}
                            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg border font-mono text-xs font-bold transition-colors cursor-pointer flex items-center justify-center ${
                              active
                                ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
                                : 'bg-white border-[#CBD5E1] text-[#94A3B8] hover:border-[#2563EB]'
                            }`}
                          >
                            {active ? '1' : '0'}
                          </button>
                        );
                      })}
                    </div>

                    <div className="w-20 text-xs font-semibold">
                      {rowOk ? (
                        <span className="inline-flex items-center gap-1 text-[#059669]">
                          <CheckCircle2 className="w-4 h-4" />
                          Tamam
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">Bekliyor</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {isPixelSolved && (
              <div className="mt-5 p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-semibold text-[#065F46]">
                  Tebrikler! "{currentPuzzle.title}" piksel şifresini başarıyla çözdün.
                </div>
                {pixelIdx < PIXEL_PUZZLES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => selectPixelPuzzle(pixelIdx + 1)}
                    className="px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-lg cursor-pointer"
                  >
                    Sonraki Şifre →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Challenge List */}
          <div className="lg:col-span-4 space-y-2">
            <p className="text-sm text-[#374151] mb-3">
              Her ampul bir basamak değerine sahip. Ampulleri açıp (1) kapatarak (0) istenen hedef
              sayıyı oluştur!
            </p>
            {BINARY_NUMBER_CHALLENGES.map((ch, idx) => {
              const active = idx === numIdx;
              const solved = solvedBinaryNumbers.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectNumberChallenge(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB]'
                      : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                  }`}
                >
                  <div>
                    <div className="font-display text-sm font-semibold text-[#111827] tabular-nums">
                      Görev {idx + 1}: Hedef Sayı {ch.targetNumber}
                    </div>
                  </div>
                  {solved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                      <CheckCircle2 className="w-4 h-4" />
                      Tamam
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 5-Bit Interactive Light Bulb Board */}
          <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <div className="text-xs font-medium text-[#6B7280]">Aktif Görev</div>
                <h4 className="font-display text-lg font-bold text-[#111827]">
                  {currentChallenge.prompt}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  setBits([0, 0, 0, 0, 0]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sıfırla
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-4 mb-6">
              {BIT_WEIGHTS.map((weight, i) => {
                const isOn = bits[i] === 1;
                return (
                  <button
                    key={weight}
                    type="button"
                    onClick={() => toggleBit(i)}
                    className={`p-3 sm:p-5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isOn
                        ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                        : 'bg-white border-[#DCE3ED] text-[#4B5563] hover:border-[#94A3B8]'
                    }`}
                  >
                    <Lightbulb
                      className={`w-7 h-7 sm:w-9 sm:h-9 ${
                        isOn ? 'text-[#D97706] fill-[#FDE68A]' : 'text-[#94A3B8]'
                      }`}
                    />
                    <span className="font-mono text-xs sm:text-sm font-bold tabular-nums">
                      +{weight}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-xs font-bold tabular-nums ${
                        isOn
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#EEF2F7] text-[#4B5563]'
                      }`}
                    >
                      {bits[i]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Sum Display */}
            <div className="p-4 rounded-xl bg-white border border-[#DCE3ED] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#6B7280]">İkili (Binary) Gösterim</div>
                <div className="font-mono text-xl font-bold text-[#2563EB] tracking-widest tabular-nums mt-0.5">
                  {bits.join('')}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-[#6B7280]">Şu Anki Toplam / Hedef</div>
                <div className="font-display text-2xl font-bold text-[#111827] tabular-nums mt-0.5">
                  <span className={isNumberMatched ? 'text-[#059669]' : 'text-[#111827]'}>
                    {decimalValue}
                  </span>
                  <span className="text-[#94A3B8] mx-1.5">/</span>
                  <span>{currentChallenge.targetNumber}</span>
                </div>
              </div>
            </div>

            {isNumberMatched && (
              <div className="mt-4 p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-[#065F46]">
                  <span className="font-semibold">Doğru!</span> {currentChallenge.funFact}
                </div>
                {numIdx < BINARY_NUMBER_CHALLENGES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => selectNumberChallenge(numIdx + 1)}
                    className="px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Sonraki Sayı →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
