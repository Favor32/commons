"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SiteHeader } from "../components/site-header";
import { supabase } from "@/lib/supabase";
import { formatSol } from "@/lib/format";
import { OrderButton } from "../components/order-button";
import { CopyLinkButton } from "../components/copy-link-button";


type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  price_lamports: number;
  profiles: { display_name: string | null; wallet_address: string } | null;
  seller_id: string;
};



export default function MarketPage() {
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("listings")
      .select(
        "id,seller_id,title,description,category,price_lamports,profiles(display_name,wallet_address)",
      )
      .eq("active", true)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setListings(data as unknown as Listing[]);
      });
  }, []);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-6 py-14 lg:px-12 lg:py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h1 className="text-5xl font-medium text-amethyst lg:text-7xl">Marketplace</h1>
          <Link
            href="/market/new"
            className="rounded-[10px] bg-amethyst px-6 py-3 text-sm font-medium text-paper hover:bg-plum"
          >
            Offer a service
          </Link>
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}
        {!listings && !error && <p className="text-ink/60">Loading…</p>}
        {listings && listings.length === 0 && (
          <p className="max-w-md leading-7 text-ink/75">
            Nothing listed yet. Be the first to offer a service.
          </p>
        )}

        {listings && listings.length > 0 && (
          <ul className="divide-y divide-rule border-y border-rule">
            {listings.map((l) => (
              <li key={l.id} className="grid gap-3 py-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-5">
                  <p className="text-xs uppercase tracking-widest text-saffron">{l.category}</p>
                    <Link href={`/market/${l.id}`}>
                    <h2 className="mt-1 text-3xl text-amethyst hover:underline">{l.title}</h2>
                  </Link>
                </div>
                <p className="leading-7 text-ink/75 lg:col-span-4">{l.description}</p>
                <div className="lg:col-span-3 lg:text-right">
                  <p className="money font-serif text-3xl text-ink">
                    {formatSol(l.price_lamports)} <span className="text-base text-ink/60">SOL</span>
                  </p>
                  <p className="mt-1 text-sm text-ink/60">
                    by {l.profiles?.display_name ?? "A COMMONS member"}
                  </p>
                 <OrderButton listing={l} />
                 <CopyLinkButton listingId={l.id} title={l.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}