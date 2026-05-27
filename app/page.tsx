"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import questionsData from "@/data/questions.json";

type Mode = "thematic" | "general";
type Limit = 5 | 10 | 20 | 50 | 0;

type Question = {
  id: number;
  sujet: string;
  text: string;
  options: string[];
  correct_index: number;
};

const questions = questionsData.questions as Question[];

const SUBJECT_LABELS: Record<string, string> = {
  sport: "🏅 Sport",
  vie_de_famille: "👨‍👩‍👧 Vie de famille",
  travail_et_etudes: "💼 Travail & Études",
  perso_et_caractere: "🧠 Perso & Caractère",
  red_flags: "🚩 Red Flags",
  musique: "🎵 Musique",
  anecdotes_et_lore_bonus: "✨ Anecdotes & Bonus",
};

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("thematic");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [limit, setLimit] = useState<Limit>(10);

  const subjects = Array.from(
    new Set(questionsData.questions.map((q) => q.sujet))
  );

  function handleStart() {
    if (mode === "thematic" && !selectedSubject) return;
    const params = new URLSearchParams();
    params.set("mode", mode);
    if (mode === "thematic") params.set("sujet", selectedSubject);
    if (mode === "general") params.set("limit", String(limit));
    router.push(`/quiz?${params.toString()}`);
  }

  const canStart = mode === "general" || (mode === "thematic" && selectedSubject);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 gap-8">
      {/* Hero */}
      <div className="text-center max-w-xl">
        <div className="inline-block bg-accent/10 text-accent font-syne font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-full mb-6 border border-accent/20 backdrop-blur-md shadow-sm">
          Qui-suis-je ?
        </div>
        <h1 className="font-syne font-extrabold text-4xl sm:text-5xl text-slate-900 leading-tight mb-4 tracking-tight">
          Me connais-tu <br />vraiment ?
        </h1>
        <p className="font-dm text-slate-500 text-lg">
          Choisis un mode et teste tes connaissances.
        </p>
      </div>

      {/* Mode selector */}
      <div className="w-full max-w-lg">
        <p className="font-syne font-bold text-xs uppercase tracking-widest text-slate-400 mb-3 pl-2">
          Mode de jeu
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setMode("thematic")}
            className={`p-5 rounded-3xl font-syne font-bold text-left transition-all duration-300 border ${
              mode === "thematic"
                ? "bg-white/80 border-accent shadow-[0_8px_30px_rgba(226,49,105,0.12)] backdrop-blur-xl"
                : "bg-white/40 border-white/60 text-slate-600 hover:bg-white/60 hover:shadow-md backdrop-blur-lg"
            }`}
          >
            <span className="block text-3xl mb-2">🎯</span>
            <span className="block text-base text-slate-900">Thématique</span>
            <span className="block text-xs font-dm font-normal text-slate-500 mt-1">
              10 questions d'un sujet
            </span>
          </button>
          <button
            onClick={() => setMode("general")}
            className={`p-5 rounded-3xl font-syne font-bold text-left transition-all duration-300 border ${
              mode === "general"
                ? "bg-white/80 border-accent shadow-[0_8px_30px_rgba(226,49,105,0.12)] backdrop-blur-xl"
                : "bg-white/40 border-white/60 text-slate-600 hover:bg-white/60 hover:shadow-md backdrop-blur-lg"
            }`}
          >
            <span className="block text-3xl mb-2">🌀</span>
            <span className="block text-base text-slate-900">Général</span>
            <span className="block text-xs font-dm font-normal text-slate-500 mt-1">
              Toutes catégories
            </span>
          </button>
        </div>
      </div>

      {/* Thematic: subject picker */}
      {mode === "thematic" && (
        <div className="w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
          <p className="font-syne font-bold text-xs uppercase tracking-widest text-slate-400 mb-3 pl-2">
            Choix du sujet
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {subjects.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSubject(s)}
                className={`px-5 py-4 rounded-2xl font-dm font-medium text-sm text-left transition-all duration-300 border ${
                  selectedSubject === s
                    ? "bg-accent text-white border-accent shadow-[0_8px_20px_rgba(226,49,105,0.25)]"
                    : "bg-white/40 border-white/60 text-slate-700 hover:bg-white/70 hover:shadow-sm backdrop-blur-md"
                }`}
              >
                {SUBJECT_LABELS[s] || s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* General: quantity picker */}
      {mode === "general" && (
        <div className="w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
          <p className="font-syne font-bold text-xs uppercase tracking-widest text-slate-400 mb-3 pl-2">
            Nombre de questions
          </p>
          <div className="flex flex-wrap gap-3">
            {([5, 10, 20, 50, 0] as Limit[]).map((n) => (
              <button
                key={n}
                onClick={() => setLimit(n)}
                className={`flex-1 min-w-[70px] px-2 py-4 rounded-2xl border font-syne font-bold text-sm transition-all duration-300 ${
                  limit === n
                    ? "bg-accent text-white border-accent shadow-[0_8px_20px_rgba(226,49,105,0.25)]"
                    : "bg-white/40 border-white/60 text-slate-700 hover:bg-white/70 hover:shadow-sm backdrop-blur-md"
                }`}
              >
                {n === 0 ? "Tout" : n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleStart}
        disabled={!canStart}
        className={`w-full max-w-lg py-5 rounded-3xl font-syne font-extrabold text-lg uppercase tracking-widest transition-all duration-300 ${
          canStart
            ? "bg-gradient-to-r from-accent to-pink-500 text-white shadow-[0_10px_40px_rgba(226,49,105,0.3)] hover:shadow-[0_10px_50px_rgba(226,49,105,0.4)] hover:-translate-y-1 active:scale-[0.98]"
            : "bg-white/30 text-slate-400 border border-white/40 cursor-not-allowed backdrop-blur-md"
        }`}
      >
        Commencer →
      </button>
    </div>
  );
}