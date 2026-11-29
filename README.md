# COMMONS

**Pay strangers safely. Learn crypto while you do it.**

COMMONS is a Solana-powered payment app for informal sellers and buyers in Nigeria. A seller shares a protected payment link in WhatsApp or Instagram. The buyer's money is locked by an on-chain escrow program, released only when the buyer approves, and returned if the work never arrives. Built for the Dev3pack Solana hackathon.

- **Live demo:**  https://commons-fkb3.vercel.app
- **Demo video:** YOUR-VIDEO-LINK
- **Network:** Solana Devnet (test money only)

## Deployed program

| | |
|---|---|
| Program (Anchor, Rust) | `DRuMZ4yKB8XtGwXdoGYG6NmCp389mkKuS1MWu4XsSv3D` |
| Cluster | Devnet |
| Explorer | https://explorer.solana.com/address/DRuMZ4yKB8XtGwXdoGYG6NmCp389mkKuS1MWu4XsSv3D?cluster=devnet |

## The problem

Much informal selling in Nigeria happens in direct messages, and it runs on a request nobody can verify: "send the money first." Buyers get burned by sellers who vanish, and sellers get burned by buyers who ask for work and disappear. COMMONS puts the money in a program that neither side controls.

## How it works

1. The seller lists a service and copies a protected payment link.
2. The buyer opens the link, reads a plain-language explanation (English or Naija Pidgin), and sees exactly what they are approving: amount, recipient, network and fee.
3. The payment is locked in an escrow account owned by the program.
4. The buyer approves, and the SOL goes to the seller. Or the work never comes, and after the deadline the buyer takes the money back.

Every step leaves a public record on Solana Explorer.

## What works

- [x] Wallet connection (Phantom and other Wallet Standard wallets)
- [x] Wallet sign-in through Supabase Auth (no passwords, no seed phrases)
- [x] Public profiles
- [x] Service listings and shareable payment links
- [x] Escrow payment confirmation screen
- [x] Funding an escrow on Devnet
- [x] Release to the seller (buyer approval)
- [x] Seller refund, and buyer reclaim after the deadline, with live countdown
- [x] `/learn` page in English and Pidgin
- [x] Responsive layout with mobile navigation

## The escrow program

Written in Rust with Anchor. It has three instructions and one account type.

| Instruction | Who can call it | What it does |
|---|---|---|
| `fund_escrow` | Buyer | Creates the escrow and locks the SOL |
| `release_payment` | Buyer only | Pays the seller |
| `refund_payment` | Seller any time, or buyer after the deadline | Returns the SOL to the buyer |

**Escrow account** (a PDA with seeds `["escrow", buyer, seller, order_id]`) stores: buyer, seller, order id, amount in lamports, deadline, status (`Funded`, `Released` or `Refunded`) and bump.

### Security properties

- **No admin key.** Nobody, including the developers, can move escrowed funds.
- **Address derived from the parties.** The escrow address is a PDA derived from buyer, seller and order id, so a different account cannot be substituted.
- **Account checks.** `has_one` and `address` constraints reject the wrong buyer or seller.
- **Role checks.** Only the buyer can release. A refund needs the seller, or the buyer after the deadline.
- **No double payout.** A status flag stops an escrow paying out twice.
- **Validated inputs.** The program rejects a zero amount, a deadline in the past, and a buyer who is also the seller.
- **The chain is the source of truth.** The Orders screen reads each escrow's real status and deadline from Solana, not from the database.

## Architecture

| Layer | Technology |
|---|---|
| Program | Rust, Anchor |
| Web app | Next.js, React, TypeScript, Tailwind CSS |
| Wallets | Solana Wallet Standard, `@solana/kit`, `@solana/react` |
| Data and auth | Supabase (Postgres, Row Level Security, Web3 sign-in) |

Everyday data (profiles, listings, orders) lives in Supabase with Row Level Security. Money lives only on-chain. Order prices are read by the database from the listing, so a buyer cannot send their own price.

```
commons/
  programs/commons/     Anchor program (Rust)
  apps/web/             Next.js app
  supabase/schema.sql   Database tables and security rules
```

## Run it locally

**Prerequisites:** Node 20+, pnpm, Rust, Solana CLI, Anchor, and a Supabase project.

```bash
# 1. Program
anchor build
solana config set --url devnet
anchor deploy --provider.cluster devnet

# 2. Database
# Open your Supabase project's SQL Editor and run supabase/schema.sql.
# Then enable Authentication > Providers > Web3.

# 3. Web app
cd apps/web
pnpm install
cp .env.example .env.local   # then fill in your values
pnpm dev
```

`apps/web/.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_ESCROW_SECONDS=300   # optional; defaults to 7 days
```

Use a wallet set to Devnet and fund it from a Devnet faucet. The escrow deadline is read from `NEXT_PUBLIC_ESCROW_SECONDS` so the reclaim flow can be demonstrated in minutes.

## Limitations (honest list)

- Devnet only. Nothing here moves real money.
- SOL only. USDC is planned.
- No dispute process: a seller can refund, or the buyer can reclaim after the deadline, but nobody arbitrates in between.
- The program cannot verify that real-world work was delivered. The buyer's approval is the signal.
- Escrow accounts are not closed after payout, so their small rent deposit stays locked.
- No automated tests yet.
- Sign-in uses the injected `window.solana` wallet, so it is currently Phantom-first.
- Phone wallets: use Phantom's in-app browser. Native mobile wallet support is not built.

## Roadmap

- Automated tests for every escrow rule
- Verified-sales reputation, counted from released escrows on-chain
- A trusted approver (for example family at home approving a payment sent from abroad)
- USDC (SPL token) escrow
- Communities, community projects and verifiable credentials
- Mobile app and embedded wallets

## License

MIT
