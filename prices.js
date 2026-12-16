/* جدول الأسعار الوحيد في الموقع.
   أي رقم هنا بيتطبق على كل الصفحات اللي بتقرأ الملف ده.
   لو عايز تغيّر سعر: غيّر الرقم في السطر بتاعه وبس. */
window.MDX_PRICES = {
  cert: 500,   /* سعر الشهادة المعتمدة، إضافة اختيارية على أي مستوى */

  courses: {
    /* الترجمة الطبية */
    "medical-translation": {
      "1|online":   { was: 3500, now: 2000 },              /* المستوى الأول — أونلاين */
      "1|recorded": { was: 3000, now: 1000, soon: true },  /* المستوى الأول — مسجّل: قريباً، مش متاح للحجز */
      "2|online":   { soon: true },   /* المستوى الثاني — قريباً، مش متاح للحجز */
      "2|recorded": { soon: true }    /* المستوى الثاني — قريباً، مش متاح للحجز */
    },

    "interpreting": { "1|online": { was: 5000, now: 5000 } },
    "kids-english": { "1|online": { was: 1500, now: 1500 } },
    "kids-arabic": { "1|online": { soon: true } },
    "kids-math": { "1|online": { soon: true } },
    "quran": { "1|online": { soon: true } },
    "conversation": { "1|online": { was: 1000, now: 1000 } },
    "arabic-foreigners": { "1|online": { was: 7000, now: 7000 } },

    /* باقي الكورسات: لسه مفيش أسعار متحددة ليها.
       أول ما تتحط، بتتضاف هنا بنفس الشكل، ومفيش أي رقم بيتكتب جوه صفحة. */
  }
};

/* بيرجّع سعر كورس ومستوى ونوع حضور، أو null لو مفيش سعر متسجل */
window.MDX_PRICE = function (course, level, mode) {
  try {
    var c = window.MDX_PRICES.courses[course];
    if (!c) return null;
    var p = c[String(level) + "|" + String(mode)];
    if (!p) return null;
    return { was: Number(p.was || 0), now: Number(p.now || 0), cert: Number(window.MDX_PRICES.cert || 0), soon: !!p.soon };
  } catch (e) { return null; }
};
