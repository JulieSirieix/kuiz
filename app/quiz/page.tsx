"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import questionsData from "@/data/questions.json";

interface Question {
  id: number;
  sujet: string;
  text: string;
  options: string[];
  correct_index: number;
}

interface Answer {
  question: Question;
  chosen: number;
  correct: boolean;
}

const SUBJECT_LABELS: Record<string, string> = {
  sport: "🏅 Sport",
  vie_de_famille: "👨‍👩‍👧 Vie de famille",
  travail_et_etudes: "💼 Travail & Études",
  perso_et_caractere: "🧠 Perso & Caractère",
  red_flags: "🚩 Red Flags",
  musique: "🎵 Musique",
  anecdotes_et_lore_bonus: "✨ Anecdotes",
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function QuizContent() {
  const router = useRouter();
  const params = useSearchParams();
  const mode = params.get("mode") as "thematic" | "general";
  const sujet = params.get("sujet") ?? "";
  const limitParam = parseInt(params.get("limit") ?? "10");

  const pool = useMemo<Question[]>(() => {
    let filtered = questionsData.questions as Question[];
    if (mode === "thematic" && sujet) {
      filtered = filtered.filter((q) => q.sujet === sujet);
    }
    const shuffled = shuffle(filtered);
    if (mode === "thematic") return shuffled.slice(0, 10);
    if (limitParam === 0) return shuffled;
    return shuffled.slice(0, limitParam);
  }, [mode, sujet, limitParam]);

  const [current, setCurrent] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  function handleChoice(optIdx: number) {
    if (chosen !== null) return;
    setChosen(optIdx);
    const q = pool[current];
    const isCorrect = optIdx === q.correct_index;
    const ans: Answer = { question: q, chosen: optIdx, correct: isCorrect };

    timerRef.current = setTimeout(() => {
      const newAnswers = [...answers, ans];
      setAnswers(newAnswers);
      setChosen(null);
      if (current + 1 >= pool.length) {
        setDone(true);
      } else {
        setCurrent((c) => c + 1);
      }
    }, 900);
  }

  if (done) {
    const score = answers.filter((a) => a.correct).length;
    const pct = Math.round((score / pool.length) * 100);
    const grade =
      pct === 100 ? "💯 Parfait !" : pct >= 80 ? "🔥 Excellent" : pct >= 60 ? "👍 Pas mal" : pct >= 40 ? "😬 Peut mieux faire" : "💀 Ouch...";

    return (
      <div className="flex-1 px-4 py-10 max-w-2xl mx-auto w-full">
        {/* Score banner */}
        <div className="bg-[#1A1A2E] text-white p-6 mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <div>
            <p className="font-syne font-extrabold text-5xl">{score}<span className="text-2xl text-white/40">/{pool.length}</span></p>
            <p className="font-dm text-white/60 text-sm mt-1">{pct}% de bonnes réponses</p>
          </div>
          <div className="sm:ml-auto">
            <span className="font-syne font-bold text-2xl">{grade}</span>
          </div>
        </div>

        {/* Recap */}
        <p className="font-syne font-bold text-xs uppercase tracking-widest text-[#1A1A2E]/40 mb-4">
          Récapitulatif
        </p>
        <div className="flex flex-col gap-3 mb-10">
          {answers.map((a, i) => (
            <div key={i} className={`border-2 ${a.correct ? "border-[#06D6A0]" : "border-[#EF233C]"} bg-white`}>
              <button
                className="w-full px-4 py-3 text-left flex items-center gap-3"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span className={`flex-shrink-0 w-6 h-6 flex items-center justify-center text-xs font-syne font-bold ${a.correct ? "bg-[#06D6A0]" : "bg-[#EF233C]"} text-white`}>
                  {a.correct ? "✓" : "✗"}
                </span>
                <span className="font-dm text-sm text-[#1A1A2E] font-medium flex-1 text-left pr-2">{a.question.text}</span>
                <span className="text-[#1A1A2E]/30 text-xs flex-shrink-0">{openIdx === i ? "▲" : "▼"}</span>
              </button>
              {openIdx === i && (
                <div className="border-t-2 border-inherit px-4 py-3 bg-[#F5F0E8] flex flex-col gap-2">
                  <div className="flex gap-2 items-start">
                    <span className="font-syne font-bold text-xs uppercase text-[#1A1A2E]/40 w-20 flex-shrink-0 pt-0.5">Ta réponse</span>
                    <span className={`font-dm text-sm font-medium ${a.correct ? "text-[#06D6A0]" : "text-[#EF233C]"}`}>
                      {a.question.options[a.chosen]}
                    </span>
                  </div>
                  {!a.correct && (
                    <div className="flex gap-2 items-start">
                      <span className="font-syne font-bold text-xs uppercase text-[#1A1A2E]/40 w-20 flex-shrink-0 pt-0.5">Bonne rép.</span>
                      <span className="font-dm text-sm font-medium text-[#06D6A0]">
                        {a.question.options[a.question.correct_index]}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push("/")}
            className="flex-1 py-4 bg-[#1A1A2E] text-white font-syne font-bold uppercase tracking-widest text-sm hover:bg-[#2d2d4e] transition-colors"
          >
            ← Accueil
          </button>
          <button
            onClick={() => { setAnswers([]); setCurrent(0); setDone(false); setOpenIdx(null); }}
            className="flex-1 py-4 bg-[#FF5C35] text-white font-syne font-bold uppercase tracking-widest text-sm hover:bg-[#e04a26] transition-colors"
          >
            Rejouer →
          </button>
        </div>
      </div>
    );
  }

  const q = pool[current];
  if (!q) return null;
  const progress = ((current) / pool.length) * 100;

  return (
    <div className="flex-1 flex flex-col px-4 py-8 max-w-2xl mx-auto w-full gap-6">
      {/* Progress */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="font-syne font-bold text-xs uppercase tracking-widest text-[#1A1A2E]/40">
            {SUBJECT_LABELS[q.sujet] || q.sujet}
          </span>
          <span className="font-syne font-bold text-xs text-[#1A1A2E]/40">
            {current + 1} / {pool.length}
          </span>
        </div>
        <div className="h-2 bg-[#1A1A2E]/10 w-full">
          <div
            className="h-2 bg-[#FF5C35] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-[#1A1A2E] text-white p-6 sm:p-8 min-h-[120px] flex items-center">
        <p className="font-syne font-bold text-xl sm:text-2xl leading-snug">{q.text}</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {q.options.map((opt, i) => {
          let style = "border-2 border-[#1A1A2E]/20 bg-white text-[#1A1A2E] hover:border-[#1A1A2E] cursor-pointer";
          if (chosen !== null) {
            if (i === q.correct_index) {
              style = "border-2 border-[#06D6A0] bg-[#06D6A0] text-[#1A1A2E] cursor-default";
            } else if (i === chosen && chosen !== q.correct_index) {
              style = "border-2 border-[#EF233C] bg-[#EF233C] text-white cursor-default";
            } else {
              style = "border-2 border-[#1A1A2E]/10 bg-white/60 text-[#1A1A2E]/40 cursor-default";
            }
          }

          return (
            <button
              key={i}
              onClick={() => handleChoice(i)}
              disabled={chosen !== null}
              className={`w-full px-5 py-4 text-left font-dm font-medium text-base transition-all ${style}`}
            >
              <span className="font-syne font-bold text-xs mr-3 opacity-40">
                {String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <span className="font-syne font-bold text-[#1A1A2E]/30 animate-pulse">Chargement...</span>
      </div>
    }>
      <QuizContent />
    </Suspense>
  );
}