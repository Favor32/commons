"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SiteHeader } from "../../components/site-header";
import { supabase } from "@/lib/supabase";

const categories = ["baking", "design", "web development", "photography", "tutoring", "repairs", "writing", "other"];

export default function NewListingPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [sol, setSol] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const price = Math.round(parseFloat(sol) * 1_000_000_000);
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a price above zero.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("listings").insert({
      title: title.trim(),
      description: description.trim(),
      category,
      price_lamports: price,
    });
    setBusy(false);
    if (error) setError(error.message);
    else router.push("/market");
  }

  const field =
    "mt-2 w-full rounded-[10px] border border-rule bg-paper px-4 py-3 text-sm focus:border-amethyst focus:outline-none";
  const label = "text-xs uppercase tracking-widest text-ink/60";

  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-6 py-14 lg:px-12 lg:py-20">
        <h1 className="mb-12 text-5xl font-medium text-amethyst lg:text-7xl">Offer a service</h1>
        <form onSubmit={submit} className="max-w-xl space-y-6">
          <div>
            <label className={label} htmlFor="title">What you offer</label>
            <input id="title" className={field} value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={80} required placeholder="Two-tier birthday cake" />
          </div>
          <div>
            <label className={label} htmlFor="desc">Details</label>
            <textarea id="desc" className={field} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} placeholder="What is included, how long it takes" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="cat">Category</label>
              <select id="cat" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="price">Price in SOL</label>
              <input id="price" className={field} inputMode="decimal" value={sol} onChange={(e) => setSol(e.target.value)} placeholder="0.05" required />
            </div>
          </div>
          <button type="submit" disabled={busy} className="rounded-[10px] bg-amethyst px-7 py-3 text-sm font-medium text-paper hover:bg-plum disabled:opacity-50">
            {busy ? "Publishing…" : "Publish listing"}
          </button>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </form>
      </main>
    </>
  );
}