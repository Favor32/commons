"use client";

import { useState } from "react";

export function CopyLinkButton({ listingId, title }: { listingId: string; title: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    const url = `${window.location.origin}/market/${listingId}`;
    const message = `${title}. Pay through COMMONS so your money is protected until you are happy with the work: ${url}`;
    try {
      await navigator.clipboard.writeText(message);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="mt-3 text-sm text-amethyst underline"
    >
      {state === "copied" ? "Copied. Paste it in your chat" : state === "failed" ? "Copy failed" : "Copy link for WhatsApp"}
    </button>
  );
}