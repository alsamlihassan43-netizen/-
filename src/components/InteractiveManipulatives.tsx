import React, { useState } from 'react';
import { Delete, RotateCcw, Sparkles } from 'lucide-react';
import { QuestionVisualData } from '../types/game';
import { toHindiDigits } from '../utils/numerals';

interface AbacusProps {
  digits: [number, number, number, number]; // [thousands, hundreds, tens, ones]
  onChange: (next: [number, number, number, number]) => void;
  disabled?: boolean;
}

export const AbacusManipulative: React.FC<AbacusProps> = ({
  digits,
  onChange,
  disabled = false,
}) => {
  const columns = [
    { label: 'الألوف', index: 0, color: '#4338CA', bg: 'bg-indigo-50' },
    { label: 'المئات', index: 1, color: '#047857', bg: 'bg-emerald-50' },
    { label: 'العشرات', index: 2, color: '#D97706', bg: 'bg-amber-50' },
    { label: 'الآحاد', index: 3, color: '#DC2626', bg: 'bg-rose-50' },
  ];

  const currentNumber =
    digits[0] * 1000 + digits[1] * 100 + digits[2] * 10 + digits[3];

  const adjust = (idx: number, delta: number) => {
    if (disabled) return;
    const copy: [number, number, number, number] = [...digits] as [
      number,
      number,
      number,
      number,
    ];
    copy[idx] = Math.max(0, Math.min(9, copy[idx] + delta));
    onChange(copy);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <p className="text-sm font-bold text-slate-800">معداد القيمة المنزلية</p>
          <p className="text-xs text-slate-500">أضف أو أنقص الخرزات لتكوين العدد</p>
        </div>
        <div className="px-4 py-2 rounded-lg bg-slate-900 text-white font-math text-xl font-bold tracking-wider">
          {toHindiDigits(currentNumber)}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3" dir="ltr">
        {columns.map((col) => {
          const val = digits[col.index];
          return (
            <div
              key={col.label}
              className={`rounded-lg border border-slate-200 p-2.5 flex flex-col items-center ${col.bg}`}
            >
              <span className="text-xs font-bold text-slate-700 mb-2">
                {col.label}
              </span>

              <div className="relative w-full h-36 bg-white rounded border border-slate-200 flex flex-col-reverse items-center justify-start p-1.5 gap-1 overflow-hidden">
                <div className="absolute inset-y-2 w-1 bg-slate-300 rounded-full z-0" />
                {Array.from({ length: val }).map((_, i) => (
                  <div
                    key={i}
                    className="relative z-10 w-8 h-3 rounded-full shadow-xs transition-transform duration-150"
                    style={{ backgroundColor: col.color }}
                  />
                ))}
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={disabled || val <= 0}
                  onClick={() => adjust(col.index, -1)}
                  className="w-8 h-8 rounded-md bg-white border border-slate-300 text-slate-800 font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  aria-label={`إنقاص ${col.label}`}
                >
                  −
                </button>
                <span className="w-6 text-center font-math font-bold text-base text-slate-900">
                  {toHindiDigits(val)}
                </span>
                <button
                  type="button"
                  disabled={disabled || val >= 9}
                  onClick={() => adjust(col.index, 1)}
                  className="w-8 h-8 rounded-md bg-white border border-slate-300 text-slate-800 font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  aria-label={`زيادة ${col.label}`}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ArrayGridProps {
  rows: number;
  cols: number;
  onSelect: (rows: number, cols: number) => void;
  disabled?: boolean;
}

export const ArrayGridManipulative: React.FC<ArrayGridProps> = ({
  rows,
  cols,
  onSelect,
  disabled = false,
}) => {
  const maxGrid = 7;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-sm font-bold text-slate-800">شبكة الضرب التفاعلية</p>
          <p className="text-xs text-slate-500">
            اضغط على أي مربع لتحديد عدد الصفوف والأعمدة
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 font-math text-base font-bold">
          {toHindiDigits(rows)} × {toHindiDigits(cols)} = {toHindiDigits(rows * cols)}
        </div>
      </div>

      <div className="flex justify-center" dir="ltr">
        <div className="inline-grid grid-cols-7 gap-1.5 p-3 bg-slate-50 rounded-lg border border-slate-200">
          {Array.from({ length: maxGrid }).map((_, rIdx) =>
            Array.from({ length: maxGrid }).map((__, cIdx) => {
              const r = rIdx + 1;
              const c = cIdx + 1;
              const active = r <= rows && c <= cols;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(r, c)}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md border transition-all duration-150 cursor-pointer flex items-center justify-center text-xs font-math font-bold ${
                    active
                      ? 'bg-teal-600 border-teal-700 text-white shadow-xs scale-100'
                      : 'bg-white border-slate-200 text-slate-300 hover:border-teal-300 hover:bg-teal-50'
                  }`}
                  aria-label={`${r} صفوف في ${c} أعمدة`}
                >
                  {active ? '●' : ''}
                </button>
              );
            })
          )}
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-slate-600">
        المختار حالياً: <strong className="text-teal-800">{toHindiDigits(rows)} صفوف</strong> ×{' '}
        <strong className="text-teal-800">{toHindiDigits(cols)} أعمدة</strong> ={' '}
        <strong className="text-teal-800">{toHindiDigits(rows * cols)} مربعاً</strong>
      </p>
    </div>
  );
};

interface FractionWheelProps {
  totalParts: number;
  selectedIndices: number[];
  onToggleSlice: (index: number) => void;
  disabled?: boolean;
}

export const FractionWheelManipulative: React.FC<FractionWheelProps> = ({
  totalParts,
  selectedIndices,
  onToggleSlice,
  disabled = false,
}) => {
  const cx = 110;
  const cy = 110;
  const r = 92;

  const slices = Array.from({ length: totalParts }).map((_, idx) => {
    const startAngle = (idx * 2 * Math.PI) / totalParts - Math.PI / 2;
    const endAngle = ((idx + 1) * 2 * Math.PI) / totalParts - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = 2 * Math.PI / totalParts > Math.PI ? 1 : 0;

    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const isSelected = selectedIndices.includes(idx);

    return { idx, d, isSelected };
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between gap-3 mb-3">
        <div>
          <p className="text-sm font-bold text-slate-800">عجلة الكسور التفاعلية</p>
          <p className="text-xs text-slate-500">اضغط على الأجزاء لتلوينها أو إزالتها</p>
        </div>
        <div className="px-3.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-math text-lg font-bold">
          {toHindiDigits(selectedIndices.length)}/{toHindiDigits(totalParts)}
        </div>
      </div>

      <svg
        viewBox="0 0 220 220"
        className="w-52 h-52 sm:w-56 sm:h-56 select-none"
        role="group"
        aria-label="عجلة الكسور التفاعلية"
      >
        {slices.map((s) => (
          <path
            key={s.idx}
            d={s.d}
            onClick={() => !disabled && onToggleSlice(s.idx)}
            fill={s.isSelected ? '#D97706' : '#F8FAFC'}
            stroke="#1E293B"
            strokeWidth="2.5"
            className={`transition-colors duration-150 ${
              disabled ? 'cursor-default' : 'cursor-pointer hover:opacity-85'
            }`}
          />
        ))}
        <circle cx={cx} cy={cy} r="5" fill="#1E293B" />
      </svg>
    </div>
  );
};

interface GeoBoardProps {
  gridSize: number;
  selectedCells: string[];
  onToggleCell: (key: string) => void;
  disabled?: boolean;
}

export const GeoBoardManipulative: React.FC<GeoBoardProps> = ({
  gridSize,
  selectedCells,
  onToggleCell,
  disabled = false,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between gap-3 mb-3">
        <div>
          <p className="text-sm font-bold text-slate-800">اللوحة الهندسية للوحدات المربعة</p>
          <p className="text-xs text-slate-500">اضغط على المربعات لتغطية المساحة المطلوبة</p>
        </div>
        <div className="px-3.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-sm font-bold">
          المساحة: <span className="font-math">{toHindiDigits(selectedCells.length)}</span> وحدة
        </div>
      </div>

      <div
        className="grid gap-1.5 p-3 bg-slate-50 rounded-lg border border-slate-200"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: gridSize }).map((_, r) =>
          Array.from({ length: gridSize }).map((__, c) => {
            const key = `${r}-${c}`;
            const active = selectedCells.includes(key);
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onToggleCell(key)}
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-md border-2 transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-blue-600 border-blue-800 shadow-xs'
                    : 'bg-white border-slate-300 hover:border-blue-400'
                }`}
                aria-label={`مربع ${r + 1}-${c + 1}`}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export const AnalogClockVisual: React.FC<{ hour: number; minute: number }> = ({
  hour,
  minute,
}) => {
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center">
      <p className="text-sm font-bold text-slate-800 mb-3">ساعة الفصل</p>
      <svg viewBox="0 0 200 200" className="w-48 h-48" aria-label="ساعة تناظرية">
        <circle cx="100" cy="100" r="90" fill="#F8FAFC" stroke="#1D4ED8" strokeWidth="5" />
        <circle cx="100" cy="100" r="82" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => {
          const num = i === 0 ? 12 : i;
          const angle = (i * 30 * Math.PI) / 180;
          const x = 100 + 67 * Math.sin(angle);
          const y = 100 - 67 * Math.cos(angle);
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-slate-800 font-bold text-sm"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {toHindiDigits(num)}
            </text>
          );
        })}
        {/* Hour hand */}
        <line
          x1="100"
          y1="100"
          x2={100 + 44 * Math.sin((hourAngle * Math.PI) / 180)}
          y2={100 - 44 * Math.cos((hourAngle * Math.PI) / 180)}
          stroke="#1E293B"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Minute hand */}
        <line
          x1="100"
          y1="100"
          x2={100 + 66 * Math.sin((minuteAngle * Math.PI) / 180)}
          y2={100 - 66 * Math.cos((minuteAngle * Math.PI) / 180)}
          stroke="#DC2626"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="5" fill="#1D4ED8" />
      </svg>
    </div>
  );
};

export const QuestionVisualStage: React.FC<{ visual?: QuestionVisualData }> = ({
  visual,
}) => {
  const [drawnResult, setDrawnResult] = useState<string | null>(null);

  if (!visual) return null;

  if (visual.barChart) {
    const maxVal = Math.max(...visual.barChart.items.map((i) => i.value), 12);
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-900">{visual.barChart.title}</h4>
          <span className="text-xs text-slate-500">الوحدة: {visual.barChart.unit}</span>
        </div>
        <div className="flex items-end justify-around gap-4 h-48 pt-6 pb-2 px-3 bg-slate-50 rounded-lg border border-slate-200">
          {visual.barChart.items.map((item) => {
            const pct = Math.round((item.value / maxVal) * 100);
            return (
              <div key={item.label} className="flex flex-col items-center flex-1 h-full justify-end">
                <span className="font-math text-xs font-bold text-slate-800 mb-1">
                  {toHindiDigits(item.value)}
                </span>
                <div
                  className="w-10 sm:w-12 rounded-t-md transition-all duration-300"
                  style={{ height: `${Math.max(pct, 12)}%`, backgroundColor: item.color }}
                />
                <span className="mt-2 text-xs font-bold text-slate-700">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.marbleBag) {
    const allMarbles: Array<{ color: string; label: string }> = [];
    visual.marbleBag.marbles.forEach((m) => {
      for (let i = 0; i < m.count; i++) {
        allMarbles.push({ color: m.color, label: m.label });
      }
    });

    const handleTestDraw = () => {
      const pick = allMarbles[Math.floor(Math.random() * allMarbles.length)];
      setDrawnResult(pick.label);
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h4 className="text-sm font-bold text-slate-900">{visual.marbleBag.title}</h4>
          <button
            type="button"
            onClick={handleTestDraw}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            جرّب السحب العشوائي
          </button>
        </div>

        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-center gap-3 min-h-[110px]">
          {allMarbles.map((m, i) => (
            <div
              key={i}
              className="w-9 h-9 rounded-full shadow-xs border-2 border-white"
              style={{ backgroundColor: m.color }}
              title={m.label}
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            {visual.marbleBag.marbles.map((m) => (
              <span key={m.label} className="inline-flex items-center gap-1.5 font-medium">
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ backgroundColor: m.color }}
                />
                {m.label}: {toHindiDigits(m.count)}
              </span>
            ))}
          </div>
          {drawnResult && (
            <span className="font-bold text-indigo-700">
              نتيجة التجربة: كرة {drawnResult}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (visual.patternSequence) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <p className="text-xs font-bold text-slate-500 mb-3">متتالية النمط العددي</p>
        <div className="flex flex-wrap items-center justify-center gap-3" dir="rtl">
          {visual.patternSequence.map((num, idx) => (
            <React.Fragment key={idx}>
              <div
                className={`min-w-[54px] h-14 px-3 rounded-lg border flex items-center justify-center font-math text-lg font-bold ${
                  num === '؟'
                    ? 'bg-amber-50 border-amber-400 text-amber-800'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                {num}
              </div>
              {idx < visual.patternSequence!.length - 1 && (
                <span className="text-slate-400 font-bold">←</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  if (visual.pictograph) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h4 className="text-sm font-bold text-slate-900">{visual.pictograph.title}</h4>
          <span className="text-xs font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
            {visual.pictograph.keyText}
          </span>
        </div>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {visual.pictograph.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-4 py-3 bg-slate-50/60"
            >
              <span className="text-sm font-bold text-slate-800 w-28 shrink-0">
                {row.label}
              </span>
              <div className="flex-1 flex flex-wrap items-center gap-2 text-xl" aria-label={`${row.iconsCount} رموز`}>
                {Array.from({ length: row.iconsCount }).map((_, idx) => (
                  <span key={idx}>{row.symbolEmoji}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.geometryShape === 'square' && visual.dimensions) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center">
        <p className="text-xs font-bold text-slate-500 mb-4">رسم توضيحي للمربع</p>
        <div className="relative my-4">
          <div className="w-36 h-36 bg-blue-50 border-2 border-blue-700 rounded-sm flex items-center justify-center text-blue-900 font-bold text-sm">
            مربع
          </div>
          <span className="absolute -top-6 inset-x-0 text-center text-xs font-bold text-slate-800">
            طول الضلع = {visual.dimensions.sideLabel}
          </span>
        </div>
      </div>
    );
  }

  if (visual.geometryShape === 'rectangle' && visual.dimensions) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center">
        <p className="text-xs font-bold text-slate-500 mb-4">رسم توضيحي للشكل المستطيل</p>
        <div className="relative my-3">
          <div className="w-56 h-32 bg-emerald-50 border-2 border-emerald-700 rounded-sm flex items-center justify-center text-emerald-900 font-bold text-sm">
            مستطيل
          </div>
          <span className="absolute -top-6 inset-x-0 text-center text-xs font-bold text-slate-800">
            الطول = {visual.dimensions.widthLabel}
          </span>
          <span className="absolute top-1/2 -left-14 -translate-y-1/2 text-xs font-bold text-slate-800">
            العرض = {visual.dimensions.heightLabel}
          </span>
        </div>
      </div>
    );
  }

  if (visual.geometryShape === 'cube') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center">
        <p className="text-xs font-bold text-slate-500 mb-2">مجسم هندسي ثلاثي الأبعاد</p>
        <svg viewBox="0 0 140 140" className="w-32 h-32" aria-label="رسم مكعب">
          <polygon points="35,45 85,45 85,95 35,95" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
          <polygon points="35,45 55,25 105,25 85,45" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="2.5" />
          <polygon points="85,45 105,25 105,75 85,95" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  if (visual.compareLeft && visual.compareRight) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <p className="text-xs font-bold text-slate-500 mb-4 text-center">
          قارن بين القيمتين باختيار (&gt; أو &lt; أو =)
        </p>
        <div className="flex items-center justify-center gap-4 sm:gap-6" dir="ltr">
          <div className="min-w-[100px] px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-math text-xl sm:text-2xl font-bold text-slate-900">
            {visual.compareLeft}
          </div>
          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 flex items-center justify-center text-xl font-bold text-amber-800">
            ؟
          </div>
          <div className="min-w-[100px] px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-math text-xl sm:text-2xl font-bold text-slate-900">
            {visual.compareRight}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

interface NumericKeypadProps {
  value: string;
  unit?: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export const NumericKeypadInput: React.FC<NumericKeypadProps> = ({
  value,
  unit,
  onChange,
  onSubmit,
  disabled = false,
}) => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const toArabicDisplay = (str: string) =>
    str.replace(/\d/g, (d) => arabicDigits[Number(d)]);

  const handleDigit = (d: string) => {
    if (disabled) return;
    if (value.length >= 6) return;
    onChange(value + d);
  };

  const handleBackspace = () => {
    if (disabled) return;
    onChange(value.slice(0, -1));
  };

  const handleTextChange = (raw: string) => {
    if (disabled) return;
    const normalized = raw
      .replace(/[٠-٩]/g, (ch) => String(arabicDigits.indexOf(ch)))
      .replace(/[^0-9]/g, '')
      .slice(0, 6);
    onChange(normalized);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          disabled={disabled}
          value={value ? toArabicDisplay(value) : ''}
          onChange={(e) => handleTextChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.length > 0) {
              onSubmit();
            }
          }}
          placeholder="أدخل الإجابة هنا..."
          className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-300 text-center font-math text-2xl font-bold text-slate-900 focus:outline-none focus:border-emerald-700 bg-slate-50"
        />
        {unit && (
          <span className="text-sm font-bold text-slate-700 shrink-0">{unit}</span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2" dir="ltr">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
          <button
            key={d}
            type="button"
            disabled={disabled}
            onClick={() => handleDigit(d)}
            className="h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-math text-lg font-bold cursor-pointer disabled:opacity-40"
          >
            {arabicDigits[Number(d)]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={disabled || !value}
          onClick={handleBackspace}
          className="py-2.5 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
        >
          <Delete className="w-4 h-4" />
          مسح رقم
        </button>
        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={onSubmit}
          className="col-span-2 py-2.5 px-4 rounded-lg bg-emerald-700 text-white text-sm font-extrabold hover:bg-emerald-800 disabled:opacity-45 cursor-pointer"
        >
          تحقق من الحل
        </button>
      </div>
    </div>
  );
};

export const SandboxHelperBar: React.FC<{ onReset: () => void; label: string }> = ({
  onReset,
  label,
}) => (
  <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
    <span>{label}</span>
    <button
      type="button"
      onClick={onReset}
      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      إعادة ضبط الأداة
    </button>
  </div>
);
