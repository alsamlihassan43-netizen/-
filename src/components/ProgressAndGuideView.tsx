import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { CLASSROOMS } from '../data/curriculum';
import { DomainId, GameProgress } from '../types/game';
import { toHindiDigits } from '../utils/numerals';

interface ProgressViewProps {
  progress: GameProgress;
  onEnterClassroom: (id: DomainId) => void;
  onResetProgress: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onEnterClassroom,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">تقرير أداء الطالب · {progress.studentName}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            سجل التقدم حسب مجالات المنهج
          </h1>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            إعادة تعيين التقدم
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-rose-700">هل أنت متأكد؟</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
            >
              نعم، ابدأ من جديد
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-slate-200">
          {CLASSROOMS.map((room) => {
            const solved = room.questions.filter((q) =>
              progress.solvedQuestionIds.includes(q.id)
            ).length;
            const total = room.questions.length;
            const pct = Math.round((solved / total) * 100);
            const mastered = progress.masteredDomainIds.includes(room.id);

            return (
              <div
                key={room.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{room.floorLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{room.roomNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{room.teacherName}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {room.title}
                  </h3>
                  <p className="text-xs text-slate-600">{room.subtitle}</p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="w-40">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">
                        <strong className="font-math">
                          {toHindiDigits(solved)}/{toHindiDigits(total)}
                        </strong>{' '}
                        مسائل
                      </span>
                      <span className="font-math font-bold text-slate-900">
                        {toHindiDigits(pct)}٪
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: room.accentHex }}
                      />
                    </div>
                  </div>

                  {mastered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 w-24 justify-end">
                      <CheckCircle2 className="w-4 h-4" />
                      تم الإتقان
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEnterClassroom(room.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      تابع الفصل
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const StudentGuideView: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  const tips = [
    {
      title: 'معداد القيمة المنزلية (فصل ١٠١)',
      body: 'استخدم أزرار (+) و (−) تحت كل عمود لإضافة الخرزات في منازل الآحاد والعشرات والمئات والألوف وتكوين العدد المطلوب.',
    },
    {
      title: 'شبكة الضرب التفاعلية (فصل ١٠٢)',
      body: 'اضغط على أي مربع داخل الشبكة لتحديد عدد الصفوف والأعمدة في آنٍ واحد ومشاهدة حاصل الضرب مباشرة.',
    },
    {
      title: 'عجلة الكسور التفاعلية (فصل ٢٠١)',
      body: 'انقر على أجزاء الدائرة لتلوين البسط المطلوب، ولاحظ تغيّر الكسر المكتوب أعلى اللوحة مع كل نقرة.',
    },
    {
      title: 'اللوحة الهندسية والساعة (فصل ٢٠٢)',
      body: 'ظلّل المربعات لقياس المساحة بالوحدات المربعة، وتابع العقرب القصير والطويل لقراءة الساعة بدقة.',
    },
    {
      title: 'مختبر البيانات والاحتمالات (فصل ٣٠١)',
      body: 'اقرأ أطوال الأعمدة البيانية للمقارنة والجمع والطرح، وجرّب السحب العشوائي في كيس الكرات لتفهم درجات الاحتمال.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              دليل الطالب داخل مدرسة الأمل
            </h1>
            <p className="text-sm text-slate-600">
              تعرّف على أدوات الرياضيات التفاعلية وطريقة كسب النجوم والأوسمة.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoHome}
          className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer"
        >
          العودة إلى مبنى المدرسة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map((tip) => (
          <div
            key={tip.title}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
          >
            <h3 className="text-base font-extrabold text-slate-900">{tip.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{tip.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
