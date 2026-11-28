"use client";

import { useState } from "react";
import { SiteHeader } from "../components/site-header";
import { LanguageToggle } from "../components/language-toggle";
import { glossary, type Lang } from "@/lib/learn-content";

export default function LearnPage() {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-6 py-14 lg:px-12 lg:py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h1 className="text-5xl font-medium text-amethyst lg:text-7xl">
            {lang === "en" ? "New to crypto?" : "You never use crypto before?"}
          </h1>
          <LanguageToggle lang={lang} onChange={setLang} />
        </div>
        <p className="mb-10 max-w-xl text-lg leading-8 text-ink/75">
          {lang === "en"
            ? "Five things to know before your first payment. No jargon."
            : "Five things wey you go sabi before your first payment. No big big grammar."}
        </p>
        <dl className="divide-y divide-rule border-y border-rule">
          {glossary[lang].map((g) => (
            <div key={g.term} className="grid gap-2 py-6 lg:grid-cols-12 lg:gap-8">
              <dt className="text-3xl text-amethyst lg:col-span-4">{g.term}</dt>
              <dd className="leading-7 text-ink/75 lg:col-span-8">{g.body}</dd>
            </div>
          ))}
        </dl>
      </main>
    </>
  );
}