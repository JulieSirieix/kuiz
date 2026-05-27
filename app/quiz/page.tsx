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
  projet_pro: "💼 Projet Pro",
  enfance_et_nostalgie: "🧸 Enfance & Nostalgie",
  nourriture: "🍔 Nourriture",
  routines_et_style_de_vie: "☕ Routines & Lifestyle",
  hot_takes: "🔥 Hot Takes",
  red_flags: "🚩 Red Flags",
  musique: "🎵 Musique",
  anecdotes_et_lore_bonus: "✨ Anecdotes & Bonus",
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
    }, 1000); // Un peu plus long pour profiter de l'animation de couleur
  }

  if (done) {
    const score = answers.filter((a) => a.correct).length;
    const pct = Math.round((score / pool.length) * 100);
    const grade =
      pct === 100 ? "💯 Parfait !" : pct >= 80 ? "🔥 Excellent" : pct >= 60 ? "👍 Pas mal" : pct >= 40 ? "😬 Peut mieux faire" : "💀 Ouch...";

    return (
      <div className="flex-1 px-4 py-10 max-w-2xl mx-auto w-full animate-in fade-in duration-500">
        {/* Score banner Apple Glass */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-3xl p-8 mb-8 flex flex-col sm:flex-row sm:items-center gap-6">
          <div>
            <p className="font-syne font-extrabold text-6xl text-slate-900">{score}<span className="text-3xl text-slate-400">/{pool.length}</span></p>
            <p className="font-dm text-slate-500 font-medium mt-2">{pct}% de bonnes réponses</p>
          </div>
          <div className="sm:ml-auto bg-white/50 px-6 py-4 rounded-2xl border border-white/60">
            <span className="font-syne font-bold text-2xl text-slate-800">{grade}</span>
          </div>
        </div>

        {/* Recap */}
        <p className="font-syne font-bold text-xs uppercase tracking-widest text-slate-400 mb-4 pl-2">
          Récapitulatif
        </p>
        <div className="flex flex-col gap-3 mb-10">
          {answers.map((a, i) => (
            <div key={i} className="bg-white/60 backdrop-blur-lg border border-white/60 shadow-sm rounded-2xl overflow-hidden transition-all duration-300">
              <button
                className="w-full px-5 py-4 text-left flex items-center gap-4 hover:bg-white/40 transition-colors"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-syne font-bold shadow-sm ${a.correct ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                  {a.correct ? "✓" : "✗"}
                </span>
                <span className="font-dm text-sm text-slate-800 font-medium flex-1 pr-2">{a.question.text}</span>
                <span className="text-slate-400 text-xs flex-shrink-0 bg-white/50 w-6 h-6 rounded-full flex items-center justify-center border border-white">
                  {openIdx === i ? "▲" : "▼"}
                </span>
              </button>
              
              {openIdx === i && (
                <div className="border-t border-white/50 px-5 py-4 bg-white/30 flex flex-col gap-3">
                  <div className="flex gap-3 items-start">
                    <span className="font-syne font-bold text-[10px] uppercase text-slate-400 w-20 flex-shrink-0 pt-1 tracking-wider">Ta réponse</span>
                    <span className={`font-dm text-sm font-semibold px-3 py-1 rounded-lg ${a.correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {a.question.options[a.chosen]}
                    </span>
                  </div>
                  {!a.correct && (
                    <div className="flex gap-3 items-start">
                      <span className="font-syne font-bold text-[10px] uppercase text-slate-400 w-20 flex-shrink-0 pt-1 tracking-wider">Bonne rép.</span>
                      <span className="font-dm text-sm font-semibold px-3 py-1 rounded-lg bg-green-100 text-green-700">
                        {a.question.options[a.question.correct_index]}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => router.push("/")}
            className="flex-1 py-4 rounded-2xl bg-white/60 backdrop-blur-md text-slate-700 border border-white/60 font-syne font-bold uppercase tracking-widest text-sm hover:bg-white/80 hover:shadow-sm transition-all"
          >
            ← Accueil
          </button>
          <button
            onClick={() => { setAnswers([]); setCurrent(0); setDone(false); setOpenIdx(null); }}
            className="flex-1 py-4 rounded-2xl bg-accent text-white shadow-[0_8px_20px_rgba(226,49,105,0.25)] font-syne font-bold uppercase tracking-widest text-sm hover:-translate-y-0.5 transition-all"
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
    <div className="flex-1 flex flex-col px-4 py-8 max-w-2xl mx-auto w-full gap-8">
      {/* Progress */}
      <div className="px-2">
        <div className="flex justify-between items-center mb-3">
          <span className="font-syne font-bold text-xs uppercase tracking-widest text-slate-400">
            {SUBJECT_LABELS[q.sujet] || q.sujet}
          </span>
          <span className="font-syne font-bold text-xs text-slate-400 bg-white/60 px-3 py-1 rounded-full border border-white/50">
            {current + 1} / {pool.length}
          </span>
        </div>
        <div className="h-2.5 bg-black/5 rounded-full overflow-hidden backdrop-blur-sm border border-black/5">
          <div
            className="h-full bg-gradient-to-r from-accent to-pink-400 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.04)] rounded-3xl p-8 sm:p-10 min-h-[160px] flex items-center justify-center text-center">
        <p className="font-syne font-bold text-2xl sm:text-3xl leading-snug text-slate-900 tracking-tight">{q.text}</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-4">
        {q.options.map((opt, i) => {
          let style = "border border-white/60 bg-white/40 text-slate-700 hover:bg-white/70 hover:shadow-md hover:scale-[1.01] cursor-pointer";
          
          if (chosen !== null) {
            if (i === q.correct_index) {
              // Bonne réponse : Vert Apple
              style = "border-transparent bg-green-500 text-white shadow-lg shadow-green-500/20 scale-[1.02] z-10";
            } else if (i === chosen && chosen !== q.correct_index) {
              // Mauvaise réponse choisie : Rouge Apple
              style = "border-transparent bg-red-500 text-white shadow-lg shadow-red-500/20 scale-[0.98]";
            } else {
              // Autres options ignorées
              style = "border-white/20 bg-white/20 text-slate-400 opacity-50 cursor-default";
            }
          }

          return (
            <button
              key={i}
              onClick={() => handleChoice(i)}
              disabled={chosen !== null}
              className={`w-full px-6 py-5 rounded-2xl text-left font-dm font-medium text-base transition-all duration-300 backdrop-blur-md flex items-center gap-4 ${style}`}
            >
              <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-syne font-bold text-xs ${
                chosen !== null && (i === q.correct_index || i === chosen) 
                ? "bg-white/20 text-white" 
                : "bg-white/60 text-slate-400"
              }`}>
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
        <span className="font-syne font-bold text-slate-400 animate-pulse bg-white/50 px-6 py-3 rounded-full backdrop-blur-md border border-white/50">Chargement...</span>
      </div>
    }>
      <QuizContent />
    </Suspense>
  );
}