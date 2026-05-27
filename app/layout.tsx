import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./global.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Tu me connais ?",
  description: "Le quiz ultime pour tester tes connaissances",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F5F0E8] font-dm">
        <header className="bg-[#1A1A2E] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#FF5C35]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#FF5C35] rounded-sm flex items-center justify-center">
              <span className="text-white font-syne font-800 text-sm">?</span>
            </div>
            <span className="font-syne font-bold text-xl tracking-tight">
              Tu me connais ?
            </span>
          </div>
          <span className="text-xs font-dm text-white/40 uppercase tracking-widest hidden sm:block">
            Le quiz personnel
          </span>
        </header>

        <main className="flex-1 flex flex-col">{children}</main>

        <footer className="bg-[#1A1A2E] text-white/50 px-6 py-4 border-t-4 border-[#1A1A2E]">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-dm">
            <span>© 2025 — Tu me connais ?</span>
            <span className="text-white/30 tracking-wider uppercase text-[10px]">
              Quiz personnel · Toutes catégories
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}