import {
  AccountRole,
  address,
  getAddressEncoder,
  getProgramDerivedAddress,
  type Address,
  type TransactionSigner,
} from "@solana/kit";
import { createSolanaRpc } from "@solana/kit";

export const PROGRAM_ID = address("DRuMZ4yKB8XtGwXdoGYG6NmCp389mkKuS1MWu4XsSv3D");
const SYSTEM_PROGRAM = address("11111111111111111111111111111111");
const text = new TextEncoder();

function u64le(value: bigint) {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, true);
  return bytes;
}

// Anchor identifies an instruction by the first 8 bytes of sha256("global:<name>").
async function discriminator(name: string) {
  const hash = await crypto.subtle.digest("SHA-256", text.encode(`global:${name}`));
  return new Uint8Array(hash).slice(0, 8);
}

export async function findEscrow(buyer: Address, seller: Address, orderId: bigint) {
  const enc = getAddressEncoder();
  const [pda] = await getProgramDerivedAddress({
    programAddress: PROGRAM_ID,
    seeds: [text.encode("escrow"), enc.encode(buyer), enc.encode(seller), u64le(orderId)],
  });
  return pda;
}

export async function buildFundEscrowInstruction(args: {
  buyer: TransactionSigner;
  seller: Address;
  orderId: bigint;
  amount: bigint;
  deadline: bigint;
}) {
  const escrow = await findEscrow(args.buyer.address, args.seller, args.orderId);

  // 8-byte discriminator, then order_id (u64), amount (u64), deadline (i64)
  const data = new Uint8Array(32);
  data.set(await discriminator("fund_escrow"), 0);
  const view = new DataView(data.buffer);
  view.setBigUint64(8, args.orderId, true);
  view.setBigUint64(16, args.amount, true);
  view.setBigInt64(24, args.deadline, true);

  return {
    programAddress: PROGRAM_ID,
    // Same order as the FundEscrow struct in Rust
    accounts: [
      { address: args.buyer.address, role: AccountRole.WRITABLE_SIGNER, signer: args.buyer },
      { address: args.seller, role: AccountRole.READONLY },
      { address: escrow, role: AccountRole.WRITABLE },
      { address: SYSTEM_PROGRAM, role: AccountRole.READONLY },
    ],
    data,
  };
}

async function simpleInstruction(
  name: string,
  accounts: { address: Address; role: AccountRole; signer?: TransactionSigner }[],
) {
  return {
    programAddress: PROGRAM_ID,
    accounts,
    data: await discriminator(name),
  };
}

// Buyer approves: escrow pays the seller. Same account order as ReleasePayment in Rust.
export async function buildReleaseInstruction(args: {
  buyer: TransactionSigner;
  seller: Address;
  orderId: bigint;
}) {
  const escrow = await findEscrow(args.buyer.address, args.seller, args.orderId);
  return simpleInstruction("release_payment", [
    { address: args.buyer.address, role: AccountRole.READONLY_SIGNER, signer: args.buyer },
    { address: args.seller, role: AccountRole.WRITABLE },
    { address: escrow, role: AccountRole.WRITABLE },
  ]);
}

// Seller refunds the buyer. Same account order as RefundPayment in Rust.
export async function buildRefundInstruction(args: {
  caller: TransactionSigner;
  buyer: Address;
  seller: Address;
  orderId: bigint;
}) {
  const escrow = await findEscrow(args.buyer, args.seller, args.orderId);
  return simpleInstruction("refund_payment", [
    { address: args.caller.address, role: AccountRole.READONLY_SIGNER, signer: args.caller },
    { address: args.buyer, role: AccountRole.WRITABLE },
    { address: escrow, role: AccountRole.WRITABLE },
  ]);
}

export type EscrowState = "unpaid" | "funded" | "released" | "refunded";

// Reads the real state from the blockchain, so the screen never relies on our database for money.
export type EscrowInfo = { state: EscrowState; deadline: number | null };

// Reads the real state from the blockchain, so the screen never relies on our database for money.
export async function readEscrowState(
  buyer: Address,
  seller: Address,
  orderId: bigint,
): Promise<EscrowInfo> {
  const rpc = createSolanaRpc(
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "https://api.devnet.solana.com",
  );
  const escrow = await findEscrow(buyer, seller, orderId);
  const { value } = await rpc.getAccountInfo(escrow, { encoding: "base64" }).send();
  if (!value) return { state: "unpaid", deadline: null };
  const bytes = Uint8Array.from(atob(value.data[0]), (c) => c.charCodeAt(0));
  // Layout: 8 discriminator + 32 buyer + 32 seller + 8 order_id + 8 amount, then deadline (i64), then status
  const deadline = Number(new DataView(bytes.buffer).getBigInt64(88, true));
  const status = bytes[96];
  const state: EscrowState =
    status === 0 ? "funded" : status === 1 ? "released" : "refunded";
  return { state, deadline };
}