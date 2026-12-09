import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bug,
  CheckCircle2,
  GitBranch,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { DEBUG_PUZZLES, LOGIC_PUZZLES } from '../data/gamesData';
import { DebugStep } from '../types/curriculum';
import { soundFX } from '../utils/sound';

interface DebugAndLogicArenaProps {
  solvedDebugPuzzles: string[];
  solvedLogicPuzzles: string[];
  onSolveDebug: (puzzleId: string) => void;
  onSolveLogic: (puzzleId: string) => void;
}

export const DebugAndLogicArena: React.FC<DebugAndLogicArenaProps> = ({
  solvedDebugPuzzles,
  solvedLogicPuzzles,
  onSolveDebug,
  onSolveLogic,
}) => {
  const [arenaMode, setArenaMode] = useState<'debug' | 'logic'>('debug');

  // Debug state
  const [debugIdx, setDebugIdx] = useState(0);
  const currentDebug = DEBUG_PUZZLES[debugIdx];
  const [reorderSteps, setReorderSteps] = useState<DebugStep[]>(currentDebug.brokenSteps);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [debugResult, setDebugResult] = useState<{
    checked: boolean;
    passed: boolean;
    message: string;
  }>({ checked: false, passed: false, message: '' });

  // Logic gate state
  const [logicIdx, setLogicIdx] = useState(0);
  const currentLogic = LOGIC_PUZZLES[logicIdx];
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [logicTested, setLogicTested] = useState(false);

  const selectDebugPuzzle = (idx: number) => {
    soundFX.click();
    const next = DEBUG_PUZZLES[idx];
    setDebugIdx(idx);
    setReorderSteps(next.brokenSteps);
    setSelectedFixId(null);
    setDebugResult({ checked: false, passed: false, message: '' });
  };

  const moveDebugStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= reorderSteps.length) return;
    soundFX.click();
    const copy = [...reorderSteps];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setReorderSteps(copy);
    setDebugResult({ checked: false, passed: false, message: '' });
  };

  const testDebugSolution = () => {
    if (currentDebug.mode === 'reorder') {
      const ok = reorderSteps.every(
        (step, i) => step.id === currentDebug.correctOrderIds?.[i]
      );
      if (ok) {
        soundFX.victory();
        onSolveDebug(currentDebug.id);
        setDebugResult({
          checked: true,
          passed: true,
          message: currentDebug.successExplanation,
        });
      } else {
        soundFX.error();
        setDebugResult({
          checked: true,
          passed: false,
          message: 'Sıralamada hâlâ bir hata var. Adımları baştan sona tekrar düşün!',
        });
      }
    } else {
      if (!selectedFixId) {
        soundFX.error();
        setDebugResult({
          checked: true,
          passed: false,
          message: 'Test etmeden önce aşağıdaki düzeltme seçeneklerinden birini seç.',
        });
        return;
      }
      const chosen = currentDebug.fixOptions?.find((o) => o.id === selectedFixId);
      if (chosen?.isCorrect) {
        soundFX.victory();
        onSolveDebug(currentDebug.id);
        setDebugResult({
          checked: true,
          passed: true,
          message: chosen.feedback,
        });
      } else {
        soundFX.error();
        setDebugResult({
          checked: true,
          passed: false,
          message: chosen?.feedback || 'Bu düzeltme hatayı çözmedi.',
        });
      }
    }
  };

  const selectLogicPuzzle = (idx: number) => {
    soundFX.click();
    setLogicIdx(idx);
    setSelectedRuleId(null);
    setLogicTested(false);
  };

  const chosenRule = currentLogic.ruleOptions.find((r) => r.id === selectedRuleId);

  const runLogicSimulation = () => {
    if (!chosenRule) {
      soundFX.error();
      return;
    }
    setLogicTested(true);
    if (chosenRule.isCorrect) {
      soundFX.victory();
      onSolveLogic(currentLogic.id);
    } else {
      soundFX.error();
    }
  };

  return (
    <div className="bg-white border border-[#DCE3ED] rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCE3ED]">
        <div>
          <div className="text-xs font-medium text-[#6B7280]">
            Bulmaca Stüdyosu · Hata Ayıklama ve Koşul Mantığı
          </div>
          <h3 className="font-display text-2xl font-bold text-[#111827] mt-1">
            Böcek Avcısı ve Mantık Kapıları
          </h3>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#EEF2F7] border border-[#DCE3ED] rounded-xl self-start">
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setArenaMode('debug');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              arenaMode === 'debug'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <Bug className="w-4 h-4" />
            <span>Böcek Avcısı ({solvedDebugPuzzles.length}/5)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setArenaMode('logic');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              arenaMode === 'logic'
                ? 'bg-white text-[#111827] shadow-sm'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Mantık Kapısı ({solvedLogicPuzzles.length}/5)</span>
          </button>
        </div>
      </div>

      {arenaMode === 'debug' ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            {DEBUG_PUZZLES.map((p, idx) => {
              const active = idx === debugIdx;
              const solved = solvedDebugPuzzles.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectDebugPuzzle(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB]'
                      : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                  }`}
                >
                  <div>
                    <div className="text-xs text-[#6B7280]">
                      Görev {p.number} · {p.bugType}
                    </div>
                    <div className="font-display text-sm font-semibold text-[#111827] mt-0.5">
                      {p.title}
                    </div>
                  </div>
                  {solved && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div className="text-xs font-medium text-[#DC2626]">
                  Hata Türü: {currentDebug.bugType} · {currentDebug.concept}
                </div>
                <h4 className="font-display text-xl font-bold text-[#111827] mt-0.5">
                  {currentDebug.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => selectDebugPuzzle(debugIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DCE3ED] bg-white text-[#374151] hover:bg-[#EEF2F7] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Başa Al
              </button>
            </div>

            <p className="text-sm text-[#374151] mb-5">{currentDebug.scenario}</p>

            {currentDebug.mode === 'reorder' ? (
              <div className="space-y-2 mb-5">
                {reorderSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#DCE3ED]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-[#EEF2F7] font-mono text-xs font-bold text-[#111827] flex items-center justify-center tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#111827]">{step.text}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Yukarı al"
                        disabled={idx === 0}
                        onClick={() => moveDebugStep(idx, -1)}
                        className="p-2 rounded-lg border border-[#DCE3ED] bg-[#F8FAFC] hover:bg-[#EEF2F7] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Aşağı al"
                        disabled={idx === reorderSteps.length - 1}
                        onClick={() => moveDebugStep(idx, 1)}
                        className="p-2 rounded-lg border border-[#DCE3ED] bg-[#F8FAFC] hover:bg-[#EEF2F7] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4 mb-5">
                <div className="p-4 rounded-xl bg-[#111827] text-[#F8FAFC] font-mono text-xs sm:text-sm space-y-1.5">
                  {currentDebug.brokenSteps.map((step) => {
                    const isFaulty = step.id === currentDebug.faultyStepId;
                    return (
                      <div
                        key={step.id}
                        className={`px-2.5 py-1.5 rounded ${
                          isFaulty
                            ? 'bg-[#DC2626]/25 text-[#FCA5A5] border border-[#EF4444]/40'
                            : 'text-[#E2E8F0]'
                        }`}
                      >
                        {step.text}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#4B5563] mb-2">
                    Hatalı satırı düzeltmek için doğru çözümü seç:
                  </div>
                  <div className="space-y-2">
                    {currentDebug.fixOptions?.map((opt) => {
                      const selected = selectedFixId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setSelectedFixId(opt.id);
                            setDebugResult({ checked: false, passed: false, message: '' });
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF]'
                              : 'bg-white border-[#DCE3ED] text-[#111827] hover:bg-[#EEF2F7]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={testDebugSolution}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Algoritmayı Test Et</span>
              </button>

              {debugResult.checked && debugResult.passed && debugIdx < DEBUG_PUZZLES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectDebugPuzzle(debugIdx + 1)}
                  className="px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-lg cursor-pointer"
                >
                  Sonraki Görev →
                </button>
              )}
            </div>

            {debugResult.checked && (
              <div
                className={`mt-4 p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                  debugResult.passed
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                {debugResult.passed ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#059669]" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#DC2626]" />
                )}
                <span>{debugResult.message}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            {LOGIC_PUZZLES.map((p, idx) => {
              const active = idx === logicIdx;
              const solved = solvedLogicPuzzles.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectLogicPuzzle(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB]'
                      : 'bg-[#F8FAFC] border-[#DCE3ED] hover:bg-[#EEF2F7]'
                  }`}
                >
                  <div>
                    <div className="text-xs text-[#6B7280]">
                      Senaryo {p.number} · {p.concept}
                    </div>
                    <div className="font-display text-sm font-semibold text-[#111827] mt-0.5">
                      {p.title}
                    </div>
                  </div>
                  {solved && <CheckCircle2 className="w-4 h-4 text-[#059669]" />}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#DCE3ED] rounded-2xl p-5 sm:p-6">
            <div className="mb-4">
              <div className="text-xs font-medium text-[#2563EB]">
                {currentLogic.concept} · Karar Kapısı
              </div>
              <h4 className="font-display text-xl font-bold text-[#111827] mt-0.5">
                {currentLogic.title}
              </h4>
              <p className="text-sm text-[#374151] mt-1">{currentLogic.scenario}</p>
            </div>

            {/* Branch Labels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="p-3 rounded-xl bg-white border border-[#DCE3ED]">
                <span className="text-xs font-mono font-bold text-[#2563EB]">YOL A</span>
                <div className="text-sm font-semibold text-[#111827] mt-0.5">
                  {currentLogic.branchALabel}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#DCE3ED]">
                <span className="text-xs font-mono font-bold text-[#D97706]">YOL B</span>
                <div className="text-sm font-semibold text-[#111827] mt-0.5">
                  {currentLogic.branchBLabel}
                </div>
              </div>
            </div>

            {/* Rule Selection */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#4B5563] mb-2">
                {currentLogic.rulePrompt}
              </div>
              <div className="space-y-2">
                {currentLogic.ruleOptions.map((opt) => {
                  const selected = selectedRuleId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSelectedRuleId(opt.id);
                        setLogicTested(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border font-mono text-xs sm:text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF] font-semibold'
                          : 'bg-white border-[#DCE3ED] text-[#111827] hover:bg-[#EEF2F7]'
                      }`}
                    >
                      {opt.expression}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Test Cases Table */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#4B5563] mb-2">
                Örnek Test Durumları (Simülasyon):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentLogic.testCases.map((tc) => {
                  const isCorrect = logicTested && chosenRule?.isCorrect;
                  const isWrong = logicTested && !chosenRule?.isCorrect;
                  return (
                    <div
                      key={tc.id}
                      className={`p-3.5 rounded-xl border bg-white ${
                        isCorrect
                          ? 'border-[#6EE7B7]'
                          : isWrong
                          ? 'border-[#FCA5A5]'
                          : 'border-[#DCE3ED]'
                      }`}
                    >
                      <div className="font-display text-sm font-bold text-[#111827]">
                        {tc.itemName}
                      </div>
                      <div className="text-xs text-[#4B5563] mt-1 space-y-0.5">
                        {Object.entries(tc.traits).map(([k, v]) => (
                          <div key={k}>
                            {k}: <span className="font-mono font-semibold text-[#111827]">{v}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] text-xs font-semibold">
                        Beklenen:{' '}
                        <span className="text-[#2563EB]">Yol {tc.expectedBranch}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={!selectedRuleId}
                onClick={runLogicSimulation}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Testleri Çalıştır</span>
              </button>

              {logicTested && chosenRule?.isCorrect && logicIdx < LOGIC_PUZZLES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectLogicPuzzle(logicIdx + 1)}
                  className="px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-lg cursor-pointer"
                >
                  Sonraki Senaryo →
                </button>
              )}
            </div>

            {logicTested && chosenRule && (
              <div
                className={`mt-4 p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                  chosenRule.isCorrect
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                {chosenRule.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#059669]" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#DC2626]" />
                )}
                <span>{chosenRule.explanation}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
