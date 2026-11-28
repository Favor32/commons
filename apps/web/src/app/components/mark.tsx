export function Mark({ light = false }: { light?: boolean }) {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8" stroke={light ? "#fbf8f3" : "#3b1c7a"} strokeWidth="1.5" />
      <circle cx="18" cy="10" r="8" stroke="#e39a2d" strokeWidth="1.5" />
    </svg>
  );
}