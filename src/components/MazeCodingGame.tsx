import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BatteryCharging,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  HelpCircle,
  Mountain,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Star,
  StepForward,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import mascotRoboImg from '../assets/images/mascot_robo_explorer_1796797728637.jpg';
import { MAZE_LEVELS } from '../data/gamesData';
import { BasicCommand, Direction, GridCoord, ProgramBlock } from '../types/curriculum';
import { soundFX } from '../utils/sound';

interface MazeCodingGameProps {
  mazeStars: Record<string, number>;
  onLevelComplete: (levelId: string, stars: number) => void;
}

type ExecutionState = 'IDLE' | 'RUNNING' | 'WON' | 'FAILED';

interface FlattenedStep {
  command: BasicCommand;
  blockId: string;
  parentRepeatId?: string;
}

const MASCOT_PATH = mascotRoboImg;

const DIR_ROTATION: Record<Direction, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

const DIR_DELTA: Record<Direction, GridCoord> = {
  N: { r: -1, c: 0 },
  E: { r: 0, c: 1 },
  S: { r: 1, c: 0 },
  W: { r: 0, c: -1 },
};

const TURN_RIGHT: Record<Direction, Direction> = {
  N: 'E',
  E: 'S',
  S: 'W',
  W: 'N',
};

const TURN_LEFT: Record<Direction, Direction> = {
  N: 'W',
  W: 'S',
  S: 'E',
  E: 'N',
};

function makeId() {
  return `blk-${Math.random().toString(36).slice(2, 9)}`;
}

function countBlocks(blocks: ProgramBlock[]): number {
  return blocks.reduce((acc, blk) => {
    if (blk.type === 'REPEAT') {
      return acc + 1 + countBlocks(blk.children || []);
    }
    return acc + 1;
  }, 0);
}

function flattenProgram(blocks: ProgramBlock[]): FlattenedStep[] {
  const steps: FlattenedStep[] = [];
  for (const blk of blocks) {
    if (blk.type === 'REPEAT') {
      const repeatTimes = blk.count || 2;
      const children = blk.children || [];
      for (let i = 0; i < repeatTimes; i++) {
        for (const child of children) {
          if (child.type !== 'REPEAT') {
            steps.push({
              command: child.type,
              blockId: child.id,
              parentRepeatId: blk.id,
            });
          }
        }
      }
    } else {
      steps.push({ command: blk.type, blockId: blk.id });
    }
  }
  return steps;
}

