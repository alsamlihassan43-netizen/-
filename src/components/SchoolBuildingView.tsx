import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Edit3,
  Flame,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CLASSROOMS, SCHOOL_BUILDING_IMAGE, STUDENT_AVATARS } from '../data/curriculum';
import { Classroom, DomainId, GameProgress, StudentAvatarId } from '../types/game';
import { toHindiDigits } from '../utils/numerals';
import { StudentAvatarSvg } from './StudentCharacter';

interface SchoolBuildingViewProps {
  progress: GameProgress;
  onSelectClassroom: (domainId: DomainId) => void;
  onStartChampionChallenge: () => void;
  onUpdateProfile: (name: string, avatarId: StudentAvatarId) => void;
  onToggleSound: () => void;
  onOpenRewards: () => void;
}

export const SchoolBuildingView: React.FC<SchoolBuildingViewProps> = ({
  progress,
  onSelectClassroom,
  onStartChampionChallenge,
  onUpdateProfile,
  onToggleSound,
  onOpenRewards,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(progress.studentName);
  const [draftAvatar, setDraftAvatar] = useState<StudentAvatarId>(progress.avatarId);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const floors: Array<{ floor: 3 | 2 | 1; label: string; wing: string }> = [
    { floor: 3, label: 'الدور الثالث', wing: 'معمل الإحصاء وقاعة التحدي' },
    { floor: 2, label: 'الدور الثاني', wing: 'جناح الكسور والهندسة' },
    { floor: 1, label: 'الدور الأول', wing: 'جناح الأعداد والعمليات' },
  ];

  const totalQuestions = CLASSROOMS.reduce((acc, c) => acc + c.questions.length, 0);
  const solvedCount = progress.solvedQuestionIds.length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'بطل الرياضيات';
    onUpdateProfile(cleaned, draftAvatar);
    setEditingProfile(false);
  };

  const renderClassroomDoor = (classroom: Classroom) => {
    const solvedInRoom = classroom.questions.filter((q) =>
      progress.solvedQuestionIds.includes(q.id)
    ).length;
    const totalInRoom = classroom.questions.length;
    const pct = Math.round((solvedInRoom / totalInRoom) * 100);
    const isMastered = progress.masteredDomainIds.includes(classroom.id);

    return (
      <article
        key={classroom.id}
        className="group bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-amber-50 shrink-0">
                {!imgErrors[classroom.id] ? (
                  <img
                    src={classroom.teacherImage}
                    alt={classroom.teacherName}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrors((prev) => ({ ...prev, [classroom.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-emerald-800 font-display font-bold text-lg">
                    {classroom.teacherName.slice(0, 2)}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-slate-700">{classroom.roomNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{classroom.teacherName}</span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900 leading-snug">
                  {classroom.title}
                </h3>
              </div>
            </div>

            {isMastered && (
              <span
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0"
                title={classroom.badgeTitle}
              >
                <CheckCircle2 className="w-4 h-4" />
                متقن
              </span>
            )}
          </div>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {classroom.subtitle}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {classroom.curriculumTopics.join(' · ')}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span>
              تمارين الإتقان:{' '}
              <strong className="font-math">
                {toHindiDigits(solvedInRoom)}/{toHindiDigits(totalInRoom)}
              </strong>
            </span>
            <span className="font-math font-bold text-slate-800">{toHindiDigits(pct)}٪</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                backgroundColor: classroom.accentHex,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            ٣ مستويات (تمهيدي · تطبيق · إتقان) + تدريب مكثف متجدد
          </p>

          <button
            type="button"
            onClick={() => onSelectClassroom(classroom.id)}
            className="mt-4 w-full py-2.5 px-4 rounded-lg text-sm font-bold text-white transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: classroom.accentHex }}
          >
            <span>{isMastered ? 'مراجعة الفصل' : 'ادخل الفصل'}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {/* Hero Section: School Exterior + Student Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
          <div className="relative h-56 sm:h-72 bg-amber-50">
            {!imgErrors['school'] ? (
              <img
                src={SCHOOL_BUILDING_IMAGE}
                alt="مبنى مدرسة الأمل الابتدائية"
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, school: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-100 to-emerald-100 flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-emerald-900">
                  مدرسة الأمل الابتدائية
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-4 right-5 left-5 text-white">
              <p className="text-xs font-medium text-amber-200">
                الصف الثالث الابتدائي · المنهج السعودي
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold leading-tight">
                مغامرة مدرسة الأمل للرياضيات
              </h1>
            </div>
          </div>

          <div className="p-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              تجوّل بين أدوار المدرسة الخمسة، واستعن بالأدوات التفاعلية والمعلمين الكرتونيين لحل
              المسائل وجمع النجوم الذهبية وأوسمة التميز.
            </p>
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-700" />
                  الصوت مفعّل
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  الصوت مكتوم
                </>
              )}
            </button>
          </div>
        </div>

        {/* Student Profile & Progress Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          {!editingProfile ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <StudentAvatarSvg
                    avatarId={progress.avatarId}
                    className="w-16 h-16 shrink-0"
                  />
                  <div>
                    <p className="text-xs text-slate-500">بطاقة الطالب</p>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {progress.studentName}
                    </h2>
                    <p className="text-xs text-emerald-700 font-medium mt-0.5">
                      الصف الثالث الابتدائي ·{' '}
                      {STUDENT_AVATARS.find((a) => a.id === progress.avatarId)?.role}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(progress.studentName);
                    setDraftAvatar(progress.avatarId);
                    setEditingProfile(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              </div>

              <div className="my-5 grid grid-cols-3 gap-3 border-y border-slate-100 py-4">
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    النجوم
                  </div>
                  <p className="mt-1 font-math text-2xl font-bold text-slate-900">
                    {toHindiDigits(progress.stars)}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Award className="w-3.5 h-3.5 text-emerald-700" />
                    الأوسمة
                  </div>
                  <p className="mt-1 font-math text-2xl font-bold text-slate-900">
                    {toHindiDigits(progress.masteredDomainIds.length)}/٥
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Flame className="w-3.5 h-3.5 text-rose-600" />
                    أعلى سلسلة
                  </div>
                  <p className="mt-1 font-math text-2xl font-bold text-slate-900">
                    {toHindiDigits(progress.bestStreak)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>التقدم العام في المدرسة</span>
                  <span className="font-math font-bold text-slate-900">
                    {toHindiDigits(solvedCount)} / {toHindiDigits(totalQuestions)} مسألة
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round((solvedCount / totalQuestions) * 100)}%`,
                    }}
                  />
                </div>
                <div className="pt-1 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenRewards}
                    className="flex-1 py-2.5 px-4 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4 text-amber-600" />
                    خزانة الجوائز والشهادة
                  </button>
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">تخصيص بطاقة الطالب</h3>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اسم الطالب أو الطالبة
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="اكتب اسمك هنا..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">اختر الشخصية الكرتونية</p>
                <div className="grid grid-cols-4 gap-2">
                  {STUDENT_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setDraftAvatar(av.id)}
                      className={`p-2 rounded-lg border flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draftAvatar === av.id
                          ? 'border-emerald-700 bg-emerald-50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <StudentAvatarSvg avatarId={av.id} className="w-11 h-11" />
                      <span className="text-xs font-bold text-slate-800">{av.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 cursor-pointer"
              >
                حفظ البطاقة
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Multi-Story Interactive School Building Layout */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              خريطة أدوار المدرسة والفصول الدراسية
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              اختر أي فصل دراسي للدخول والتفاعل مع المعلم وحل مسائل المجال الرياضي.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            ٥ فصول دراسية · ٣ أدوار · تحدي الأبطال
          </p>
        </div>

        {/* Architectural School Building Frame */}
        <div className="bg-slate-200/70 border border-slate-300 rounded-2xl p-4 sm:p-6 space-y-5">
          {/* Architectural Pediment Roof */}
          <div className="bg-emerald-800 text-white rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-display font-bold text-base">
              مبنى مدرسة الأمل الابتدائية — مجالات الرياضيات للصف الثالث
            </span>
            <span className="text-xs text-emerald-100">
              اصعد من الدور الأول حتى معمل الإحصاء بالدور الثالث
            </span>
          </div>

          {floors.map(({ floor, label, wing }) => {
            const floorRooms = CLASSROOMS.filter((c) => c.floor === floor);
            return (
              <div
                key={floor}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-display font-extrabold text-slate-900">
                      {label}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-slate-600">{wing}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {floor === 3
                      ? 'فصل ٣٠١ + قاعة التحدي'
                      : `${toHindiDigits(floorRooms.length)} فصول دراسية`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {floorRooms.map(renderClassroomDoor)}

                  {floor === 3 && (
                    <article className="bg-slate-900 text-white rounded-xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-amber-300 font-bold">
                            قاعة الاحتفالات · الدور الثالث
                          </span>
                          <Trophy className="w-6 h-6 text-amber-400" />
                        </div>
                        <h3 className="mt-2 text-xl font-extrabold">
                          تحدي الأبطال الشامل
                        </h3>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                          اختبار تفاعلي سريع يجمع ٥ مسائل متنوعة من جميع فصول المدرسة الخمسة
                          بمكافآت مضاعفة!
                        </p>
                        <p className="mt-3 text-xs text-slate-400">
                          مرات الفوز بالتحدي:{' '}
                          <strong className="font-math text-white">
                            {toHindiDigits(progress.championWins)}
                          </strong>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={onStartChampionChallenge}
                        className="mt-5 w-full py-2.5 px-4 rounded-lg bg-amber-500 text-slate-950 text-sm font-extrabold hover:bg-amber-400 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        ابدأ تحدي الأبطال
                      </button>
                    </article>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
