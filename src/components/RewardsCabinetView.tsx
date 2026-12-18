import React from 'react';
import { Award, CheckCircle2, Lock, Printer, Star, Trophy } from 'lucide-react';
import { CLASSROOMS, REWARDS } from '../data/curriculum';
import { GameProgress } from '../types/game';
import { toHindiDigits } from '../utils/numerals';
import { RewardIconSvg, StudentAvatarSvg } from './StudentCharacter';

interface RewardsCabinetViewProps {
  progress: GameProgress;
  onEnterClassroom: (domainId: GameProgress['masteredDomainIds'][number]) => void;
}

export const RewardsCabinetView: React.FC<RewardsCabinetViewProps> = ({
  progress,
  onEnterClassroom,
}) => {
  const unlockedRewardsCount = REWARDS.filter((r) => {
    const enoughStars = progress.stars >= r.requiredStars;
    const hasBadge = r.requiredDomainBadge
      ? progress.masteredDomainIds.includes(r.requiredDomainBadge)
      : true;
    return enoughStars && hasBadge;
  }).length;

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">مكافآت الطالب · الصف الثالث الابتدائي</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
            خزانة الجوائز وأوسمة الفصول
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            اجمع النجوم وأتقن الفصول الدراسية لفتح الجوائز التذكارية وتوثيق شهادة التفوق.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <div>
            <p className="text-xs text-slate-500">مجموع النجوم</p>
            <p className="font-math text-2xl font-bold text-amber-600">
              {toHindiDigits(progress.stars)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">الجوائز المفتوحة</p>
            <p className="font-math text-2xl font-bold text-emerald-700">
              {toHindiDigits(unlockedRewardsCount)}/{toHindiDigits(REWARDS.length)}
            </p>
          </div>
        </div>
      </section>

      {/* Classroom Mastery Badges */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">أوسمة الفصول الخمسة</h2>
          <span className="text-xs text-slate-500">
            متقن: {toHindiDigits(progress.masteredDomainIds.length)} من ٥
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CLASSROOMS.map((room) => {
            const earned = progress.masteredDomainIds.includes(room.id);
            return (
              <div
                key={room.id}
                className={`rounded-xl border p-4 flex flex-col justify-between transition-colors ${
                  earned
                    ? 'bg-white border-emerald-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs text-slate-500">{room.roomNumber}</span>
                    {earned ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        مكتسب
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        مغلق
                      </span>
                    )}
                  </div>

                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                      earned ? 'bg-amber-50 text-amber-600' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    <Award className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {room.badgeTitle}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {room.title}
                  </p>
                </div>

                {!earned && (
                  <button
                    type="button"
                    onClick={() => onEnterClassroom(room.id)}
                    className="mt-4 w-full py-2 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
                  >
                    أكمل الفصل للفتح
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Collectible School Trophies Shelf */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">رف الهدايا والمقتنيات</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REWARDS.map((item) => {
            const hasStars = progress.stars >= item.requiredStars;
            const hasDomain = item.requiredDomainBadge
              ? progress.masteredDomainIds.includes(item.requiredDomainBadge)
              : true;
            const unlocked = hasStars && hasDomain;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between ${
                  unlocked
                    ? 'bg-white border-amber-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-slate-500">{item.tierLabel}</span>
                    {unlocked ? (
                      <span className="font-bold text-emerald-700">مفتوح</span>
                    ) : (
                      <span className="text-slate-500">
                        <span className="font-math">{toHindiDigits(item.requiredStars)}</span> نجمة
                      </span>
                    )}
                  </div>
                  <div className="my-2 flex justify-center">
                    <RewardIconSvg
                      iconKey={item.iconKey}
                      unlocked={unlocked}
                      className="w-16 h-16"
                    />
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-slate-900 text-center">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 text-center leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {!unlocked && (
                  <p className="mt-4 pt-3 border-t border-slate-200 text-center text-xs text-slate-500">
                    {hasStars
                      ? 'يتطلب إتقان الفصل المرتبط'
                      : `يتبقى لك ${toHindiDigits(item.requiredStars - progress.stars)} نجمة`}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Personalized Student Certificate */}
      <section className="bg-white border-2 border-amber-300 rounded-2xl p-6 sm:p-8 print:border-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <StudentAvatarSvg avatarId={progress.avatarId} className="w-16 h-16" />
            <div>
              <p className="text-xs font-bold text-emerald-700">
                مدرسة الأمل الابتدائية · شهادة تقدير وتفوق
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                الطالب المتميز: {progress.studentName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            طباعة الشهادة
          </button>
        </div>

        <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-3">
            <Star className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">الرصيد المكتسب</p>
              <p className="font-bold text-slate-900">
                <span className="font-math">{toHindiDigits(progress.stars)}</span> نجمة ذهبية
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">الفصول المتقنة</p>
              <p className="font-bold text-slate-900">
                <span className="font-math">{toHindiDigits(progress.masteredDomainIds.length)}</span> من ٥ مجالات
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-indigo-700 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">انتصارات تحدي الأبطال</p>
              <p className="font-bold text-slate-900">
                <span className="font-math">{toHindiDigits(progress.championWins)}</span> مرات
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
