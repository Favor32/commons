export function formatSol(lamports: number | bigint) {
  return (Number(lamports) / 1_000_000_000).toLocaleString(undefined, {
    maximumFractionDigits: 4,
  });
}