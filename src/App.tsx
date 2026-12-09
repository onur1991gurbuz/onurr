import { useEffect, useState } from 'react';
import { AchievementsSection } from './components/AchievementsSection';
import { BinaryPixelGame } from './components/BinaryPixelGame';
import { DebugAndLogicArena } from './components/DebugAndLogicArena';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LessonsSection } from './components/LessonsSection';
import { MazeCodingGame } from './components/MazeCodingGame';
import { StudentProgress } from './types/curriculum';

const STORAGE_KEY = 'kodatolye5_progress_v1';

const DEFAULT_PROGRESS: StudentProgress = {
  completedLessons: [],
  mazeStars: {},
  solvedPixelPuzzles: [],
  solvedBinaryNumbers: [],
  solvedDebugPuzzles: [],
  solvedLogicPuzzles: [],
};

function loadProgress(): StudentProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      mazeStars: parsed.mazeStars && typeof parsed.mazeStars === 'object' ? parsed.mazeStars : {},
      solvedPixelPuzzles: Array.isArray(parsed.solvedPixelPuzzles)
        ? parsed.solvedPixelPuzzles
        : [],
      solvedBinaryNumbers: Array.isArray(parsed.solvedBinaryNumbers)
        ? parsed.solvedBinaryNumbers
        : [],
      solvedDebugPuzzles: Array.isArray(parsed.solvedDebugPuzzles)
        ? parsed.solvedDebugPuzzles
        : [],
      solvedLogicPuzzles: Array.isArray(parsed.solvedLogicPuzzles)
        ? parsed.solvedLogicPuzzles
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCompleteLesson = (lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  };

  const handleMazeLevelComplete = (levelId: string, stars: number) => {
    setProgress((prev) => {
      const existing = prev.mazeStars[levelId] || 0;
      if (stars <= existing) return prev;
      return {
        ...prev,
        mazeStars: {
          ...prev.mazeStars,
          [levelId]: stars,
        },
      };
    });
  };

  const handleSolvePixelPuzzle = (puzzleId: string) => {
    setProgress((prev) => {
      if (prev.solvedPixelPuzzles.includes(puzzleId)) return prev;
      return {
        ...prev,
        solvedPixelPuzzles: [...prev.solvedPixelPuzzles, puzzleId],
      };
    });
  };

  const handleSolveBinaryNumber = (challengeId: string) => {
    setProgress((prev) => {
      if (prev.solvedBinaryNumbers.includes(challengeId)) return prev;
      return {
        ...prev,
        solvedBinaryNumbers: [...prev.solvedBinaryNumbers, challengeId],
      };
    });
  };

  const handleSolveDebug = (puzzleId: string) => {
    setProgress((prev) => {
      if (prev.solvedDebugPuzzles.includes(puzzleId)) return prev;
      return {
        ...prev,
        solvedDebugPuzzles: [...prev.solvedDebugPuzzles, puzzleId],
      };
    });
  };

  const handleSolveLogic = (puzzleId: string) => {
    setProgress((prev) => {
      if (prev.solvedLogicPuzzles.includes(puzzleId)) return prev;
      return {
        ...prev,
        solvedLogicPuzzles: [...prev.solvedLogicPuzzles, puzzleId],
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#111827]">
      <Header onNavigate={scrollToSection} />

      <main className="flex-1">
        <HeroSection
          progress={progress}
          onStartCoding={() => scrollToSection('oyun-alani')}
          onOpenLessons={() => scrollToSection('dersler')}
        />

        <LessonsSection
          completedLessons={progress.completedLessons}
          onCompleteLesson={handleCompleteLesson}
          onJumpToMaze={() => scrollToSection('oyun-alani')}
        />

        <MazeCodingGame
          mazeStars={progress.mazeStars}
          onLevelComplete={handleMazeLevelComplete}
        />

        <section id="bulmacalar" className="py-12 sm:py-16 border-t border-[#DCE3ED]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div>
              <p className="text-sm font-medium text-[#2563EB] mb-1.5">
                Etkileşimli Bulmacalar
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
                İkili Sayılar, Hata Avı ve Mantık Kapıları
              </h2>
            </div>

            <BinaryPixelGame
              solvedPixelPuzzles={progress.solvedPixelPuzzles}
              solvedBinaryNumbers={progress.solvedBinaryNumbers}
              onSolvePixelPuzzle={handleSolvePixelPuzzle}
              onSolveBinaryNumber={handleSolveBinaryNumber}
            />

            <DebugAndLogicArena
              solvedDebugPuzzles={progress.solvedDebugPuzzles}
              solvedLogicPuzzles={progress.solvedLogicPuzzles}
              onSolveDebug={handleSolveDebug}
              onSolveLogic={handleSolveLogic}
            />
          </div>
        </section>

        <AchievementsSection
          progress={progress}
          onResetProgress={handleResetProgress}
        />
      </main>

      <footer className="border-t border-[#DCE3ED] bg-[#F6F8FB] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#4B5563]">
          <div>
            <span className="font-display font-semibold text-[#111827]">KodAtölye 5</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>5. Sınıf Bilişim Teknolojileri ve Yazılım Öğrenme Platformu</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('dersler')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Dersler
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('oyun-alani')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Oyun Alanı
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('bulmacalar')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Bulmacalar
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
