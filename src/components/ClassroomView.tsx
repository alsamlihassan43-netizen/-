import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  HelpCircle,
  RefreshCw,
  Repeat,
  Sparkles,
  Star,
  Target,
  XCircle,
} from 'lucide-react';
import { CLASSROOMS } from '../data/curriculum';
import { Classroom, DifficultyTier, MathQuestion } from '../types/game';
import { generateIntensiveDrills } from '../utils/drillGenerator';
import { toHindiDigits } from '../utils/numerals';
import { soundEngine } from '../utils/sound';
import {
  AbacusManipulative,
  AnalogClockVisual,
  ArrayGridManipulative,
  FractionWheelManipulative,
  GeoBoardManipulative,
  NumericKeypadInput,
  QuestionVisualStage,
  SandboxHelperBar,
} from './InteractiveManipulatives';

type ClassroomMode = 'all' | DifficultyTier | 'intensive' | 'remediation';

interface ClassroomViewProps {
  classroom: Classroom;
  questions: MathQuestion[];
  solvedQuestionIds: string[];
  isChampionMode?: boolean;
  soundEnabled: boolean;
  currentStreak: number;
  onSolveQuestion: (questionId: string, pointsEarned: number, isCorrect: boolean) => void;
  onCompleteClassroom: (
    domainId: Classroom['id'],
    isChampionMode: boolean,
    mastered: boolean,
    wasIntensive: boolean
  ) => void;
  onExit: () => void;
}

const TIER_LABELS: Record<DifficultyTier, string> = {
  foundation: 'المستوى ١: التمهيد',
  practice: 'المستوى ٢: التطبيق',
  mastery: 'المستوى ٣: الإتقان',
};

