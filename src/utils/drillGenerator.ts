import { DomainId, MathQuestion } from '../types/game';
import { toHindiDigits as toArabicDigits } from './numerals';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateIntensiveDrills(domainId: DomainId, count = 6): MathQuestion[] {
  const drills: MathQuestion[] = [];
  const seed = Date.now();

  for (let i = 0; i < count; i++) {
    const uid = `drill-${domainId}-${seed}-${i}`;

    if (domainId === 'place_value') {
      const mode = i % 4;
      if (mode === 0) {
        const target = randInt(1200, 8999);
        drills.push({
          id: uid,
          domainId,
          tier: 'foundation',
          interactionType: 'abacus_build',
          lessonTitle: 'تدريب مكثف: تمثيل الأعداد',
          prompt: `مثّل العدد ${toArabicDigits(target)} بدقة على معداد القيمة المنزلية.`,
          hint: 'ابدأ من منزلة الآحاد في اليمين ثم العشرات والمئات فالألوف.',
          explanation: `يتكون العدد ${toArabicDigits(target)} من الألوف والمئات والعشرات والآحاد حسب ترتيب منازله.`,
          points: 15,
          visual: { targetNumber: target },
        });
      } else if (mode === 1) {
        const a = randInt(125, 489);
        const b = randInt(114, 495);
        const ans = a + b;
        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: الجمع مع إعادة التجميع',
          prompt: `أوجد ناتج الجمع: ${toArabicDigits(a)} + ${toArabicDigits(b)} = ؟`,
          hint: 'اجمع الآحاد أولاً، وإذا كان الناتج ١٠ فأكثر فأعد تجميع ١ إلى العشرات.',
          explanation: `${toArabicDigits(a)} + ${toArabicDigits(b)} = ${toArabicDigits(ans)}.`,
          points: 15,
          visual: { targetNumericAnswer: ans },
        });
      } else if (mode === 2) {
        const a = randInt(520, 960);
        const b = randInt(135, 415);
        const ans = a - b;
        drills.push({
          id: uid,
          domainId,
          tier: 'mastery',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: الطرح مع إعادة التجميع',
          prompt: `أوجد ناتج الطرح: ${toArabicDigits(a)} − ${toArabicDigits(b)} = ؟`,
          hint: 'اطرح الآحاد أولاً، واستلف من المنزلة المجاورة إذا كان الرقم العلوي أصغر.',
          explanation: `${toArabicDigits(a)} − ${toArabicDigits(b)} = ${toArabicDigits(ans)}.`,
          points: 20,
          visual: { targetNumericAnswer: ans },
        });
      } else {
        const left = randInt(2100, 7900);
        const delta = randInt(-350, 350) || 120;
        const right = left + delta;
        const correctIdx = left > right ? 0 : left < right ? 1 : 2;
        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'comparison_pick',
          lessonTitle: 'تدريب مكثف: مقارنة الأعداد',
          prompt: 'اختر علامة المقارنة الصحيحة بين العددين:',
          hint: 'قارن من اليسار بدءاً بمنزلة الألوف، ثم المئات، ثم العشرات.',
          explanation: `${toArabicDigits(left)} ${['>', '<', '='][correctIdx]} ${toArabicDigits(right)}.`,
          points: 15,
          options: ['>', '<', '='],
          correctOptionIndex: correctIdx,
          visual: {
            compareLeft: toArabicDigits(left),
            compareRight: toArabicDigits(right),
          },
        });
      }
    } else if (domainId === 'multiplication') {
      const mode = i % 3;
      if (mode === 0) {
        const r = randInt(2, 6);
        const c = randInt(2, 7);
        drills.push({
          id: uid,
          domainId,
          tier: 'foundation',
          interactionType: 'array_build',
          lessonTitle: 'تدريب مكثف: الشبكات والضرب',
          prompt: `كوّن شبكة تمثل جملة الضرب (${toArabicDigits(r)} صفوف × ${toArabicDigits(c)} أعمدة).`,
          hint: `اختر المربع عند الصف ${toArabicDigits(r)} والعمود ${toArabicDigits(c)}.`,
          explanation: `${toArabicDigits(r)} × ${toArabicDigits(c)} = ${toArabicDigits(r * c)}.`,
          points: 15,
          visual: { targetRows: r, targetCols: c },
        });
      } else if (mode === 1) {
        const x = randInt(3, 9);
        const y = randInt(3, 9);
        const ans = x * y;
        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: حقائق الضرب',
          prompt: `احسب ناتج الضرب: ${toArabicDigits(x)} × ${toArabicDigits(y)} = ؟`,
          hint: `يمكنك استخدام الجمع المتكرر للعدد ${toArabicDigits(y)} بمقدار ${toArabicDigits(x)} مرات.`,
          explanation: `${toArabicDigits(x)} × ${toArabicDigits(y)} = ${toArabicDigits(ans)}.`,
          points: 15,
          visual: { targetNumericAnswer: ans },
        });
      } else {
        const divisor = randInt(3, 9);
        const quotient = randInt(2, 9);
        const dividend = divisor * quotient;
        drills.push({
          id: uid,
          domainId,
          tier: 'mastery',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: القسمة المترابطة',
          prompt: `وزّع ${toArabicDigits(dividend)} قطعة حلوى بالتساوي على ${toArabicDigits(divisor)} أطفال. كم قطعة يأخذ كل طفل؟`,
          hint: `ما العدد الذي إذا ضربته في ${toArabicDigits(divisor)} كان الناتج ${toArabicDigits(dividend)}؟`,
          explanation: `${toArabicDigits(dividend)} ÷ ${toArabicDigits(divisor)} = ${toArabicDigits(quotient)} لأن ${toArabicDigits(divisor)} × ${toArabicDigits(quotient)} = ${toArabicDigits(dividend)}.`,
          points: 20,
          visual: { targetNumericAnswer: quotient, numericUnit: 'قطعة' },
        });
      }
    } else if (domainId === 'fractions') {
      const mode = i % 3;
      if (mode === 0) {
        const parts = [4, 5, 6, 8][randInt(0, 3)];
        const num = randInt(1, parts - 1);
        drills.push({
          id: uid,
          domainId,
          tier: 'foundation',
          interactionType: 'fraction_shade',
          lessonTitle: 'تدريب مكثف: تمثيل الكسور',
          prompt: `لوّن الأجزاء المناسبة لتمثيل الكسر (${toArabicDigits(num)}/${toArabicDigits(parts)}) على عجلة الكسور.`,
          hint: `لوّن ${toArabicDigits(num)} أجزاء من أصل ${toArabicDigits(parts)} أجزاء متساوية.`,
          explanation: `تلوين ${toArabicDigits(num)} من ${toArabicDigits(parts)} يمثل الكسر ${toArabicDigits(num)}/${toArabicDigits(parts)}.`,
          points: 15,
          visual: { totalParts: parts, targetNumerator: num },
        });
      } else if (mode === 1) {
        const step = randInt(3, 8);
        const start = randInt(4, 15);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const ans = start + step * 4;
        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: الأنماط العددية',
          prompt: `اكتشف قاعدة النمط وأدخل العدد التالي: ${seq.map(toArabicDigits).join('، ')}، ____`,
          hint: `اطرح أي عددين متتاليين لمعرفة مقدار الزيادة (${toArabicDigits(step)}).`,
          explanation: `النمط يزيد بمقدار ${toArabicDigits(step)} في كل خطوة، لذا ${toArabicDigits(seq[3])} + ${toArabicDigits(step)} = ${toArabicDigits(ans)}.`,
          points: 15,
          visual: {
            targetNumericAnswer: ans,
            patternSequence: [...seq.map(toArabicDigits), '؟'],
          },
        });
      } else {
        const d1 = randInt(2, 5);
        const d2 = d1 + randInt(2, 4);
        const swap = randInt(0, 1) === 1;
        const leftDen = swap ? d2 : d1;
        const rightDen = swap ? d1 : d2;
        const correctIdx = leftDen < rightDen ? 0 : 1;
        drills.push({
          id: uid,
          domainId,
          tier: 'mastery',
          interactionType: 'comparison_pick',
          lessonTitle: 'تدريب مكثف: مقارنة كسور الوحدة',
          prompt: 'قارن بين الكسرين باختيار العلامة الصحيحة:',
          hint: 'عند تساوي البسط، الكسر ذو المقام الأصغر يكون هو الأكبر!',
          explanation: `١/${toArabicDigits(leftDen)} ${correctIdx === 0 ? '>' : '<'} ١/${toArabicDigits(rightDen)} لأن تقسيم الكل إلى أجزاء أقل يجعل كل جزء أكبر.`,
          points: 20,
          options: ['>', '<', '='],
          correctOptionIndex: correctIdx,
          visual: {
            compareLeft: `١/${toArabicDigits(leftDen)}`,
            compareRight: `١/${toArabicDigits(rightDen)}`,
          },
        });
      }
    } else if (domainId === 'geometry') {
      const mode = i % 3;
      if (mode === 0) {
        const area = randInt(4, 15);
        drills.push({
          id: uid,
          domainId,
          tier: 'foundation',
          interactionType: 'geo_area_build',
          lessonTitle: 'تدريب مكثف: المساحة بالوحدات المربعة',
          prompt: `ظلّل ${toArabicDigits(area)} مربعات على اللوحة الهندسية لتكوين شكل مساحته ${toArabicDigits(area)} وحدات مربعة.`,
          hint: `اضغط على ${toArabicDigits(area)} مربعات لتغطية المساحة المطلوبة.`,
          explanation: `عدد المربعات المظللة هو ${toArabicDigits(area)} وحدة مربعة.`,
          points: 15,
          visual: { gridSize: 5, targetArea: area },
        });
      } else if (mode === 1) {
        const w = randInt(4, 11);
        const h = randInt(2, 7);
        const perim = 2 * (w + h);
        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'numeric_input',
          lessonTitle: 'تدريب مكثف: محيط المستطيل',
          prompt: `حديقة مستطيلة طولها ${toArabicDigits(w)} م وعرضها ${toArabicDigits(h)} م. احسب محيطها بالأمتار.`,
          hint: `المحيط = مجموع الأضلاع الأربعة (${toArabicDigits(w)} + ${toArabicDigits(h)} + ${toArabicDigits(w)} + ${toArabicDigits(h)}).`,
          explanation: `المحيط = ${toArabicDigits(w)} + ${toArabicDigits(h)} + ${toArabicDigits(w)} + ${toArabicDigits(h)} = ${toArabicDigits(perim)} متراً.`,
          points: 20,
          visual: {
            targetNumericAnswer: perim,
            numericUnit: 'متراً',
            geometryShape: 'rectangle',
            dimensions: {
              widthLabel: `${toArabicDigits(w)} م`,
              heightLabel: `${toArabicDigits(h)} م`,
            },
          },
        });
      } else {
        const hr = randInt(1, 11);
        const minOpts = [0, 15, 30, 45];
        const min = minOpts[randInt(0, 3)];
        const fmt = (h: number, m: number) =>
          `${toArabicDigits(h)}:${m === 0 ? '٠٠' : toArabicDigits(m)}`;
        const correctStr = fmt(hr, min);
        const distractors = [
          fmt(hr === 12 ? 1 : hr + 1, min),
          fmt(hr, (min + 15) % 60),
          fmt(hr === 1 ? 12 : hr - 1, (min + 30) % 60),
        ];
        const options = [correctStr, ...distractors];
        // deterministic-style shuffle based on i
        const shift = (i + hr) % 4;
        const rotated = options.map((_, idx) => options[(idx + shift) % 4]);
        const correctOptionIndex = rotated.indexOf(correctStr);

        drills.push({
          id: uid,
          domainId,
          tier: 'practice',
          interactionType: 'clock_read',
          lessonTitle: 'تدريب مكثف: قراءة الساعة',
          prompt: 'انظر إلى عقربي الساعة وأختر الوقت الصحيح:',
          hint: 'العقرب القصير يشير للساعة، والعقرب الطويل يشير للدقائق (كل رقم بـ ٥ دقائق).',
          explanation: `تشير الساعة إلى ${correctStr}.`,
          points: 15,
          options: rotated,
          correctOptionIndex,
          visual: { clockHour: hr, clockMinute: min },
        });
      }
    } else {
      // data_prob
      const v1 = randInt(4, 14);
      const v2 = randInt(4, 14);
      const v3 = randInt(4, 14);
      const v4 = randInt(4, 14);
      const items = [
        { label: 'الأحد', value: v1, color: '#0284C7' },
        { label: 'الاثنين', value: v2, color: '#4F46E5' },
        { label: 'الثلاثاء', value: v3, color: '#0D9488' },
        { label: 'الأربعاء', value: v4, color: '#D97706' },
      ];
      const askSum = i % 2 === 0;
      const ans = askSum ? v1 + v2 : v1 + v2 + v3 + v4;
      drills.push({
        id: uid,
        domainId,
        tier: askSum ? 'practice' : 'mastery',
        interactionType: 'numeric_input',
        lessonTitle: 'تدريب مكثف: تحليل الأعمدة البيانية',
        prompt: askSum
          ? 'من الرسم البياني: ما مجموع النقاط في يومي الأحد والاثنين معاً؟'
          : 'من الرسم البياني: ما مجموع النقاط في الأيام الأربعة كلها؟',
        hint: askSum
          ? `اجمع قيمة عمود الأحد (${toArabicDigits(v1)}) + قيمة عمود الاثنين (${toArabicDigits(v2)}).`
          : 'اجمع القيم الأربع الظاهرة فوق كل عمود.',
        explanation: askSum
          ? `${toArabicDigits(v1)} + ${toArabicDigits(v2)} = ${toArabicDigits(ans)}.`
          : `${toArabicDigits(v1)} + ${toArabicDigits(v2)} + ${toArabicDigits(v3)} + ${toArabicDigits(v4)} = ${toArabicDigits(ans)}.`,
        points: 20,
        visual: {
          targetNumericAnswer: ans,
          barChart: {
            title: 'نقاط القراءة الأسبوعية',
            unit: 'نقطة',
            items,
          },
        },
      });
    }
  }

  return drills;
}
