"use client";

import { address } from "@solana/kit";
import { useClient } from "@solana/react";
import { useConnectedWallet } from "@solana/kit-plugin-wallet/react";
import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "../components/site-header";
import { supabase } from "@/lib/supabase";
import { formatSol } from "@/lib/format";
import {
  buildRefundInstruction,
  buildReleaseInstruction,
  readEscrowState,
  type EscrowInfo,
  type EscrowState,
} from "@/lib/escrow";
import type { AppClient } from "../providers";

type Order = {
  id: string;
  order_number: number;
  amount_lamports: number;
  listings: { title: string } | null;
  buyer: { wallet_address: string; display_name: string | null } | null;
  seller: { wallet_address: string; display_name: string | null } | null;
};

const label: Record<EscrowState, string> = {
  unpaid: "Waiting for payment",
  funded: "Held safely in escrow",
  released: "Paid to the seller",
  refunded: "Refunded to the buyer",
};

function countdown(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

export default function OrdersPage() {
  const client = useClient<AppClient>();
  const connected = useConnectedWallet(client);
  const me = connected ? String(connected.account.address) : null;

  const [orders, setOrders] = useState<Order[] | null>(null);
  const [infos, setInfos] = useState<Record<string, EscrowInfo>>({});
    const [now, setNow] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastSig, setLastSig] = useState<string | null>(null);

  // Tick every second so the countdown is live.
    useEffect(() => {
    setNow(Math.floor(Date.now() / 1000));
    const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id,order_number,amount_lamports,listings(title),buyer:profiles!orders_buyer_id_fkey(wallet_address,display_name),seller:profiles!orders_seller_id_fkey(wallet_address,display_name)",
      )
      .order("created_at", { ascending: false });
    if (error) {
      setError(error.message);
      return;
    }
    const list = data as unknown as Order[];
    setOrders(list);
    const entries = await Promise.all(
      list.map(async (o) => {
        const fallback: EscrowInfo = { state: "unpaid", deadline: null };
        if (!o.buyer || !o.seller) return [o.id, fallback] as const;
        try {
          const info = await readEscrowState(
            address(o.buyer.wallet_address),
            address(o.seller.wallet_address),
            BigInt(o.order_number),
          );
          return [o.id, info] as const;
        } catch {
          return [o.id, fallback] as const;
        }
      }),
    );
    setInfos(Object.fromEntries(entries));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(o: Order, kind: "release" | "refund") {
    if (!connected?.signer || !o.buyer || !o.seller) return;
    setError(null);
    setBusyId(o.id);
    try {
      const orderId = BigInt(o.order_number);
      const instruction =
        kind === "release"
          ? await buildReleaseInstruction({
              buyer: connected.signer,
              seller: address(o.seller.wallet_address),
              orderId,
            })
          : await buildRefundInstruction({
              caller: connected.signer,
              buyer: address(o.buyer.wallet_address),
              seller: address(o.seller.wallet_address),
              orderId,
            });
      const result = await client.sendTransaction([instruction]);
      setLastSig(result.context.signature);
      await load();
    } catch (err) {
      const messages: string[] = [];
      let current: unknown = err;
      for (let i = 0; i < 6 && current; i++) {
        const e = current as { message?: string; cause?: unknown; context?: { logs?: string[] } };
        if (e.message) messages.push(e.message);
        if (e.context?.logs) messages.push(...e.context.logs);
        current = e.cause;
      }
      console.log("ACTION FAILED DETAILS:\n" + messages.join("\n"));
      setError(messages[messages.length - 1] ?? "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-6 py-14 lg:px-12 lg:py-20">
        <h1 className="mb-12 text-5xl font-medium text-amethyst lg:text-7xl">Your orders</h1>

        {error && <p className="mb-6 text-sm text-red-700">{error}</p>}
        {lastSig && (
          <p className="mb-6 text-sm text-amethyst">
            Done.{" "}
            <a className="underline" target="_blank" rel="noreferrer"
               href={`https://explorer.solana.com/tx/${lastSig}?cluster=devnet`}>
              View the record →
            </a>
          </p>
        )}
        {!orders && !error && <p className="text-ink/60">Loading…</p>}
        {orders && orders.length === 0 && (
          <p className="max-w-md leading-7 text-ink/75">
            No orders yet. Sign in, then order something from the marketplace.
          </p>
        )}

        {orders && orders.length > 0 && (
          <ul className="divide-y divide-rule border-y border-rule">
            {orders.map((o) => {
              const info = infos[o.id] ?? { state: "unpaid" as EscrowState, deadline: null };
              const state = info.state;
              const iAmBuyer = me !== null && me === o.buyer?.wallet_address;
              const iAmSeller = me !== null && me === o.seller?.wallet_address;
               const secondsLeft =
                info.deadline !== null && now !== null ? info.deadline - now : null;
              const expired = secondsLeft !== null && secondsLeft <= 0;
              return (
                <li key={o.id} className="grid gap-3 py-6 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-5">
                    <p className="text-xs uppercase tracking-widest text-saffron">
                      Order {o.order_number}
                    </p>
                    <h2 className="mt-1 text-3xl text-amethyst">{o.listings?.title ?? "Service"}</h2>
                    <p className="mt-1 text-sm text-ink/60">
                      {iAmBuyer ? "You are the buyer" : iAmSeller ? "You are the seller" : ""}
                    </p>
                  </div>
                  <div className="lg:col-span-3">
                    <p className="leading-7 text-ink/75">{label[state]}</p>
                    {state === "funded" && secondsLeft !== null && (
                      <p className="mt-1 text-sm text-ink/60">
                        {expired
                          ? "Deadline passed. The buyer can take the money back."
                          : `Buyer can reclaim in ${countdown(secondsLeft)}`}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-4 lg:text-right">
                    <p className="money font-serif text-3xl">
                      {formatSol(o.amount_lamports)} <span className="text-base text-ink/60">SOL</span>
                    </p>
                    {state === "funded" && iAmBuyer && (
                      <div className="mt-3 flex flex-wrap gap-3 lg:justify-end">
                        <button type="button" disabled={busyId === o.id}
                          onClick={() => void act(o, "release")}
                          className="rounded-[10px] bg-amethyst px-5 py-2.5 text-sm font-medium text-paper hover:bg-plum disabled:opacity-50">
                          {busyId === o.id ? "Check your wallet…" : "Approve and pay seller"}
                        </button>
                        {expired && (
                          <button type="button" disabled={busyId === o.id}
                            onClick={() => void act(o, "refund")}
                            className="rounded-[10px] border border-amethyst px-5 py-2.5 text-sm text-amethyst hover:bg-lilac disabled:opacity-50">
                            Reclaim my money
                          </button>
                        )}
                      </div>
                    )}
                    {state === "funded" && iAmSeller && (
                      <button type="button" disabled={busyId === o.id}
                        onClick={() => void act(o, "refund")}
                        className="mt-3 rounded-[10px] border border-amethyst px-5 py-2.5 text-sm text-amethyst hover:bg-lilac disabled:opacity-50">
                        {busyId === o.id ? "Check your wallet…" : "Refund the buyer"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}