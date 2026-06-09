// The brand mark: a focus frame bracketing an aperture — "a lens on the page".
export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M4 10V4h6M28 10V4h-6M4 22v6h6M28 22v6h-6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />
    </svg>
  );
}
