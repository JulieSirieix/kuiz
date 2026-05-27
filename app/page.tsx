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

const SUBJECT_COLORS: Record<string, string> = {
  sport: "bg-[#FF5C35] text-white",
  vie_de_famille: "bg-[#FFD166] text-[#1A1A2E]",
  travail_et_etudes: "bg-[#06D6A0] text-[#1A1A2E]",
  perso_et_caractere: "bg-[#4361EE] text-white",
  red_flags: "bg-[#EF233C] text-white",
  musique: "bg-[#8338EC] text-white",
  anecdotes_et_lore_bonus: "bg-[#FB8500] text-white",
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
        <div className="inline-block bg-[#FF5C35] text-white font-syne font-bold text-xs uppercase tracking-widest px-3 py-1 mb-4">
          Quiz personnel
        </div>
        <h1 className="font-syne font-extrabold text-4xl sm:text-5xl text-[#1A1A2E] leading-tight mb-3">
          Tu me connais<br />vraiment ?
        </h1>
        <p className="font-dm text-[#1A1A2E]/60 text-base">
          Choisis un mode et teste tes connaissances.
        </p>
      </div>

      {/* Mode selector */}
      <div className="w-full max-w-lg">
        <p className="font-syne font-bold text-xs uppercase tracking-widest text-[#1A1A2E]/40 mb-3">
          Mode de jeu
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setMode("thematic")}
            className={`p-4 border-2 font-syne font-bold text-left transition-all ${
              mode === "thematic"
                ? "border-[#1A1A2E] bg-[#1A1A2E] text-white"
                : "border-[#1A1A2E]/20 bg-white text-[#1A1A2E] hover:border-[#1A1A2E]/60"
            }`}
          >
            <span className="block text-2xl mb-1">🎯</span>
            <span className="block text-sm">Thématique</span>
            <span className="block text-xs font-dm font-normal opacity-60 mt-1">
              10 questions d'un sujet
            </span>
          </button>
          <button
            onClick={() => setMode("general")}
            className={`p-4 border-2 font-syne font-bold text-left transition-all ${
              mode === "general"
                ? "border-[#1A1A2E] bg-[#1A1A2E] text-white"
                : "border-[#1A1A2E]/20 bg-white text-[#1A1A2E] hover:border-[#1A1A2E]/60"
            }`}
          >
            <span className="block text-2xl mb-1">🌀</span>
            <span className="block text-sm">Général</span>
            <span className="block text-xs font-dm font-normal opacity-60 mt-1">
              Toutes catégories
            </span>
          </button>
        </div>
      </div>

      {/* Thematic: subject picker */}
      {mode === "thematic" && (
        <div className="w-full max-w-lg">
          <p className="font-syne font-bold text-xs uppercase tracking-widest text-[#1A1A2E]/40 mb-3">
            Choix du sujet
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {subjects.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSubject(s)}
                className={`px-4 py-3 border-2 font-dm font-medium text-sm text-left transition-all ${
                  selectedSubject === s
                    ? `border-transparent ${SUBJECT_COLORS[s] || "bg-[#1A1A2E] text-white"}`
                    : "border-[#1A1A2E]/20 bg-white text-[#1A1A2E] hover:border-[#1A1A2E]/60"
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
        <div className="w-full max-w-lg">
          <p className="font-syne font-bold text-xs uppercase tracking-widest text-[#1A1A2E]/40 mb-3">
            Nombre de questions
          </p>
          <div className="flex flex-wrap gap-2">
            {([5, 10, 20, 50, 0] as Limit[]).map((n) => (
              <button
                key={n}
                onClick={() => setLimit(n)}
                className={`px-5 py-3 border-2 font-syne font-bold text-sm transition-all ${
                  limit === n
                    ? "border-[#FF5C35] bg-[#FF5C35] text-white"
                    : "border-[#1A1A2E]/20 bg-white text-[#1A1A2E] hover:border-[#FF5C35]"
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
        className={`w-full max-w-lg py-5 font-syne font-extrabold text-lg uppercase tracking-widest transition-all ${
          canStart
            ? "bg-[#FF5C35] text-white hover:bg-[#e04a26] active:scale-[0.98]"
            : "bg-[#1A1A2E]/10 text-[#1A1A2E]/30 cursor-not-allowed"
        }`}
      >
        Commencer →
      </button>
    </div>
  );
}