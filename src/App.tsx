import React, { useEffect, useMemo, useState } from 'react';
import { CLASSROOMS } from './data/curriculum';
import { DomainId, GameProgress, MathQuestion, StudentAvatarId } from './types/game';
import { SchoolBuildingView } from './components/SchoolBuildingView';
import { ClassroomView } from './components/ClassroomView';
import { RewardsCabinetView } from './components/RewardsCabinetView';
import { ProgressView, StudentGuideView } from './components/ProgressAndGuideView';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'amal_math_school_g3_v1';

const DEFAULT_PROGRESS: GameProgress = {
  studentName: 'بطل الرياضيات',
  avatarId: 'faris',
  stars: 0,
  bestStreak: 0,
  currentStreak: 0,
  solvedQuestionIds: [],
  masteredDomainIds: [],
  championWins: 0,
  intensiveDrillsCompleted: 0,
  soundEnabled: true,
};

type ActiveTab = 'school' | 'rewards' | 'progress' | 'guide';

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('school');
  const [activeClassroomId, setActiveClassroomId] = useState<DomainId | null>(null);
  const [championMode, setChampionMode] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const activeClassroom = useMemo(
    () => CLASSROOMS.find((c) => c.id === activeClassroomId) ?? null,
    [activeClassroomId]
  );

  // Pick 1 representative question from each of the 5 classrooms for Champion Challenge
  const championQuestions: MathQuestion[] = useMemo(() => {
    if (!championMode) return [];
    return CLASSROOMS.map((room) => {
      const pool = room.questions;
      const randomIdx = Math.floor(Math.random() * pool.length);
      return pool[randomIdx];
    });
  }, [championMode]);

  const handleEnterClassroom = (domainId: DomainId) => {
    soundEngine.playClick(progress.soundEnabled);
    setChampionMode(false);
    setActiveClassroomId(domainId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChampionChallenge = () => {
    soundEngine.playClick(progress.soundEnabled);
    setActiveClassroomId(null);
    setChampionMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSolveQuestion = (
    questionId: string,
    pointsEarned: number,
    isCorrect: boolean
  ) => {
    setProgress((prev) => {
      if (!isCorrect) {
        return { ...prev, currentStreak: 0 };
      }
      const nextStreak = prev.currentStreak + 1;
      const isDynamicDrill = questionId.startsWith('drill-');
      if (isDynamicDrill) {
        return {
          ...prev,
          stars: prev.stars + pointsEarned,
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        };
      }
      const alreadySolved = prev.solvedQuestionIds.includes(questionId);
      const starGain = alreadySolved ? 5 : pointsEarned;
      const nextSolved = alreadySolved
        ? prev.solvedQuestionIds
        : [...prev.solvedQuestionIds, questionId];

      // Auto-grant domain mastery if all 12 questions in that domain are solved
      const matchingRoom = CLASSROOMS.find((c) =>
        c.questions.some((q) => q.id === questionId)
      );
      let nextMastered = prev.masteredDomainIds;
      if (
        matchingRoom &&
        !prev.masteredDomainIds.includes(matchingRoom.id) &&
        matchingRoom.questions.every((q) => nextSolved.includes(q.id))
      ) {
        nextMastered = [...prev.masteredDomainIds, matchingRoom.id];
      }

      return {
        ...prev,
        stars: prev.stars + starGain,
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        solvedQuestionIds: nextSolved,
        masteredDomainIds: nextMastered,
      };
    });
  };

  const handleCompleteClassroom = (
    domainId: DomainId,
    isChamp: boolean,
    mastered: boolean,
    wasIntensive: boolean
  ) => {
    setProgress((prev) => {
      if (isChamp) {
        return {
          ...prev,
          stars: prev.stars + 30,
          championWins: prev.championWins + 1,
        };
      }
      if (wasIntensive) {
        return {
          ...prev,
          stars: prev.stars + 25,
          intensiveDrillsCompleted: (prev.intensiveDrillsCompleted ?? 0) + 1,
        };
      }
      const alreadyMastered = prev.masteredDomainIds.includes(domainId);
      const grantMastery = mastered && !alreadyMastered;
      return {
        ...prev,
        stars: grantMastery ? prev.stars + 30 : prev.stars + 10,
        masteredDomainIds: grantMastery
          ? [...prev.masteredDomainIds, domainId]
          : prev.masteredDomainIds,
      };
    });
  };

  const handleUpdateProfile = (name: string, avatarId: StudentAvatarId) => {
    soundEngine.playClick(progress.soundEnabled);
    setProgress((prev) => ({ ...prev, studentName: name, avatarId }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      if (next) soundEngine.playClick(true);
      return { ...prev, soundEnabled: next };
    });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    setActiveClassroomId(null);
    setChampionMode(false);
    setActiveTab('school');
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'school', label: 'مبنى المدرسة' },
    { id: 'rewards', label: 'خزانة الجوائز' },
    { id: 'progress', label: 'سجل التقدم' },
    { id: 'guide', label: 'دليل الطالب' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single line) */}
          <button
            type="button"
            onClick={() => {
              setActiveClassroomId(null);
              setChampionMode(false);
              setActiveTab('school');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            مدرسة الأمل للرياضيات
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const isActive =
                !activeClassroomId && !championMode && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(progress.soundEnabled);
                    setActiveClassroomId(null);
                    setChampionMode(false);
                    setActiveTab(item.id);
                  }}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-emerald-800 font-bold border-b-2 border-emerald-700'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleStartChampionChallenge}
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              تحدي الأبطال
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around text-xs font-bold text-slate-600">
          {navItems.map((item) => {
            const isActive =
              !activeClassroomId && !championMode && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveClassroomId(null);
                  setChampionMode(false);
                  setActiveTab(item.id);
                }}
                className={`whitespace-nowrap shrink-0 px-2 py-1 ${
                  isActive ? 'text-emerald-800 underline underline-offset-4' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {championMode ? (
          <ClassroomView
            classroom={CLASSROOMS[4]}
            questions={championQuestions}
            solvedQuestionIds={progress.solvedQuestionIds}
            isChampionMode
            soundEnabled={progress.soundEnabled}
            currentStreak={progress.currentStreak}
            onSolveQuestion={handleSolveQuestion}
            onCompleteClassroom={handleCompleteClassroom}
            onExit={() => {
              setChampionMode(false);
              setActiveTab('school');
            }}
          />
        ) : activeClassroom ? (
          <ClassroomView
            classroom={activeClassroom}
            questions={activeClassroom.questions}
            solvedQuestionIds={progress.solvedQuestionIds}
            soundEnabled={progress.soundEnabled}
            currentStreak={progress.currentStreak}
            onSolveQuestion={handleSolveQuestion}
            onCompleteClassroom={handleCompleteClassroom}
            onExit={() => {
              setActiveClassroomId(null);
              setActiveTab('school');
            }}
          />
        ) : activeTab === 'rewards' ? (
          <RewardsCabinetView
            progress={progress}
            onEnterClassroom={handleEnterClassroom}
          />
        ) : activeTab === 'progress' ? (
          <ProgressView
            progress={progress}
            onEnterClassroom={handleEnterClassroom}
            onResetProgress={handleResetProgress}
          />
        ) : activeTab === 'guide' ? (
          <StudentGuideView onGoHome={() => setActiveTab('school')} />
        ) : (
          <SchoolBuildingView
            progress={progress}
            onSelectClassroom={handleEnterClassroom}
            onStartChampionChallenge={handleStartChampionChallenge}
            onUpdateProfile={handleUpdateProfile}
            onToggleSound={handleToggleSound}
            onOpenRewards={() => {
              soundEngine.playClick(progress.soundEnabled);
              setActiveTab('rewards');
            }}
          />
        )}
      </main>

      <footer className="print:hidden border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>مدرسة الأمل للرياضيات · الصف الثالث الابتدائي</span>
          <span>منهج الرياضيات السعودي التفاعلي</span>
        </div>
      </footer>
    </div>
  );
}
