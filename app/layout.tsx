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
      <body className="min-h-screen flex flex-col bg-[#F5F5F7] font-dm relative text-slate-800">
        
        <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-accent/10 mix-blend-multiply filter blur-[100px] animate-blob"></div>
          <div className="absolute top-[20%] right-[-10%] w-[35vw] h-[35vw] rounded-full bg-blue-300/20 mix-blend-multiply filter blur-[100px] animate-blob" style={{ animationDelay: "2s" }}></div>
          <div className="absolute bottom-[-10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-purple-300/20 mix-blend-multiply filter blur-[100px] animate-blob" style={{ animationDelay: "4s" }}></div>
        </div>

        <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-[0_4px_30px_rgba(0,0,0,0.03)] px-6 py-4 flex items-center justify-between transition-all">
          <div className="flex items-center gap-3">
            <a href="/" className="w-8 h-8 bg-gradient-to-tr from-accent to-pink-400 rounded-xl flex items-center justify-center shadow-md shadow-accent/20">
              <span className="text-white font-syne font-800 text-sm">?</span>
            </a>
            <span className="font-syne font-bold text-xl tracking-tight text-slate-900">
              UKNOWME
            </span>
          </div>
          <span className="text-xs font-dm text-slate-400 uppercase tracking-widest hidden sm:block font-medium">
            THE quiz
          </span>
        </header>

        <main className="flex-1 flex flex-col z-10">{children}</main>

        <footer className="bg-white/40 backdrop-blur-md border-t border-white/50 px-6 py-4 z-10">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-dm">
            <span className="text-slate-500 font-medium">© 2026 — UKNOWME</span>
            <a href="/mentions-legales" className="text-slate-400 tracking-wider uppercase text-[10px] font-medium">
              Mentions légales
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}