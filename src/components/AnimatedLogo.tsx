const LETTERS = 'HAWALEINA'.split('');
const ACCENT_INDICES = new Set([3, 4, 5, 6]); // "LEIN" highlighted in terracotta

export function AnimatedLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="splash-pin mb-4">
        <svg
          width={compact ? 64 : 96}
          height={compact ? 64 : 96}
          viewBox="0 0 96 96"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="48" cy="48" r="44" fill="#EFE2CC" />
          <path
            d="M18 68 C32 54, 42 74, 60 56 C69 47, 74 44, 79 44"
            stroke="#C0703A"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <path
            d="M48 18 C36.95 18 28 26.95 28 38 C28 52.5 48 70 48 70 C48 70 68 52.5 68 38 C68 26.95 59.05 18 48 18 Z"
            fill="#8B5E3C"
          />
          <circle cx="48" cy="38" r="8" fill="#FAF5EA" />
        </svg>
      </div>

      <div
        aria-label="HAWALEINA"
        className={`flex items-center justify-center font-extrabold tracking-widest ${
          compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl'
        }`}
      >
        {LETTERS.map((letter, idx) => (
          <span
            key={`${letter}-${idx}`}
            className="splash-letter"
            style={{
              color: ACCENT_INDICES.has(idx) ? '#C0703A' : '#4A3426',
              animationDelay: `${120 + idx * 80}ms`,
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      <p className="splash-tagline mt-2.5 text-base sm:text-lg font-medium text-[#6B5B4B]">
        Everything Around Your Campus
      </p>
    </div>
  );
}
