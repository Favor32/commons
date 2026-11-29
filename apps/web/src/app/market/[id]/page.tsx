"use client";

import { useParams } from "next/navigation";
import { SiteHeader } from "../../components/site-header";
import { OrderButton } from "../../components/order-button";
import { SafetyExplainer } from "../../components/safety-explainer";
import { supabase } from "@/lib/supabase";
import { formatSol } from "@/lib/format";
import { Suspense, useEffect, useState } from "react";

type Listing = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category: string;
  price_lamports: number;
  profiles: { display_name: string | null; wallet_address: string } | null;
};

 function ListingContent() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("listings")
      .select("id,seller_id,title,description,category,price_lamports,profiles(display_name,wallet_address)")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setListing(data as unknown as Listing | null);
        setLoaded(true);
      });
  }, [id]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="px-6 py-14 lg:px-12 lg:py-20">
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!loaded && !error && <p className="text-ink/60">Loading…</p>}
          {loaded && !listing && !error && (
            <p className="text-ink/75">This listing could not be found.</p>
          )}
          {listing && (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <p className="text-xs uppercase tracking-widest text-saffron">{listing.category}</p>
                <h1 className="mt-2 text-5xl font-medium leading-none text-amethyst lg:text-7xl">
                  {listing.title}
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-8 text-ink/75">{listing.description}</p>
                <p className="mt-6 text-sm text-ink/60">
                  Offered by {listing.profiles?.display_name ?? "a COMMONS member"}
                </p>
              </div>
              <div className="lg:col-span-5 lg:text-right">
                <p className="money font-serif text-6xl text-ink">
                  {formatSol(listing.price_lamports)}{" "}
                  <span className="text-xl text-ink/60">SOL</span>
                </p>
                <OrderButton listing={listing} />
              </div>
            </div>
          )}
        </section>
        {listing && <SafetyExplainer />}
      </main>
    </>
  );
}
export default function ListingPage() {
  return (
    <Suspense fallback={null}>
      <ListingContent />
    </Suspense>
  );
}