export const ClassroomView: React.FC<ClassroomViewProps> = ({
  classroom,
  questions,
  solvedQuestionIds,
  isChampionMode = false,
  soundEnabled,
  currentStreak,
  onSolveQuestion,
  onCompleteClassroom,
  onExit,
}) => {
  const [mode, setMode] = useState<ClassroomMode>('all');
  const [intensivePool, setIntensivePool] = useState<MathQuestion[]>([]);
  const [remediationPool, setRemediationPool] = useState<MathQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [numericAnswer, setNumericAnswer] = useState('');
  const [sessionStars, setSessionStars] = useState(0);
  const [firstTryCorrectIds, setFirstTryCorrectIds] = useState<string[]>([]);
  const [missedDuringSession, setMissedDuringSession] = useState<MathQuestion[]>([]);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [teacherMessage, setTeacherMessage] = useState(classroom.teacherGreeting);
  const [showConfetti, setShowConfetti] = useState(false);

  // Interactive manipulative states
  const [abacusDigits, setAbacusDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [arraySelection, setArraySelection] = useState<{ rows: number; cols: number }>({
    rows: 1,
    cols: 1,
  });
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [selectedGeoCells, setSelectedGeoCells] = useState<string[]>([]);
  const [showScratchpadTool, setShowScratchpadTool] = useState(false);

  const activeQuestions = useMemo(() => {
    if (isChampionMode) return questions;
    if (mode === 'intensive') return intensivePool;
    if (mode === 'remediation') return remediationPool;
    if (mode === 'foundation' || mode === 'practice' || mode === 'mastery') {
      return questions.filter((q) => q.tier === mode);
    }
    return questions;
  }, [isChampionMode, mode, questions, intensivePool, remediationPool]);

  const currentQuestion = activeQuestions[currentIdx] ?? activeQuestions[0];
  const activeTeacherRoom = isChampionMode
    ? (CLASSROOMS.find((c) => c.id === currentQuestion?.domainId) ?? classroom)
    : classroom;

  const resetManipulativesForQuestion = () => {
    setAbacusDigits([0, 0, 0, 0]);
    setArraySelection({ rows: 1, cols: 1 });
    setSelectedSlices([]);
    setSelectedGeoCells([]);
    setSelectedOption(null);
    setNumericAnswer('');
    setFeedbackState('idle');
    setShowHint(false);
    setShowScratchpadTool(false);
    setWrongAttemptsOnCurrent(0);
  };

  useEffect(() => {
    resetManipulativesForQuestion();
    if (!currentQuestion) return;
    if (currentIdx === 0) {
      if (isChampionMode) {
        setTeacherMessage(
          'أهلاً بك في تحدي الأبطال! أجب عن هذه المسائل المتنوعة من جميع المجالات لتربح الكأس!'
        );
      } else if (mode === 'intensive') {
        setTeacherMessage(
          'أحسنت اختيار التدريب المكثف! هذه ٦ تمارين جديدة تماماً لتثبيت المهارة والسرعة.'
        );
      } else if (mode === 'remediation') {
        setTeacherMessage(
          'هيا نراجع المسائل التي احتاجت لمحاولة إضافية حتى تتقنها بنسبة ١٠٠٪!'
        );
      } else {
        setTeacherMessage(classroom.teacherGreeting);
      }
    } else {
      setTeacherMessage(
        `التمرين ${toHindiDigits(currentIdx + 1)} من ${toHindiDigits(activeQuestions.length)} (${TIER_LABELS[currentQuestion.tier]}). ركّز جيداً، أنا أثق بقدراتك!`
      );
    }
  }, [currentIdx, classroom.id, isChampionMode, mode]);

  const switchMode = (nextMode: ClassroomMode) => {
    soundEngine.playClick(soundEnabled);
    if (nextMode === 'intensive') {
      setIntensivePool(generateIntensiveDrills(classroom.id, 6));
    }
    setMode(nextMode);
    setCurrentIdx(0);
    setCompleted(false);
    setSessionStars(0);
    setFirstTryCorrectIds([]);
    setMissedDuringSession([]);
    resetManipulativesForQuestion();
  };

  const handleCorrectAnswer = (q: MathQuestion) => {
    const bonus = currentStreak >= 2 ? 5 : 0;
    const totalEarned = q.points + bonus;
    soundEngine.playCorrect(soundEnabled);
    setFeedbackState('correct');
    setSessionStars((prev) => prev + totalEarned);

    if (wrongAttemptsOnCurrent === 0) {
      setFirstTryCorrectIds((prev) => (prev.includes(q.id) ? prev : [...prev, q.id]));
    }

    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
    setTeacherMessage(
      bonus > 0
        ? `ممتاز جداً! إجابة صحيحة وسلسلة إتقان رائعة (+${toHindiDigits(totalEarned)} نجمة)!`
        : `أحسنت يا بطل! إجابة دقيقة (+${toHindiDigits(totalEarned)} نجمة)!`
    );
    onSolveQuestion(q.id, totalEarned, true);
  };

  const handleWrongAnswer = (q: MathQuestion) => {
    soundEngine.playWrong(soundEnabled);
    setFeedbackState('wrong');
    setWrongAttemptsOnCurrent((c) => c + 1);
    setMissedDuringSession((prev) =>
      prev.some((m) => m.id === q.id) ? prev : [...prev, q]
    );
    setTeacherMessage(
      'محاولة قريبة! اقرأ تلميح المعلم أو استخدم الأداة التفاعلية للتحقق من خطوات الحل.'
    );
    onSolveQuestion(q.id, 0, false);
  };

  const handleSelectMultipleChoice = (optIndex: number) => {
    if (feedbackState === 'correct') return;
    soundEngine.playClick(soundEnabled);
    setSelectedOption(optIndex);
    if (optIndex === currentQuestion.correctOptionIndex) {
      handleCorrectAnswer(currentQuestion);
    } else {
      handleWrongAnswer(currentQuestion);
    }
  };

  const handleCheckNumeric = () => {
    if (feedbackState === 'correct' || numericAnswer.length === 0) return;
    soundEngine.playClick(soundEnabled);
    const entered = Number(numericAnswer);
    if (entered === currentQuestion.visual?.targetNumericAnswer) {
      handleCorrectAnswer(currentQuestion);
    } else {
      handleWrongAnswer(currentQuestion);
    }
  };

  const handleCheckInteractive = () => {
    if (feedbackState === 'correct') return;
    soundEngine.playClick(soundEnabled);

    if (currentQuestion.interactionType === 'abacus_build') {
      const value =
        abacusDigits[0] * 1000 +
        abacusDigits[1] * 100 +
        abacusDigits[2] * 10 +
        abacusDigits[3];
      if (value === currentQuestion.visual?.targetNumber) {
        handleCorrectAnswer(currentQuestion);
      } else {
        handleWrongAnswer(currentQuestion);
      }
      return;
    }

    if (currentQuestion.interactionType === 'array_build') {
      const tr = currentQuestion.visual?.targetRows;
      const tc = currentQuestion.visual?.targetCols;
      if (arraySelection.rows === tr && arraySelection.cols === tc) {
        handleCorrectAnswer(currentQuestion);
      } else {
        handleWrongAnswer(currentQuestion);
      }
      return;
    }

    if (currentQuestion.interactionType === 'fraction_shade') {
      if (selectedSlices.length === currentQuestion.visual?.targetNumerator) {
        handleCorrectAnswer(currentQuestion);
      } else {
        handleWrongAnswer(currentQuestion);
      }
      return;
    }

    if (currentQuestion.interactionType === 'geo_area_build') {
      if (selectedGeoCells.length === currentQuestion.visual?.targetArea) {
        handleCorrectAnswer(currentQuestion);
      } else {
        handleWrongAnswer(currentQuestion);
      }
    }
  };

  const handleNext = () => {
    soundEngine.playClick(soundEnabled);
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      soundEngine.playClassroomComplete(soundEnabled);
      setCompleted(true);
      const accuracy = firstTryCorrectIds.length / Math.max(activeQuestions.length, 1);
      const mastered =
        mode === 'all' && (accuracy >= 0.75 || missedDuringSession.length === 0);
      onCompleteClassroom(
        classroom.id,
        isChampionMode,
        mastered,
        mode === 'intensive'
      );
    }
  };

  if (!currentQuestion) {
    return null;
  }

  if (completed) {
    const accuracyPct = Math.round(
      (firstTryCorrectIds.length / Math.max(activeQuestions.length, 1)) * 100
    );
    const earnedFullMastery =
      mode === 'all' && (accuracyPct >= 75 || missedDuringSession.length === 0);

    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center animate-pop-in">
        <div className="w-24 h-24 mx-auto rounded-full bg-amber-50 border-2 border-amber-300 flex items-center justify-center mb-5">
          <Award className="w-12 h-12 text-amber-600" />
        </div>

        <p className="text-xs font-bold text-emerald-700">
          {isChampionMode
            ? 'بطل مدرسة الأمل'
            : `${classroom.roomNumber} · ${classroom.title}`}
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
          {isChampionMode
            ? 'تم اجتياز تحدي الأبطال بنجاح!'
            : mode === 'intensive'
              ? 'أنهيت جولة التدريب المكثف!'
              : mode === 'remediation'
                ? 'أحسنت! تم تثبيت جميع المهارات!'
                : earnedFullMastery
                  ? `مبارك! حصلت على ${classroom.badgeTitle}`
                  : 'أحسنت إنهاء التمارين — خطوة نحو الإتقان!'}
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {missedDuringSession.length > 0 && mode !== 'remediation'
            ? `أجبت عن ${toHindiDigits(firstTryCorrectIds.length)} من ${toHindiDigits(activeQuestions.length)} من المحاولة الأولى. راجع المسائل المتبقية لتصل إلى إتقان ١٠٠٪!`
            : classroom.badgeDescription}
        </p>

        <div className="my-6 grid grid-cols-3 gap-3 max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div>
            <p className="text-xs text-slate-500">النجوم المكتسبة</p>
            <p className="mt-1 font-math text-2xl font-bold text-amber-600">
              +{toHindiDigits(sessionStars)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">دقة المحاولة الأولى</p>
            <p className="mt-1 font-math text-2xl font-bold text-emerald-700">
              {toHindiDigits(accuracyPct)}٪
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">التمارين المنجزة</p>
            <p className="mt-1 font-math text-2xl font-bold text-slate-900">
              {toHindiDigits(activeQuestions.length)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {missedDuringSession.length > 0 && mode !== 'remediation' && (
            <button
              type="button"
              onClick={() => {
                setRemediationPool(missedDuringSession);
                switchMode('remediation');
              }}
              className="py-2.5 px-5 rounded-lg bg-amber-600 text-white text-sm font-bold hover:bg-amber-700 inline-flex items-center gap-2 cursor-pointer"
            >
              <Repeat className="w-4 h-4" />
              مراجعة الأخطاء وتثبيت الإتقان ({toHindiDigits(missedDuringSession.length)})
            </button>
          )}

          {!isChampionMode && (
            <button
              type="button"
              onClick={() => switchMode('intensive')}
              className="py-2.5 px-5 rounded-lg bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              توليد ٦ تمارين مكثفة جديدة
            </button>
          )}

          <button
            type="button"
            onClick={onExit}
            className="py-2.5 px-5 rounded-lg border border-slate-300 text-slate-700 text-sm font-bold hover:bg-slate-50 cursor-pointer"
          >
            العودة إلى مبنى المدرسة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 relative">
      {/* Celebratory confetti burst */}
      {showConfetti && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center gap-6 overflow-hidden">
          {['#047857', '#D97706', '#2563EB', '#DC2626', '#0D9488', '#F59E0B'].map(
            (color, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-sm animate-confetti"
                style={{
                  backgroundColor: color,
                  animationDelay: `${i * 60}ms`,
                }}
              />
            )
          )}
        </div>
      )}

      {/* Classroom Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            مبنى المدرسة
          </button>
          <div>
            <p className="text-xs text-slate-500">
              {isChampionMode
                ? 'قاعة التحدي الشامل'
                : `${classroom.floorLabel} · ${classroom.roomNumber}`}
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isChampionMode ? 'تحدي الأبطال — كل المجالات' : classroom.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-5 text-sm">
          <div className="flex items-center gap-1.5 text-amber-700 font-bold">
            <Star className="w-4 h-4 text-amber-500" />
            <span className="font-math">+{toHindiDigits(sessionStars)}</span>
          </div>
          {currentStreak > 0 && (
            <div className="flex items-center gap-1 text-rose-700 font-bold">
              <Flame className="w-4 h-4 text-rose-500" />
              <span className="font-math">{toHindiDigits(currentStreak)}</span>
            </div>
          )}
          <div className="text-xs font-bold text-slate-600">
            التمرين <span className="font-math">{toHindiDigits(currentIdx + 1)}</span> من{' '}
            <span className="font-math">{toHindiDigits(activeQuestions.length)}</span>
          </div>
        </div>
      </div>

      {/* Mastery Level Selector & Intensive Drill Bar */}
      {!isChampionMode && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `المسار الكامل (${toHindiDigits(questions.length)})` },
                { id: 'foundation', label: 'التمهيد (٤)' },
                { id: 'practice', label: 'التطبيق (٤)' },
                { id: 'mastery', label: 'الإتقان (٤)' },
              ] as Array<{ id: ClassroomMode; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => switchMode('intensive')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'intensive'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            تدريب مكثف متجدد (٦ تمارين)
          </button>
        </div>
      )}

      {/* Question Progress Map Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {activeQuestions.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isSolved = solvedQuestionIds.includes(q.id);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                soundEngine.playClick(soundEnabled);
                setCurrentIdx(idx);
              }}
              className={`h-8 min-w-[34px] px-2 rounded-md text-xs font-math font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                isCurrent
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : isSolved
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
              }`}
              title={q.lessonTitle}
            >
              {toHindiDigits(idx + 1)}
            </button>
          );
        })}
      </div>

      {/* Teacher Speech Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-amber-50 shrink-0 animate-float-slow">
          <img
            src={activeTeacherRoom.teacherImage}
            alt={activeTeacherRoom.teacherName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-bold text-slate-900">{activeTeacherRoom.teacherName}</span>
            <span aria-hidden="true">·</span>
            <span>{activeTeacherRoom.teacherTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-emerald-700">
              {TIER_LABELS[currentQuestion.tier]}
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
            «{teacherMessage}»
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(soundEnabled);
            setShowHint((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 cursor-pointer whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-4 h-4" />
          {showHint ? 'إخفاء التلميح' : 'تلميح المعلم'}
        </button>
      </div>

      {showHint && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-950 animate-pop-in">
          <strong>تلميح:</strong> {currentQuestion.hint}
        </div>
      )}

      {/* Two-Zone Classroom Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Visual Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-slate-400" />
                {currentQuestion.lessonTitle}
              </span>
              <span className="font-bold text-emerald-700">
                المكافأة: <span className="font-math">{toHindiDigits(currentQuestion.points)}</span> نجمة
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 leading-relaxed">
              {currentQuestion.prompt}
            </h3>
          </div>

          {currentQuestion.interactionType === 'abacus_build' && (
            <div>
              <AbacusManipulative
                digits={abacusDigits}
                onChange={(d) => {
                  soundEngine.playClick(soundEnabled);
                  setAbacusDigits(d);
                }}
                disabled={feedbackState === 'correct'}
              />
              <SandboxHelperBar
                label="استخدم أزرار + و − في كل منزلة لتكوين العدد المطلوب"
                onReset={() => setAbacusDigits([0, 0, 0, 0])}
              />
            </div>
          )}

          {currentQuestion.interactionType === 'array_build' && (
            <div>
              <ArrayGridManipulative
                rows={arraySelection.rows}
                cols={arraySelection.cols}
                onSelect={(r, c) => {
                  soundEngine.playClick(soundEnabled);
                  setArraySelection({ rows: r, cols: c });
                }}
                disabled={feedbackState === 'correct'}
              />
              <SandboxHelperBar
                label="اضغط على المربع الذي يحدد عدد الصفوف والأعمدة"
                onReset={() => setArraySelection({ rows: 1, cols: 1 })}
              />
            </div>
          )}

          {currentQuestion.interactionType === 'fraction_shade' &&
            currentQuestion.visual?.totalParts && (
              <div>
                <FractionWheelManipulative
                  totalParts={currentQuestion.visual.totalParts}
                  selectedIndices={selectedSlices}
                  onToggleSlice={(idx) => {
                    soundEngine.playClick(soundEnabled);
                    setSelectedSlices((prev) =>
                      prev.includes(idx)
                        ? prev.filter((x) => x !== idx)
                        : [...prev, idx]
                    );
                  }}
                  disabled={feedbackState === 'correct'}
                />
                <SandboxHelperBar
                  label="اضغط على الأجزاء لتلوين الكسر المطلوب"
                  onReset={() => setSelectedSlices([])}
                />
              </div>
            )}

          {currentQuestion.interactionType === 'geo_area_build' &&
            currentQuestion.visual?.gridSize && (
              <div>
                <GeoBoardManipulative
                  gridSize={currentQuestion.visual.gridSize}
                  selectedCells={selectedGeoCells}
                  onToggleCell={(key) => {
                    soundEngine.playClick(soundEnabled);
                    setSelectedGeoCells((prev) =>
                      prev.includes(key)
                        ? prev.filter((x) => x !== key)
                        : [...prev, key]
                    );
                  }}
                  disabled={feedbackState === 'correct'}
                />
                <SandboxHelperBar
                  label="ظلّل المربعات على اللوحة لتكوين المساحة المطلوبة"
                  onReset={() => setSelectedGeoCells([])}
                />
              </div>
            )}

          {currentQuestion.interactionType === 'clock_read' &&
            currentQuestion.visual?.clockHour !== undefined &&
            currentQuestion.visual?.clockMinute !== undefined && (
              <AnalogClockVisual
                hour={currentQuestion.visual.clockHour}
                minute={currentQuestion.visual.clockMinute}
              />
            )}

          <QuestionVisualStage visual={currentQuestion.visual} />

          {/* Optional Sandbox Helper for Questions without a built-in interactive manipulative */}
          {(currentQuestion.interactionType === 'multiple_choice' ||
            currentQuestion.interactionType === 'numeric_input' ||
            currentQuestion.interactionType === 'comparison_pick' ||
            currentQuestion.interactionType === 'clock_read') &&
            !currentQuestion.visual?.barChart &&
            !currentQuestion.visual?.pictograph &&
            !currentQuestion.visual?.marbleBag && (
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    أداة الفصل المساعدة للتجربة والحساب
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowScratchpadTool((v) => !v)}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    {showScratchpadTool ? 'إخفاء الأداة' : 'افتح الأداة المساعدة'}
                  </button>
                </div>

                {showScratchpadTool && (
                  <div className="mt-4">
                    {currentQuestion.domainId === 'place_value' && (
                      <AbacusManipulative
                        digits={abacusDigits}
                        onChange={setAbacusDigits}
                      />
                    )}
                    {currentQuestion.domainId === 'multiplication' && (
                      <ArrayGridManipulative
                        rows={arraySelection.rows}
                        cols={arraySelection.cols}
                        onSelect={(r, c) => setArraySelection({ rows: r, cols: c })}
                      />
                    )}
                    {currentQuestion.domainId === 'fractions' && (
                      <FractionWheelManipulative
                        totalParts={8}
                        selectedIndices={selectedSlices}
                        onToggleSlice={(idx) =>
                          setSelectedSlices((prev) =>
                            prev.includes(idx)
                              ? prev.filter((x) => x !== idx)
                              : [...prev, idx]
                          )
                        }
                      />
                    )}
                    {currentQuestion.domainId === 'geometry' && (
                      <GeoBoardManipulative
                        gridSize={5}
                        selectedCells={selectedGeoCells}
                        onToggleCell={(k) =>
                          setSelectedGeoCells((prev) =>
                            prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
                          )
                        }
                      />
                    )}
                    {currentQuestion.domainId === 'data_prob' && (
                      <ArrayGridManipulative
                        rows={arraySelection.rows}
                        cols={arraySelection.cols}
                        onSelect={(r, c) => setArraySelection({ rows: r, cols: c })}
                      />
                    )}
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Answer & Feedback Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900">منطقة الإجابة</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentQuestion.interactionType === 'numeric_input'
                ? 'احسب الناتج وأدخله عبر لوحة الأرقام:'
                : currentQuestion.interactionType === 'comparison_pick'
                  ? 'اختر علامة المقارنة المناسبة (> أو < أو =):'
                  : currentQuestion.options
                    ? 'اختر الإجابة الصحيحة من البطاقات الآتية:'
                    : 'اضبط الشكل أو الأداة التفاعلية ثم اضغط «تحقق من الحل».'}
            </p>
          </div>

          {currentQuestion.interactionType === 'numeric_input' ? (
            <NumericKeypadInput
              value={numericAnswer}
              unit={currentQuestion.visual?.numericUnit}
              onChange={(val) => {
                soundEngine.playClick(soundEnabled);
                setNumericAnswer(val);
              }}
              onSubmit={handleCheckNumeric}
              disabled={feedbackState === 'correct'}
            />
          ) : currentQuestion.interactionType === 'comparison_pick' &&
            currentQuestion.options ? (
            <div className="grid grid-cols-3 gap-3" dir="ltr">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectChoice =
                  feedbackState === 'correct' &&
                  idx === currentQuestion.correctOptionIndex;
                const isWrongChoice =
                  feedbackState === 'wrong' &&
                  isSelected &&
                  idx !== currentQuestion.correctOptionIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={feedbackState === 'correct'}
                    onClick={() => handleSelectMultipleChoice(idx)}
                    className={`py-5 rounded-xl border-2 font-math text-3xl font-extrabold transition-all duration-150 cursor-pointer ${
                      isCorrectChoice
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                        : isWrongChoice
                          ? 'bg-rose-50 border-rose-500 text-rose-800'
                          : 'bg-white border-slate-200 hover:border-slate-400 text-slate-900'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : currentQuestion.options ? (
            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectChoice =
                  feedbackState === 'correct' &&
                  idx === currentQuestion.correctOptionIndex;
                const isWrongChoice =
                  feedbackState === 'wrong' &&
                  isSelected &&
                  idx !== currentQuestion.correctOptionIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={feedbackState === 'correct'}
                    onClick={() => handleSelectMultipleChoice(idx)}
                    className={`w-full text-right p-4 rounded-xl border-2 transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                      isCorrectChoice
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : isWrongChoice
                          ? 'bg-rose-50 border-rose-500 text-rose-950'
                          : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-bold text-sm flex items-center justify-center shrink-0">
                        {['أ', 'ب', 'ج', 'د'][idx]}
                      </span>
                      <span className="text-base font-bold">{opt}</span>
                    </div>
                    {isCorrectChoice && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    )}
                    {isWrongChoice && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <button
              type="button"
              disabled={feedbackState === 'correct'}
              onClick={handleCheckInteractive}
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-700 text-white text-base font-extrabold hover:bg-emerald-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              تحقق من الحل
            </button>
          )}

          {/* Immediate Feedback & Step-by-Step Explanation */}
          {feedbackState === 'wrong' && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm animate-pop-in">
              <div className="flex items-center gap-2 font-bold">
                <XCircle className="w-4 h-4 text-rose-600" />
                ليست هذه الإجابة الصحيحة — حاول مجدداً!
              </div>
              <p className="mt-1 text-xs text-rose-800">
                يمكنك الاستعانة بزر «تلميح المعلم» في الأعلى أو الأداة المساعدة.
              </p>
            </div>
          )}

          {feedbackState === 'correct' && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3 animate-pop-in">
              <div className="flex items-center gap-2 font-extrabold text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                إجابة صحيحة! أحسنت!
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                <strong>تفسير الحل:</strong> {currentQuestion.explanation}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3 px-4 rounded-lg bg-emerald-700 text-white text-sm font-extrabold hover:bg-emerald-800 cursor-pointer"
              >
                {currentIdx + 1 < activeQuestions.length
                  ? 'الانتقال إلى التمرين التالي'
                  : 'عرض نتيجة الإتقان'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
