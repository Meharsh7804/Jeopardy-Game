import React, { useMemo, useState } from "react";
import { useQuizLibrary } from "../context/QuizLibraryContext";
import type { Quiz, Category } from "../types/jeopardy";

interface Props { onBack: () => void; }

type PackRef = { quizId: string; quizTitle: string; count: number };

type CatEntry = {
  key: string;
  name: string;
  description: string;
  packs: PackRef[];
};

const categoriesOf = (q: Quiz | undefined): Category[] => {
  const cats = q?.categories;
  return Array.isArray(cats) ? cats : [];
};

export const CategoryDirectory: React.FC<Props> = ({ onBack }) => {
  const { quizzes } = useQuizLibrary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | "WITH" | "MISSING">("ALL");

  const entries = useMemo<CatEntry[]>(() => {
    const map = new Map<string, CatEntry>();
    for (const q of quizzes) {
      for (const c of categoriesOf(q)) {
        const name = (c.name || "").trim();
        if (!name) continue;
        const key = name.toLowerCase();
        const desc = (c.description || "").trim();
        const count = c.questions?.length || 0;
        if (!map.has(key)) {
          map.set(key, { key, name, description: desc, packs: [] });
        }
        const entry = map.get(key)!;
        if (!entry.description && desc) entry.description = desc;
        entry.packs.push({ quizId: q.id, quizTitle: q.title || "Untitled Pack", count });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [quizzes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      const hasDesc = !!e.description;
      if (filter === "WITH" && !hasDesc) return false;
      if (filter === "MISSING" && hasDesc) return false;
      if (q) {
        const hay = [e.name, e.description, ...e.packs.map((p) => p.quizTitle)].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, query, filter]);

  const total = entries.length;

  return (
    <div
      className="min-h-screen text-[#111111]"
      style={{
        backgroundColor: "#FAF8F5",
        backgroundImage: "linear-gradient(to right, #E5DEC9 1px, transparent 1px), linear-gradient(to bottom, #E5DEC9 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    >
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#111111] bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border-2 border-[#111111] shadow-[3px_3px_0_#111111] font-mono text-[0.75rem] font-bold tracking-[0.08em] uppercase text-[#111111] hover:bg-[#FFD60A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-[transform,box-shadow,background-color]"
          >
            ← BACK
          </button>
          <h1
            style={{ fontFamily: "'Archivo Black', sans-serif" }}
            className="text-[1.05rem] sm:text-[1.25rem] uppercase tracking-[-0.02em] leading-none text-[#111111] truncate"
          >
            Category Directory
          </h1>
          <span className="shrink-0 inline-flex items-center px-3 py-1.5 bg-[#FFD60A] border-2 border-[#111111] shadow-[3px_3px_0_#111111] font-mono text-[0.7rem] font-bold tracking-[0.08em] uppercase text-[#111111]">
            TOTAL CATEGORIES: {total}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Search & filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search category, description, or pack…"
              className="w-full bg-white border-2 border-[#111111] px-4 py-3 font-mono text-[0.8125rem] font-bold tracking-[0.03em] text-[#111111] placeholder:text-[#111111]/35 outline-none shadow-[3px_3px_0_#111111] focus:shadow-[3px_3px_0_#FFD60A]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#111111]/55 hover:text-[#111111]"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {([
              { id: "ALL" as const, label: `ALL (${total})` },
              { id: "WITH" as const, label: `WITH DESCRIPTION (${entries.filter((e) => e.description).length})` },
              { id: "MISSING" as const, label: `MISSING DESCRIPTION (${entries.filter((e) => !e.description).length})` },
            ]).map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-2 border-2 font-mono text-[0.6875rem] font-bold tracking-[0.08em] uppercase transition-colors shadow-[2px_2px_0_#111111] ${
                    active
                      ? "bg-[#FFD60A] border-[#111111] text-[#111111]"
                      : "bg-white border-[#111111] text-[#111111]/70 hover:bg-[#F4EFE6]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border-2 border-dashed border-[#111111]/30 bg-white/60 p-10 text-center font-mono text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-[#111111]/45">
            No categories match your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((entry) => (
              <article
                key={entry.key}
                className="bg-white border-2 border-[#111111] shadow-[4px_4px_0_#111111] p-4 flex flex-col gap-3 hover:translate-y-[-2px] transition-transform"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2
                    style={{ fontFamily: "'Archivo Black', sans-serif" }}
                    className="text-[1.05rem] uppercase tracking-[-0.02em] leading-tight text-[#111111] break-words"
                  >
                    {entry.name}
                  </h2>
                  <span className="shrink-0 font-mono text-[0.625rem] font-bold tracking-[0.08em] uppercase px-1.5 py-0.5 border border-[#111111] bg-[#F4EFE6] text-[#111111]/60">
                    {entry.packs.reduce((a, p) => a + p.count, 0)}Q
                  </span>
                </div>

                <p
                  className={`text-sm leading-relaxed whitespace-pre-wrap ${
                    entry.description ? "text-[#111111]/75" : "text-[#111111]/35 italic"
                  }`}
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  {entry.description || "No description provided"}
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  {entry.packs.map((p, i) => (
                    <span
                      key={`${p.quizId}-${i}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 border-[#111111] bg-[#FFD60A] font-mono text-[0.625rem] font-bold tracking-[0.06em] uppercase text-[#111111] shadow-[2px_2px_0_#111111]"
                    >
                      <span className="truncate max-w-[9rem]">{p.quizTitle}</span>
                      <span className="shrink-0 bg-[#111111] text-[#FFD60A] px-1.5 py-0.5">{p.count}Q</span>
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};