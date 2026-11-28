"use client";

import { address } from "@solana/kit";
import { useClient } from "@solana/react";
import { useConnectedWallet } from "@solana/kit-plugin-wallet/react";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatSol } from "@/lib/format";
import { buildFundEscrowInstruction } from "@/lib/escrow";
import type { AppClient } from "../providers";

type Props = {
  listing: {
    id: string;
    seller_id: string;
    title: string;
    price_lamports: number;
    profiles: { display_name: string | null; wallet_address: string } | null;
  };
};

const ESCROW_SECONDS = Number(
  process.env.NEXT_PUBLIC_ESCROW_SECONDS ?? 7 * 24 * 60 * 60,
);

export function OrderButton({ listing }: Props) {
  const client = useClient<AppClient>();
  const connected = useConnectedWallet(client);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  async function confirm() {
    setError(null);
    if (!connected?.signer) {
      setError("Connect your wallet first.");
      return;
    }
    const seller = listing.profiles?.wallet_address;
    if (!seller) {
      setError("This seller has no wallet address.");
      return;
    }
    setBusy(true);
    try {
      // 1. Record the order. The database reads the price itself.
      const { data, error: orderError } = await supabase.rpc("create_order", {
        p_listing_id: listing.id,
      });
      if (orderError) throw new Error(orderError.message);

      // 2. Lock the payment in escrow on Solana.
      const instruction = await buildFundEscrowInstruction({
        buyer: connected.signer,
        seller: address(seller),
        orderId: BigInt(data.order_number),
        amount: BigInt(data.amount_lamports),
         deadline: BigInt(Math.floor(Date.now() / 1000) + ESCROW_SECONDS),
      });
      const result = await client.sendTransaction([instruction]);
      setSignature(result.context.signature);
    }   catch (err) {
      const messages: string[] = [];
      let current: unknown = err;
      for (let i = 0; i < 6 && current; i++) {
        const e = current as {
          message?: string;
          cause?: unknown;
          context?: { logs?: string[]; __code?: number };
        };
        if (e.message) messages.push(e.message);
        if (e.context?.logs) messages.push(...e.context.logs);
        current = e.cause;
      }
      console.error("ORDER FAILED", err);
      console.log("ORDER FAILED DETAILS:\n" + messages.join("\n"));
      setError(messages[messages.length - 1] ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (signature) {
    return (
      <div className="mt-4 text-sm text-amethyst">
        <p>Payment is held safely in escrow.</p>
        <a
          className="underline"
          target="_blank"
          rel="noreferrer"
          href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
        >
          View the record →
        </a>
      </div>
    );
  }

  return (
    <div className="mt-4 lg:flex lg:flex-col lg:items-end">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-[10px] bg-amethyst px-5 py-2.5 text-sm font-medium text-paper hover:bg-plum"
        >
          Order
        </button>
      ) : (
        <div className="w-full rounded-[10px] border border-amethyst p-5 text-left lg:w-80">
          <p className="text-xs uppercase tracking-widest text-saffron">Confirm payment</p>
          <p className="money mt-2 font-serif text-4xl text-ink">
            {formatSol(listing.price_lamports)}{" "}
            <span className="text-base text-ink/60">SOL</span>
          </p>
          <dl className="mt-4 divide-y divide-rule border-y border-rule text-sm">
            {[
              ["To", listing.profiles?.display_name ?? "COMMONS member"],
              ["For", listing.title],
              ["Network", "Solana Devnet (test money)"],
              ["Network fee", "A tiny fee, shown by your wallet"],
              ["Held until", "You approve delivery"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-ink/60">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-5 text-ink/65">
            Your money is locked in a protected account. The seller gets it only
            when you approve. If the job is not done, you can get it back.
          </p>
           <a href="/learn" target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-amethyst underline">
            What does this mean?
          </a>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => void confirm()}
              disabled={busy}
              className="rounded-[10px] bg-amethyst px-5 py-2.5 text-sm font-medium text-paper hover:bg-plum disabled:opacity-50"
            >
              {busy ? "Check your wallet…" : "Confirm and pay"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-[10px] border border-rule px-4 py-2.5 text-sm hover:bg-sand"
            >
              Cancel
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </div>
      )}
    </div>
  );
}