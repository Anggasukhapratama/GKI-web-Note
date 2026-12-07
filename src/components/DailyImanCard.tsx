"use client";

import React, { useState } from "react";
import { HeartHandshake, MoonStar, RefreshCw } from "lucide-react";

interface ImanReminder {
  title: string;
  arabic: string;
  translation: string;
  reflection: string;
}

const IMAN_REMINDERS: ImanReminder[] = [
  {
    title: "Doa Keteguhan Iman",
    arabic: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ",
    translation:
      "Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.",
    reflection:
      "Jaga niat dan aqidah di hati; bekerja amanah & profesional di mana pun adalah bagian dari akhlak mulia seorang Muslim.",
  },
  {
    title: "Doa Dimudahkan Urusan Kerja",
    arabic: "رَبِّ يَسِّرْ وَلَا تُعَسِّرْ وَتَمِّمْ بِالْخَيْرِ",
    translation:
      "Ya Allah, mudahkanlah urusanku, jangan Engkau persulit, dan sempurnakanlah dengan kebaikan.",
    reflection:
      "Mulai setiap tugas dengan Bismillah. Kerjakan satu per satu dengan tenang tanpa tergesa-gesa.",
  },
  {
    title: "Doa Rezeki Halal & Amal Diterima",
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    translation:
      "Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik (halal), dan amal yang diterima.",
    reflection:
      "Menafkahi diri & keluarga dari pekerjaan yang jujur dan teliti bernilai ibadah di sisi Allah.",
  },
  {
    title: "Pengingat Ketenangan Hati",
    arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    translation:
      "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram. (QS. Ar-Ra'd: 28)",
    reflection:
      "Jika pekerjaan terasa padat atau gugup, berhenti sejenak, beristighfar, dan jangan lewatkan waktu sholat.",
  },
];

export function DailyImanCard() {
  const [index, setIndex] = useState(0);
  const current = IMAN_REMINDERS[index];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % IMAN_REMINDERS.length);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-xs">
      <div className="islamic-banner-pattern flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 px-4 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <MoonStar className="h-4 w-4 text-amber-300" />
          <span className="text-xs font-bold tracking-wide text-amber-100">
            Pengingat Iman • {current.title}
          </span>
        </div>
        <button
          type="button"
          onClick={handleNext}
          title="Ganti doa / pengingat"
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-medium text-emerald-100 transition hover:bg-white/20 hover:text-white"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Ganti</span>
        </button>
      </div>

      <div className="space-y-2.5 p-4">
        <p
          dir="rtl"
          className="font-arabic rounded-xl border border-amber-200/70 bg-amber-50/45 px-3.5 py-2.5 text-right text-lg leading-loose text-emerald-950"
        >
          {current.arabic}
        </p>
        <p className="text-xs font-medium leading-relaxed text-slate-700">
          &ldquo;{current.translation}&rdquo;
        </p>
        <div className="flex items-start gap-2 rounded-lg bg-emerald-50/70 px-3 py-2 text-[11px] leading-relaxed text-emerald-900">
          <HeartHandshake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          <span>{current.reflection}</span>
        </div>
      </div>
    </section>
  );
}
