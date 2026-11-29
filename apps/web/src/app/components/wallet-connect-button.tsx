"use client";

import { useEffect, useState } from "react";
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
import {
  useConnect,
  useConnectedWallet,
  useDisconnect,
  useWallets,
  useWalletStatus,
} from "@solana/kit-plugin-wallet/react";
import { useClient } from "@solana/react";
import type { AppClient } from "../providers";

function shorten(address: string) {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function WalletConnectButton() {
  const client = useClient<AppClient>();
  const status = useWalletStatus(client);
  const wallets = useWallets(client);
  const connected = useConnectedWallet(client);
  const connect = useConnect(client);
  const disconnect = useDisconnect(client);
  const [open, setOpen] = useState(false);

  const address = connected ? String(connected.account.address) : null;
  const error = connect.error ?? disconnect.error;

const errorMessage =
  error == null
    ? null
    : error instanceof Error
      ? error.message
      : String(error);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-[10px] bg-amethyst px-3 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm font-medium text-paper transition-colors hover:bg-plum"
      >
      {mounted && address ? shorten(address) : "Connect wallet"}
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-[10px] border border-rule bg-paper p-4 shadow-lg">
          {connected ? (
            <>
              <p className="text-xs uppercase tracking-widest text-saffron">
                Your account address
              </p>
              <p className="mt-1 break-all font-mono text-sm text-ink">{address}</p>
              <p className="mt-2 text-xs leading-5 text-ink/65">
                This is like your account number. It is safe to share, so people
                can pay you.
              </p>
              <button
                type="button"
                onClick={() => {
                  void disconnect.dispatch();
                  setOpen(false);
                }}
                className="mt-4 w-full rounded-[10px] border border-amethyst px-3 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm text-amethyst hover:bg-lilac"
              >
                Disconnect
              </button>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-widest text-saffron">
                Choose a wallet
              </p>
              <div className="mt-3 space-y-2">
                {wallets.length === 0 ? (
                  <p className="text-sm leading-6 text-ink/70">
                    No wallet found in this browser. Install Phantom or Solflare,
                    then refresh the page.
                  </p>
                ) : (
                  wallets.map((wallet) => (
                    <button
                      key={wallet.name}
                      type="button"
                      disabled={connect.isRunning || status === "pending"}
                      onClick={() => {
                        void connect.dispatch(wallet);
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-[10px] border border-rule px-4 py-2.5 text-sm hover:bg-sand disabled:opacity-50"
                    >
                      <span>{wallet.name}</span>
                      <span className="text-xs text-ink/50">Connect</span>
                    </button>
                  ))
                )}
              </div>
              <p className="mt-4 text-xs leading-5 text-ink/65">
                We never ask for your secret words or private keys.
              </p>
            </>
          )}
          {errorMessage && (
  <p className="mt-3 text-sm text-red-700">
    {errorMessage}
  </p>
)}
        </div>
      )}
    </div>
  );
}