export const MazeCodingGame: React.FC<MazeCodingGameProps> = ({
  mazeStars,
  onLevelComplete,
}) => {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = MAZE_LEVELS[levelIndex];

  const [program, setProgram] = useState<ProgramBlock[]>([]);
  const [activeContainerId, setActiveContainerId] = useState<string | null>(null);
  const [execState, setExecState] = useState<ExecutionState>('IDLE');
  const [robotPos, setRobotPos] = useState<GridCoord>(level.start);
  const [robotDir, setRobotDir] = useState<Direction>(level.startDir);
  const [collectedBatteries, setCollectedBatteries] = useState<string[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Sağdaki komut bloklarına tıklayarak robotun yolunu kodla.'
  );
  const [showHint, setShowHint] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const [muted, setMuted] = useState(false);
  const [mascotError, setMascotError] = useState(false);
  const [lastEarnedStars, setLastEarnedStars] = useState(0);

  // Step-by-step cursor
  const stepCursorRef = useRef<{
    steps: FlattenedStep[];
    index: number;
    pos: GridCoord;
    dir: Direction;
    batteries: string[];
  } | null>(null);

  const timerRef = useRef<number | null>(null);

  const clearRunTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearRunTimer();
  }, []);

  const resetBoard = (targetLevel = level, keepProgram = true) => {
    clearRunTimer();
    setExecState('IDLE');
    setRobotPos(targetLevel.start);
    setRobotDir(targetLevel.startDir);
    setCollectedBatteries([]);
    setActiveBlockId(null);
    setLastEarnedStars(0);
    stepCursorRef.current = null;
    if (!keepProgram) {
      setProgram([]);
      setActiveContainerId(null);
    }
    setStatusMessage('Komutlarını hazırla ve "Çalıştır" düğmesine bas.');
  };

  const handleSelectLevel = (idx: number) => {
    soundFX.click();
    const nextLvl = MAZE_LEVELS[idx];
    setLevelIndex(idx);
    setShowHint(false);
    resetBoard(nextLvl, false);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.muted = next;
  };

  const addBlock = (type: BasicCommand | 'REPEAT') => {
    if (execState === 'RUNNING') return;
    if (execState === 'WON' || execState === 'FAILED') {
      resetBoard(level, true);
    }
    soundFX.click();

    if (type === 'REPEAT') {
      const newRepeat: ProgramBlock = {
        id: makeId(),
        type: 'REPEAT',
        count: 3,
        children: [],
      };
      setProgram((prev) => [...prev, newRepeat]);
      setActiveContainerId(newRepeat.id);
      return;
    }

    const newCmd: ProgramBlock = { id: makeId(), type };
    if (activeContainerId) {
      const hasRepeat = program.some((b) => b.id === activeContainerId && b.type === 'REPEAT');
      if (hasRepeat) {
        setProgram((prev) =>
          prev.map((b) =>
            b.id === activeContainerId
              ? { ...b, children: [...(b.children || []), newCmd] }
              : b
          )
        );
        return;
      }
    }
    setProgram((prev) => [...prev, newCmd]);
  };

  const removeBlock = (blockId: string, parentId?: string) => {
    if (execState === 'RUNNING') return;
    soundFX.click();
    if (parentId) {
      setProgram((prev) =>
        prev.map((b) =>
          b.id === parentId
            ? { ...b, children: (b.children || []).filter((c) => c.id !== blockId) }
            : b
        )
      );
    } else {
      if (activeContainerId === blockId) setActiveContainerId(null);
      setProgram((prev) => prev.filter((b) => b.id !== blockId));
    }
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    if (execState === 'RUNNING') return;
    const target = index + delta;
    if (target < 0 || target >= program.length) return;
    soundFX.click();
    const copy = [...program];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setProgram(copy);
  };

  const updateRepeatCount = (repeatId: string, delta: number) => {
    if (execState === 'RUNNING') return;
    soundFX.click();
    setProgram((prev) =>
      prev.map((b) =>
        b.id === repeatId
          ? { ...b, count: Math.min(6, Math.max(2, (b.count || 2) + delta)) }
          : b
      )
    );
  };

  const evaluateSingleStep = (
    cmd: BasicCommand,
    pos: GridCoord,
    dir: Direction,
    batteries: string[]
  ): {
    ok: boolean;
    nextPos: GridCoord;
    nextDir: Direction;
    nextBatteries: string[];
    errorMsg?: string;
    pickedUp?: boolean;
  } => {
    if (cmd === 'TURN_RIGHT') {
      soundFX.turn();
      return {
        ok: true,
        nextPos: pos,
        nextDir: TURN_RIGHT[dir],
        nextBatteries: batteries,
      };
    }
    if (cmd === 'TURN_LEFT') {
      soundFX.turn();
      return {
        ok: true,
        nextPos: pos,
        nextDir: TURN_LEFT[dir],
        nextBatteries: batteries,
      };
    }

    const d = DIR_DELTA[dir];
    const nextPos = { r: pos.r + d.r, c: pos.c + d.c };

    if (
      nextPos.r < 0 ||
      nextPos.r >= level.rows ||
      nextPos.c < 0 ||
      nextPos.c >= level.cols
    ) {
      soundFX.error();
      return {
        ok: false,
        nextPos: pos,
        nextDir: dir,
        nextBatteries: batteries,
        errorMsg: 'Robot haritanın sınırına çarptı! Dönüş komutunu kontrol et.',
      };
    }

    const hitObstacle = level.obstacles.some(
      (o) => o.r === nextPos.r && o.c === nextPos.c
    );
    if (hitObstacle) {
      soundFX.error();
      return {
        ok: false,
        nextPos: pos,
        nextDir: dir,
        nextBatteries: batteries,
        errorMsg: 'Robot kayalığa çarptı! Engelden kaçınmak için yön değiştir.',
      };
    }

    const key = `${nextPos.r}-${nextPos.c}`;
    const hasBattery = level.batteries.some((b) => b.r === nextPos.r && b.c === nextPos.c);
    let nextBatteries = batteries;
    let pickedUp = false;

    if (hasBattery && !batteries.includes(key)) {
      nextBatteries = [...batteries, key];
      pickedUp = true;
      soundFX.pickup();
    } else {
      soundFX.step();
    }

    return {
      ok: true,
      nextPos,
      nextDir: dir,
      nextBatteries,
      pickedUp,
    };
  };

  const finalizeRun = (finalPos: GridCoord, finalBatteries: string[]) => {
    const reachedGoal = finalPos.r === level.goal.r && finalPos.c === level.goal.c;
    const allBatteriesCollected = finalBatteries.length === level.batteries.length;

    if (reachedGoal && allBatteriesCollected) {
      soundFX.victory();
      const usedBlocks = countBlocks(program);
      const stars =
        usedBlocks <= level.optimalBlocks
          ? 3
          : usedBlocks <= level.optimalBlocks + 2
          ? 2
          : 1;
      setExecState('WON');
      setLastEarnedStars(stars);
      onLevelComplete(level.id, stars);
      setStatusMessage(
        stars === 3
          ? `Mükemmel! Tam ${usedBlocks} blokla 3 yıldız kazandın!`
          : `Harika! Bölümü ${stars} yıldızla tamamladın. (3 yıldız hedefi: ${level.optimalBlocks} blok)`
      );
    } else if (reachedGoal && !allBatteriesCollected) {
      soundFX.error();
      setExecState('FAILED');
      setStatusMessage(
        `Bayrağa ulaştın ama ${
          level.batteries.length - finalBatteries.length
        } enerji pilini toplamayı unuttun!`
      );
    } else {
      soundFX.error();
      setExecState('FAILED');
      setStatusMessage('Komutlar bitti ama robot henüz bayrağa ulaşamadı.');
    }
  };

  const runProgram = () => {
    const flat = flattenProgram(program);
    if (flat.length === 0) {
      soundFX.error();
      setStatusMessage('Çalıştırmadan önce en az bir komut bloğu eklemelisin.');
      return;
    }

    clearRunTimer();
    setRobotPos(level.start);
    setRobotDir(level.startDir);
    setCollectedBatteries([]);
    setExecState('RUNNING');
    setStatusMessage('Program çalışıyor...');
    stepCursorRef.current = null;

    let pos = level.start;
    let dir = level.startDir;
    let batteries: string[] = [];
    let idx = 0;
    const stepDelay = fastMode ? 220 : 440;

    const tick = () => {
      if (idx >= flat.length) {
        setActiveBlockId(null);
        finalizeRun(pos, batteries);
        return;
      }

      const step = flat[idx];
      setActiveBlockId(step.blockId);

      const res = evaluateSingleStep(step.command, pos, dir, batteries);
      if (!res.ok) {
        setExecState('FAILED');
        setStatusMessage(res.errorMsg || 'Hata oluştu.');
        return;
      }

      pos = res.nextPos;
      dir = res.nextDir;
      batteries = res.nextBatteries;

      setRobotPos(pos);
      setRobotDir(dir);
      setCollectedBatteries(batteries);

      idx += 1;
      timerRef.current = window.setTimeout(tick, stepDelay);
    };

    timerRef.current = window.setTimeout(tick, 180);
  };

  const stepProgram = () => {
    if (execState === 'RUNNING') return;

    if (!stepCursorRef.current || execState === 'WON' || execState === 'FAILED') {
      const flat = flattenProgram(program);
      if (flat.length === 0) {
        soundFX.error();
        setStatusMessage('Adım adım çalıştırmak için önce blok ekle.');
        return;
      }
      setRobotPos(level.start);
      setRobotDir(level.startDir);
      setCollectedBatteries([]);
      setExecState('IDLE');
      stepCursorRef.current = {
        steps: flat,
        index: 0,
        pos: level.start,
        dir: level.startDir,
        batteries: [],
      };
    }

    const cursor = stepCursorRef.current;
    if (cursor.index >= cursor.steps.length) {
      setActiveBlockId(null);
      finalizeRun(cursor.pos, cursor.batteries);
      stepCursorRef.current = null;
      return;
    }

    const step = cursor.steps[cursor.index];
    setActiveBlockId(step.blockId);
    const res = evaluateSingleStep(
      step.command,
      cursor.pos,
      cursor.dir,
      cursor.batteries
    );

    if (!res.ok) {
      setExecState('FAILED');
      setStatusMessage(res.errorMsg || 'Hata oluştu.');
      stepCursorRef.current = null;
      return;
    }

    cursor.pos = res.nextPos;
    cursor.dir = res.nextDir;
    cursor.batteries = res.nextBatteries;
    cursor.index += 1;

    setRobotPos(cursor.pos);
    setRobotDir(cursor.dir);
    setCollectedBatteries(cursor.batteries);
    setStatusMessage(
      `Adım ${cursor.index} / ${cursor.steps.length} çalıştırıldı.`
    );

    if (cursor.index >= cursor.steps.length) {
      setActiveBlockId(null);
      finalizeRun(cursor.pos, cursor.batteries);
      stepCursorRef.current = null;
    }
  };

  const totalUsedBlocks = useMemo(() => countBlocks(program), [program]);

  const renderCommandLabel = (type: BasicCommand) => {
    switch (type) {
      case 'MOVE':
        return 'İleri Git';
      case 'TURN_RIGHT':
        return 'Sağa Dön';
      case 'TURN_LEFT':
        return 'Sola Dön';
    }
  };

  const renderCommandIcon = (type: BasicCommand) => {
    switch (type) {
      case 'MOVE':
        return <ArrowUp className="w-4 h-4 shrink-0" />;
      case 'TURN_RIGHT':
        return <CornerUpRight className="w-4 h-4 shrink-0" />;
      case 'TURN_LEFT':
        return <CornerUpLeft className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <section id="oyun-alani" className="py-12 sm:py-16 border-t border-[#DCE3ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Level Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-medium text-[#2563EB] mb-1.5">
              Oyun Alanı · Blok Kodlama Labirenti
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
              Robo-Kaşif Labirenti
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EEF2F7] border border-[#DCE3ED] rounded-xl">
            {MAZE_LEVELS.map((lvl, idx) => {
              const active = idx === levelIndex;
              const stars = mazeStars[lvl.id] || 0;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelectLevel(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  <span className="tabular-nums">Bölüm {lvl.number}</span>
                  {stars > 0 && (
                    <span className="inline-flex items-center text-[#D97706] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#D97706]" />
                      <span className="ml-0.5 text-xs">{stars}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Zone Educational Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Interactive Grid Stage (7 cols ~58%) */}
          <div className="lg:col-span-7 bg-white border border-[#DCE3ED] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              {/* Stage Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE3ED]">
                <div>
                  <div className="text-xs font-medium text-[#6B7280]">
                    Bölüm {level.number} · {level.concept}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {level.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setFastMode((prev) => !prev);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fastMode
                        ? 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]'
                        : 'bg-[#F8FAFC] text-[#4B5563] border-[#DCE3ED] hover:text-[#111827]'
                    }`}
                  >
                    Hız: {fastMode ? 'Hızlı' : 'Normal'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setShowHint((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#DCE3ED] bg-[#F8FAFC] text-[#374151] hover:bg-[#EEF2F7] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#D97706]" />
                    İpucu
                  </button>

                  <button
                    type="button"
                    aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
                    onClick={toggleMute}
                    className="p-2 rounded-lg border border-[#DCE3ED] bg-[#F8FAFC] text-[#374151] hover:bg-[#EEF2F7] cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#374151] mt-3">{level.objective}</p>

              {showHint && (
                <div className="mt-3 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs sm:text-sm text-[#92400E]">
                  <span className="font-semibold">İpucu:</span> {level.hint}
                </div>
              )}

              {/* Grid Canvas */}
              <div className="mt-5 blueprint-grid border border-[#DCE3ED] rounded-xl p-4 sm:p-6 flex items-center justify-center">
                <div
                  className="grid gap-1.5 sm:gap-2 w-full max-w-[440px]"
                  style={{
                    gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: level.rows }).map((_, r) =>
                    Array.from({ length: level.cols }).map((__, c) => {
                      const isRobot = robotPos.r === r && robotPos.c === c;
                      const isGoal = level.goal.r === r && level.goal.c === c;
                      const isObstacle = level.obstacles.some(
                        (o) => o.r === r && o.c === c
                      );
                      const isBattery = level.batteries.some(
                        (b) => b.r === r && b.c === c
                      );
                      const batteryCollected = collectedBatteries.includes(`${r}-${c}`);

                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`aspect-square rounded-lg border flex items-center justify-center relative transition-colors ${
                            isObstacle
                              ? 'bg-[#CBD5E1] border-[#94A3B8] text-[#475569]'
                              : isGoal
                              ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#059669]'
                              : 'bg-white border-[#DCE3ED]'
                          }`}
                        >
                          {isObstacle && (
                            <Mountain className="w-5 h-5 sm:w-6 sm:h-6 text-[#475569]" />
                          )}

                          {isGoal && !isRobot && (
                            <div className="flex flex-col items-center">
                              <Flag className="w-5 h-5 sm:w-6 sm:h-6 text-[#059669]" />
                            </div>
                          )}

                          {isBattery && !batteryCollected && !isRobot && (
                            <BatteryCharging className="w-5 h-5 sm:w-6 sm:h-6 text-[#D97706]" />
                          )}

                          {isRobot && (
                            <div
                              className="w-[84%] h-[84%] rounded-lg bg-[#2563EB] border-2 border-[#1D4ED8] shadow-sm flex items-center justify-center relative overflow-hidden transition-transform duration-200"
                            >
                              {!mascotError ? (
                                <img
                                  src={MASCOT_PATH}
                                  alt="Robo-Kaşif karakteri"
                                  referrerPolicy="no-referrer"
                                  onError={() => setMascotError(true)}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="font-mono text-xs font-bold text-white">R</span>
                              )}

                              {/* Crisp directional arrow indicator */}
                              <span
                                aria-label={`Yön: ${robotDir}`}
                                style={{ transform: `rotate(${DIR_ROTATION[robotDir]}deg)` }}
                                className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#F59E0B] border border-white text-[#111827] flex items-center justify-center transition-transform duration-200 shadow-xs"
                              >
                                <ArrowUp className="w-3 h-3 stroke-[3]" />
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Stage Status & Win Banner */}
            <div className="mt-4 pt-4 border-t border-[#DCE3ED]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] mb-2 tabular-nums">
                <span>
                  Toplanan Pil: {collectedBatteries.length} / {level.batteries.length}
                </span>
                <span>
                  Kullanılan Blok: {totalUsedBlocks} (3 Yıldız Hedefi: {level.optimalBlocks})
                </span>
              </div>

              <div
                className={`p-3.5 rounded-xl border text-sm font-medium flex flex-wrap items-center justify-between gap-3 ${
                  execState === 'WON'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : execState === 'FAILED'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : 'bg-[#F8FAFC] border-[#DCE3ED] text-[#374151]'
                }`}
              >
                <div className="flex items-center gap-2">
                  {execState === 'WON' && (
                    <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < lastEarnedStars
                              ? 'fill-[#F59E0B] text-[#D97706]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                  <span>{statusMessage}</span>
                </div>

                {execState === 'WON' && levelIndex < MAZE_LEVELS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleSelectLevel(levelIndex + 1)}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sonraki Bölüm →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Zone: Block Palette & Program Deck (5 cols ~42%) */}
          <div className="lg:col-span-5 bg-white border border-[#DCE3ED] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DCE3ED]">
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  Kod Blokları
                </h3>
                {activeContainerId && (
                  <button
                    type="button"
                    onClick={() => setActiveContainerId(null)}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Ana Programa Dön
                  </button>
                )}
              </div>

              {/* Command Palette */}
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <button
                  type="button"
                  disabled={execState === 'RUNNING'}
                  onClick={() => addBlock('MOVE')}
                  className="p-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ArrowUp className="w-4 h-4 shrink-0" />
                  <span>İleri Git</span>
                </button>

                <button
                  type="button"
                  disabled={execState === 'RUNNING'}
                  onClick={() => addBlock('TURN_RIGHT')}
                  className="p-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <CornerUpRight className="w-4 h-4 shrink-0" />
                  <span>Sağa Dön</span>
                </button>

                <button
                  type="button"
                  disabled={execState === 'RUNNING'}
                  onClick={() => addBlock('TURN_LEFT')}
                  className="p-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <CornerUpLeft className="w-4 h-4 shrink-0" />
                  <span>Sola Dön</span>
                </button>

                <button
                  type="button"
                  disabled={execState === 'RUNNING'}
                  onClick={() => addBlock('REPEAT')}
                  className="p-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Repeat className="w-4 h-4 shrink-0" />
                  <span>Tekrarla</span>
                </button>
              </div>

              {/* Active Target Indicator */}
              <div className="mt-4 flex items-center justify-between text-xs text-[#4B5563]">
                <span>
                  Ekleme Hedefi:{' '}
                  <strong className="text-[#111827]">
                    {activeContainerId ? 'Seçili Döngü İçi' : 'Ana Program'}
                  </strong>
                </span>
                {program.length > 0 && (
                  <button
                    type="button"
                    disabled={execState === 'RUNNING'}
                    onClick={() => resetBoard(level, false)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Tümünü Temizle
                  </button>
                )}
              </div>

              {/* Program Workspace */}
              <div className="mt-2.5 min-h-[260px] max-h-[360px] overflow-y-auto p-3 rounded-xl bg-[#F8FAFC] border border-[#DCE3ED] space-y-2">
                {program.length === 0 ? (
                  <div className="h-[220px] flex flex-col items-center justify-center text-center px-4 text-sm text-[#6B7280]">
                    <Plus className="w-6 h-6 text-[#94A3B8] mb-2" />
                    <p>Henüz komut eklenmedi. Yukarıdaki bloklara tıklayarak algoritmanı oluştur.</p>
                  </div>
                ) : (
                  program.map((blk, idx) => {
                    if (blk.type === 'REPEAT') {
                      const isTarget = activeContainerId === blk.id;
                      return (
                        <div
                          key={blk.id}
                          className={`rounded-xl border p-3 transition-colors ${
                            isTarget
                              ? 'bg-[#FFFBEB] border-[#D97706]'
                              : 'bg-white border-[#FCD34D]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Repeat className="w-4 h-4 text-[#D97706]" />
                              <span className="text-sm font-semibold text-[#92400E]">
                                Tekrarla
                              </span>
                              <div className="inline-flex items-center border border-[#FCD34D] rounded-md bg-white">
                                <button
                                  type="button"
                                  aria-label="Tekrar azalt"
                                  onClick={() => updateRepeatCount(blk.id, -1)}
                                  className="px-2 py-0.5 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="px-2 text-xs font-mono font-bold text-[#111827] tabular-nums">
                                  {blk.count || 2}x
                                </span>
                                <button
                                  type="button"
                                  aria-label="Tekrar artır"
                                  onClick={() => updateRepeatCount(blk.id, 1)}
                                  className="px-2 py-0.5 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveContainerId(isTarget ? null : blk.id)
                                }
                                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                  isTarget
                                    ? 'bg-[#D97706] text-white'
                                    : 'bg-[#FEF3C7] text-[#92400E]'
                                }`}
                              >
                                {isTarget ? 'Seçili' : 'İçine Ekle'}
                              </button>
                              <button
                                type="button"
                                aria-label="Yukarı taşı"
                                disabled={idx === 0}
                                onClick={() => moveBlock(idx, -1)}
                                className="p-1 text-[#6B7280] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Aşağı taşı"
                                disabled={idx === program.length - 1}
                                onClick={() => moveBlock(idx, 1)}
                                className="p-1 text-[#6B7280] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Bloğu sil"
                                onClick={() => removeBlock(blk.id)}
                                className="p-1 text-[#DC2626] hover:bg-[#FEE2E2] rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 p-2 rounded-lg bg-[#FFFDF5] border border-[#FDE68A] space-y-1.5">
                            {(blk.children || []).length === 0 ? (
                              <div className="text-xs text-[#92400E]/80 py-1">
                                "İçine Ekle" seçiliyken komut bloklarına tıkla.
                              </div>
                            ) : (
                              (blk.children || []).map((child) => (
                                <div
                                  key={child.id}
                                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-semibold ${
                                    activeBlockId === child.id
                                      ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                                      : 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1.5">
                                    {renderCommandIcon(child.type as BasicCommand)}
                                    {renderCommandLabel(child.type as BasicCommand)}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Alt bloğu sil"
                                    onClick={() => removeBlock(child.id, blk.id)}
                                    className="p-0.5 hover:opacity-75 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    }

                    const isExecuting = activeBlockId === blk.id;
                    return (
                      <div
                        key={blk.id}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                          isExecuting
                            ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                            : 'bg-white text-[#1E40AF] border-[#BFDBFE]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs opacity-60 tabular-nums">
                            {idx + 1}.
                          </span>
                          {renderCommandIcon(blk.type)}
                          <span>{renderCommandLabel(blk.type)}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Yukarı taşı"
                            disabled={idx === 0}
                            onClick={() => moveBlock(idx, -1)}
                            className="p-1 opacity-70 hover:opacity-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Aşağı taşı"
                            disabled={idx === program.length - 1}
                            onClick={() => moveBlock(idx, 1)}
                            className="p-1 opacity-70 hover:opacity-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Bloğu sil"
                            onClick={() => removeBlock(blk.id)}
                            className="p-1 text-[#DC2626] hover:bg-[#FEE2E2] rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Playback Controls */}
            <div className="mt-5 pt-4 border-t border-[#DCE3ED] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={execState === 'RUNNING'}
                onClick={runProgram}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Çalıştır</span>
              </button>

              <button
                type="button"
                disabled={execState === 'RUNNING'}
                onClick={stepProgram}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#111827] bg-[#EEF2F7] hover:bg-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <StepForward className="w-4 h-4" />
                <span>Adım</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  resetBoard(level, true);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#374151] bg-white border border-[#DCE3ED] hover:bg-[#F8FAFC] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Sıfırla</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
