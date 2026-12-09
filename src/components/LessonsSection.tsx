import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CloudRain,
  Repeat,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { FLOWCHART_SHAPES, LESSON_TOPICS } from '../data/lessonsData';
import { soundFX } from '../utils/sound';

interface LessonsSectionProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  onJumpToMaze: () => void;
}

const INITIAL_MORNING_STEPS = [
  { id: 'm3', text: 'Okul çantanı sırtına tak ve evden çık' },
  { id: 'm1', text: 'Sabah uyan ve yüzünü yıka' },
  { id: 'm4', text: 'Servis veya yürüyüşle okula ulaş' },
  { id: 'm2', text: 'Kahvaltını yap ve dişlerini fırçala' },
];
const CORRECT_MORNING_IDS = ['m1', 'm2', 'm3', 'm4'];

export const LessonsSection: React.FC<LessonsSectionProps> = ({
  completedLessons,
  onCompleteLesson,
  onJumpToMaze,
}) => {
  const [activeTopicId, setActiveTopicId] = useState<string>('algorithm');

  // Interactive 1: Algorithm order demo
  const [morningSteps, setMorningSteps] = useState(INITIAL_MORNING_STEPS);
  const [morningChecked, setMorningChecked] = useState(false);

  // Interactive 2: Flowchart shape inspector
  const [selectedShapeId, setSelectedShapeId] = useState<'oval' | 'parallelogram' | 'rect' | 'diamond'>('oval');

  // Interactive 3: Loop multiplier demo
  const [loopCount, setLoopCount] = useState<number>(4);

  // Interactive 4: Condition simulator
  const [weatherState, setWeatherState] = useState<'rain' | 'sun'>('rain');
  const [homeworkDone, setHomeworkDone] = useState<boolean>(true);

  // Interactive 5: Mini 4-bit binary demo
  const [miniBits, setMiniBits] = useState<number[]>([0, 1, 0, 1]);

  const activeTopic = LESSON_TOPICS.find((t) => t.id === activeTopicId) || LESSON_TOPICS[0];
  const isCompleted = completedLessons.includes(activeTopic.id);

  const isMorningCorrect = morningSteps.every((step, idx) => step.id === CORRECT_MORNING_IDS[idx]);

  const moveMorningStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= morningSteps.length) return;
    soundFX.click();
    const copy = [...morningSteps];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setMorningSteps(copy);
    setMorningChecked(false);
  };

  const handleCheckMorning = () => {
    setMorningChecked(true);
    if (isMorningCorrect) {
      soundFX.victory();
      onCompleteLesson('algorithm');
    } else {
      soundFX.error();
    }
  };

  const selectedShape =
    FLOWCHART_SHAPES.find((s) => s.id === selectedShapeId) || FLOWCHART_SHAPES[0];

  const miniDecimal = miniBits[0] * 8 + miniBits[1] * 4 + miniBits[2] * 2 + miniBits[3] * 1;

  return (
    <section id="dersler" className="py-12 sm:py-16 border-t border-[#DCE3ED] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-[#2563EB] mb-1.5">
              Etkileşimli Ders Laboratuvarı
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
              5 Temel Kavramı Deneyerek Öğren
            </h2>
          </div>
          <p className="text-sm text-[#4B5563] max-w-md">
            Uzun yazılar okumak yerine her kavramın yanındaki mini simülasyonu çalıştır ve dersi
            tamamla.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topic Rail */}
          <div className="lg:col-span-4 space-y-2">
            {LESSON_TOPICS.map((topic) => {
              const active = topic.id === activeTopicId;
              const done = completedLessons.includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setActiveTopicId(topic.id);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#111827]'
                      : 'bg-[#F8FAFC] border-[#DCE3ED] text-[#374151] hover:bg-[#EEF2F7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#2563EB]">
                      Ders {topic.number}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tamamlandı
                      </span>
                    ) : (
                      <span className="text-xs text-[#6B7280]">{topic.duration}</span>
                    )}
                  </div>
                  <div className="font-display text-base font-semibold text-[#111827] mt-1">
                    {topic.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Concept Stage */}
          <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#DCE3ED]">
              <div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Konu {activeTopic.number} · {activeTopic.duration}
                </div>
                <h3 className="font-display text-2xl font-bold text-[#111827] mt-1">
                  {activeTopic.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.victory();
                  onCompleteLesson(activeTopic.id);
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompleted
                    ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                    : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                }`}
              >
                {isCompleted ? 'Ders Tamamlandı ✓' : 'Dersi Tamamla'}
              </button>
            </div>

            <p className="text-base text-[#374151] leading-relaxed mt-5">
              {activeTopic.summary}
            </p>

            {/* Interactive Simulation Area per Topic */}
            <div className="mt-6 bg-white border border-[#DCE3ED] rounded-xl p-5 sm:p-6">
              {activeTopic.id === 'algorithm' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h4 className="font-display text-base font-semibold text-[#111827]">
                        Mini Etkinlik: Sabah Okula Hazırlanma Algoritması
                      </h4>
                      <p className="text-sm text-[#4B5563]">
                        Okları kullanarak adımları baştan sona mantıklı sıraya diz.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMorningSteps(INITIAL_MORNING_STEPS);
                        setMorningChecked(false);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] px-3 py-1.5 rounded-lg border border-[#DCE3ED] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Karıştır
                    </button>
                  </div>

                  <div className="space-y-2">
                    {morningSteps.map((step, index) => (
                      <div
                        key={step.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#DCE3ED] bg-[#F8FAFC]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-md bg-[#EEF2F7] text-[#111827] font-mono text-xs font-semibold flex items-center justify-center tabular-nums">
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium text-[#111827]">{step.text}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Yukarı taşı"
                            disabled={index === 0}
                            onClick={() => moveMorningStep(index, -1)}
                            className="p-2 rounded-md border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Aşağı taşı"
                            disabled={index === morningSteps.length - 1}
                            onClick={() => moveMorningStep(index, 1)}
                            className="p-2 rounded-md border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleCheckMorning}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                    >
                      Sırayı Kontrol Et
                    </button>

                    {morningChecked && (
                      <p
                        className={`text-sm font-semibold ${
                          isMorningCorrect ? 'text-[#059669]' : 'text-[#DC2626]'
                        }`}
                      >
                        {isMorningCorrect
                          ? 'Doğru! Adımlar mantıklı bir sıra izliyor.'
                          : 'Bazı adımlar yer değiştirmiş! Uyanmadan çanta takılmaz.'}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTopic.id === 'flowchart' && (
                <div>
                  <h4 className="font-display text-base font-semibold text-[#111827] mb-1">
                    Etkileşimli Akış Şeması Keşfi
                  </h4>
                  <p className="text-sm text-[#4B5563] mb-5">
                    Aşağıdaki şekillerden birine tıkla ve algoritmada ne işe yaradığını gör.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSelectedShapeId('oval');
                      }}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 cursor-pointer transition-colors ${
                        selectedShapeId === 'oval'
                          ? 'bg-[#EFF6FF] border-[#2563EB]'
                          : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="w-20 h-10 rounded-full border-2 border-[#2563EB] bg-white flex items-center justify-center text-xs font-semibold text-[#111827]">
                        Başla
                      </div>
                      <span className="text-xs font-medium text-[#374151]">Elips</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSelectedShapeId('parallelogram');
                      }}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 cursor-pointer transition-colors ${
                        selectedShapeId === 'parallelogram'
                          ? 'bg-[#EFF6FF] border-[#2563EB]'
                          : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="w-20 h-10 -skew-x-12 border-2 border-[#059669] bg-white flex items-center justify-center text-xs font-semibold text-[#111827]">
                        <span className="skew-x-12">Girdi</span>
                      </div>
                      <span className="text-xs font-medium text-[#374151]">Paralelkenar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSelectedShapeId('rect');
                      }}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 cursor-pointer transition-colors ${
                        selectedShapeId === 'rect'
                          ? 'bg-[#EFF6FF] border-[#2563EB]'
                          : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="w-20 h-10 rounded-md border-2 border-[#111827] bg-white flex items-center justify-center text-xs font-semibold text-[#111827]">
                        İşlem
                      </div>
                      <span className="text-xs font-medium text-[#374151]">Dikdörtgen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSelectedShapeId('diamond');
                      }}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 cursor-pointer transition-colors ${
                        selectedShapeId === 'diamond'
                          ? 'bg-[#EFF6FF] border-[#2563EB]'
                          : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <div className="w-10 h-10 rotate-45 border-2 border-[#D97706] bg-white flex items-center justify-center">
                        <span className="-rotate-45 text-[11px] font-bold text-[#111827]">?</span>
                      </div>
                      <span className="text-xs font-medium text-[#374151]">Baklava</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3ED]">
                    <div className="font-display text-base font-semibold text-[#111827]">
                      {selectedShape.name}
                    </div>
                    <p className="text-sm text-[#374151] mt-1">{selectedShape.role}</p>
                    <p className="text-xs font-mono text-[#2563EB] mt-2">{selectedShape.example}</p>
                  </div>
                </div>
              )}

              {activeTopic.id === 'loops' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h4 className="font-display text-base font-semibold text-[#111827]">
                        Döngü Tasarruf Hesaplayıcı
                      </h4>
                      <p className="text-sm text-[#4B5563]">
                        Tekrar sayısını kaydır ve döngünün kodu nasıl kısalttığını izle.
                      </p>
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#2563EB] tabular-nums">
                      Tekrar Sayısı: {loopCount} kez
                    </div>
                  </div>

                  <label className="block mb-5">
                    <span className="sr-only">Tekrar Sayısı</span>
                    <input
                      type="range"
                      min={2}
                      max={8}
                      value={loopCount}
                      onChange={(e) => {
                        soundFX.click();
                        setLoopCount(Number(e.target.value));
                      }}
                      className="w-full accent-[#2563EB] cursor-pointer"
                    />
                    <div className="flex justify-between text-xs font-mono text-[#6B7280] mt-1 tabular-nums">
                      <span>2</span>
                      <span>3</span>
                      <span>4</span>
                      <span>5</span>
                      <span>6</span>
                      <span>7</span>
                      <span>8</span>
                    </div>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-[#DCE3ED] bg-[#F8FAFC]">
                      <div className="text-xs font-semibold text-[#6B7280] mb-2">
                        Döngü Olmadan ({loopCount} satır kod)
                      </div>
                      <div className="space-y-1 font-mono text-xs text-[#374151]">
                        {Array.from({ length: loopCount }).map((_, idx) => (
                          <div key={idx} className="px-2 py-1 bg-white rounded border border-[#E2E8F0]">
                            {idx + 1}. İleri Git()
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]">
                      <div className="text-xs font-semibold text-[#2563EB] mb-2">
                        Döngü İle (Sadece 2 satır!)
                      </div>
                      <div className="p-3 bg-white rounded-lg border border-[#BFDBFE] font-mono text-xs text-[#111827]">
                        <div className="flex items-center gap-1.5 font-semibold text-[#D97706]">
                          <Repeat className="w-3.5 h-3.5" />
                          <span>Tekrarla ({loopCount} kez):</span>
                        </div>
                        <div className="pl-5 pt-1.5 text-[#2563EB]">İleri Git()</div>
                      </div>
                      <p className="text-xs text-[#374151] mt-3">
                        Toplam <span className="font-semibold tabular-nums">{loopCount - 2}</span> satır
                        kod tasarrufu sağladın!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTopic.id === 'conditions' && (
                <div>
                  <h4 className="font-display text-base font-semibold text-[#111827] mb-1">
                    Canlı Koşul Simülatörü (EĞER / DEĞİLSE)
                  </h4>
                  <p className="text-sm text-[#4B5563] mb-4">
                    Aşağıdaki durumları değiştir ve bilgisayarın hangi kararı verdiğini gör.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                    <div className="p-4 rounded-xl border border-[#DCE3ED] bg-[#F8FAFC]">
                      <div className="text-xs font-semibold text-[#6B7280] mb-2">1. Hava Durumu</div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setWeatherState('rain');
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-1.5 border cursor-pointer ${
                            weatherState === 'rain'
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-white text-[#374151] border-[#DCE3ED]'
                          }`}
                        >
                          <CloudRain className="w-4 h-4" />
                          Yağmurlu
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setWeatherState('sun');
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-1.5 border cursor-pointer ${
                            weatherState === 'sun'
                              ? 'bg-[#D97706] text-white border-[#D97706]'
                              : 'bg-white text-[#374151] border-[#DCE3ED]'
                          }`}
                        >
                          <Sun className="w-4 h-4" />
                          Güneşli
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[#DCE3ED] bg-[#F8FAFC]">
                      <div className="text-xs font-semibold text-[#6B7280] mb-2">
                        2. Ödevler Bitti mi?
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setHomeworkDone(true);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border cursor-pointer ${
                            homeworkDone
                              ? 'bg-[#059669] text-white border-[#059669]'
                              : 'bg-white text-[#374151] border-[#DCE3ED]'
                          }`}
                        >
                          Evet, Bitti
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setHomeworkDone(false);
                          }}
                          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border cursor-pointer ${
                            !homeworkDone
                              ? 'bg-[#DC2626] text-white border-[#DC2626]'
                              : 'bg-white text-[#374151] border-[#DCE3ED]'
                          }`}
                        >
                          Hayır, Kaldı
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#EEF2F7] border border-[#DCE3ED] font-mono text-xs sm:text-sm space-y-1.5">
                    <div>
                      <span className="text-[#2563EB] font-semibold">EĞER</span> (Hava == Yağmurlu){' '}
                      <span className="text-[#2563EB] font-semibold">İSE</span> →{' '}
                      <span
                        className={
                          weatherState === 'rain' ? 'font-bold text-[#059669]' : 'text-[#6B7280]'
                        }
                      >
                        Şemsiye Al!
                      </span>{' '}
                      <span className="text-[#2563EB] font-semibold">DEĞİLSE</span> →{' '}
                      <span
                        className={
                          weatherState === 'sun' ? 'font-bold text-[#059669]' : 'text-[#6B7280]'
                        }
                      >
                        Güneş Şapkası Tak!
                      </span>
                    </div>
                    <div>
                      <span className="text-[#2563EB] font-semibold">EĞER</span> (Ödev == Bitti){' '}
                      <span className="text-[#2563EB] font-semibold">VE</span> (Hava == Güneşli){' '}
                      <span className="text-[#2563EB] font-semibold">İSE</span> →{' '}
                      <span
                        className={
                          homeworkDone && weatherState === 'sun'
                            ? 'font-bold text-[#059669]'
                            : 'font-bold text-[#D97706]'
                        }
                      >
                        {homeworkDone && weatherState === 'sun'
                          ? 'Parkta Oyun Oynayabilirsin!'
                          : homeworkDone
                          ? 'Evde Kutu Oyunu Oyna!'
                          : 'Önce Ödevini Tamamla!'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTopic.id === 'binary' && (
                <div>
                  <h4 className="font-display text-base font-semibold text-[#111827] mb-1">
                    4-Bit Anahtar Deneyi (0 ve 1)
                  </h4>
                  <p className="text-sm text-[#4B5563] mb-4">
                    Kartlara tıklayarak elektrik anahtarlarını Aç (1) veya Kapat (0).
                  </p>

                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {[8, 4, 2, 1].map((weight, idx) => {
                      const isOn = miniBits[idx] === 1;
                      return (
                        <button
                          key={weight}
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            const next = [...miniBits];
                            next[idx] = isOn ? 0 : 1;
                            setMiniBits(next);
                          }}
                          className={`p-4 rounded-xl border text-center transition-colors cursor-pointer ${
                            isOn
                              ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                              : 'bg-[#F8FAFC] text-[#374151] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                          }`}
                        >
                          <div className="text-xs opacity-80">Değer: {weight}</div>
                          <div className="font-mono text-2xl font-bold mt-1 tabular-nums">
                            {miniBits[idx]}
                          </div>
                          <div className="text-xs mt-1">{isOn ? 'AÇIK' : 'KAPALI'}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3ED] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-[#374151]">
                      İkili Kod:{' '}
                      <span className="font-mono font-bold text-[#2563EB] tracking-widest">
                        {miniBits.join('')}
                      </span>
                    </div>
                    <div className="text-sm text-[#374151]">
                      Onluk Karşılığı:{' '}
                      <span className="font-display text-xl font-bold text-[#111827] tabular-nums">
                        {miniDecimal}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#DCE3ED]">
              <p className="text-sm text-[#4B5563]">
                <span className="font-semibold text-[#111827]">Önemli Not:</span>{' '}
                {activeTopic.keyTakeaway}
              </p>

              <button
                type="button"
                onClick={onJumpToMaze}
                className="px-4 py-2 text-sm font-semibold text-[#2563EB] bg-white border border-[#BFDBFE] hover:bg-[#EFF6FF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Oyunda Uygula →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
