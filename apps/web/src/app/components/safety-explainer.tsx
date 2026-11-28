"use client";

import Link from "next/link";
import { useState } from "react";
import { safetySteps, type Lang } from "@/lib/learn-content";
import { LanguageToggle } from "./language-toggle";

export function SafetyExplainer() {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <section className="border-t border-rule bg-sand px-6 py-12 lg:px-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-4xl font-medium text-amethyst">
          {lang === "en" ? "How your money stays safe" : "How your money dey safe"}
        </h2>
        <LanguageToggle lang={lang} onChange={setLang} />
      </div>
      <ol className="divide-y divide-rule border-y border-rule">
        {safetySteps[lang].map((s, i) => (
          <li key={s.title} className="grid gap-2 py-5 lg:grid-cols-12 lg:gap-8">
            <span className="money font-serif text-2xl text-saffron lg:col-span-1">0{i + 1}</span>
            <h3 className="text-2xl text-ink lg:col-span-4">{s.title}</h3>
            <p className="leading-7 text-ink/75 lg:col-span-7">{s.body}</p>
          </li>
        ))}
      </ol>
      <Link href="/learn" className="mt-6 inline-block text-sm text-amethyst underline">
        {lang === "en" ? "New to crypto? Start here →" : "You never use crypto before? Start here →"}
      </Link>
    </section>
  );
}