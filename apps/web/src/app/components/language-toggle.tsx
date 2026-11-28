"use client";

import type { Lang } from "@/lib/learn-content";

export function LanguageToggle({
  lang,
  onChange,
}: {
  lang: Lang;
  onChange: (l: Lang) => void;
}) {
  const base = "px-4 py-2 text-sm transition-colors";
  return (
    <div className="inline-flex overflow-hidden rounded-[10px] border border-amethyst" role="group" aria-label="Language">
      <button
        type="button"
        onClick={() => onChange("en")}
        className={`${base} ${lang === "en" ? "bg-amethyst text-paper" : "text-amethyst hover:bg-lilac"}`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => onChange("pcm")}
        className={`${base} ${lang === "pcm" ? "bg-amethyst text-paper" : "text-amethyst hover:bg-lilac"}`}
      >
        Pidgin
      </button>
    </div>
  );
}