export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="shrink-0 text-[#ededed]"
      >
        <rect
          x="2.25"
          y="2.25"
          width="15.5"
          height="15.5"
          rx="3.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M10 2.25V6.5M10 13.5V17.75M2.25 10H6.5M13.5 10H17.75" stroke="currentColor" strokeWidth="1.5" />
        <rect x="8.25" y="8.25" width="3.5" height="3.5" rx="0.75" fill="#38bdf8" />
      </svg>
      <span className="text-[16px] font-semibold tracking-[-0.01em] text-[#ededed]">
        GeoDetect AI
      </span>
    </span>
  );
}
