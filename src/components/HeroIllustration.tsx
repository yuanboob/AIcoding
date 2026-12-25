export function HeroIllustration() {
  return (
    <div
      className="relative w-64 sm:w-72 h-36 sm:h-40 select-none shrink-0"
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 170" className="w-full h-full drop-shadow-lg" fill="none">
        <defs>
          <linearGradient id="alvc-laptop-screen" x1="25" y1="25" x2="175" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="alvc-robot-body" x1="210" y1="20" x2="295" y2="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="alvc-glow-cyan" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        <circle cx="155" cy="88" r="68" fill="#3b82f6" fillOpacity="0.14" />
        <circle cx="248" cy="85" r="54" fill="#06b6d4" fillOpacity="0.15" />

        <circle cx="24" cy="40" r="3" fill="#38bdf8" opacity="0.8" />
        <circle cx="195" cy="24" r="2.5" fill="#818cf8" opacity="0.9" />
        <circle cx="305" cy="36" r="3" fill="#10b981" opacity="0.8" />

        {/* Laptop screen */}
        <rect x="34" y="28" width="144" height="94" rx="10" fill="#0f172a" stroke="#60a5fa" strokeWidth="2" />
        <rect x="40" y="34" width="132" height="82" rx="6" fill="url(#alvc-laptop-screen)" />

        <line x1="48" y1="54" x2="78" y2="54" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <line x1="48" y1="64" x2="70" y2="64" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <line x1="48" y1="74" x2="76" y2="74" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        <rect x="85" y="52" width="44" height="44" rx="10" fill="#0f172a" fillOpacity="0.48" stroke="#67e8f9" strokeWidth="2" />
        <text
          x="107"
          y="81"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="19"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          AI
        </text>
        <path
          d="M138 64 L162 64 M138 74 L158 74 M138 84 L152 84"
          stroke="#bae6fd"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Laptop base */}
        <path d="M22 124 L190 124 L178 138 L34 138 Z" fill="#64748b" />
        <rect x="88" y="127" width="36" height="4" rx="2" fill="#e2e8f0" opacity="0.85" />

        {/* Assistant robot antenna */}
        <line x1="252" y1="26" x2="252" y2="14" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
        <circle cx="252" cy="12" r="5" fill="#38bdf8" />

        {/* Head */}
        <rect x="212" y="26" width="80" height="58" rx="22" fill="url(#alvc-robot-body)" stroke="#93c5fd" strokeWidth="1.5" />
        <rect x="223" y="38" width="58" height="34" rx="12" fill="#0f172a" />
        <ellipse cx="240" cy="54" rx="6.5" ry="7.5" fill="#38bdf8" />
        <ellipse cx="264" cy="54" rx="6.5" ry="7.5" fill="#38bdf8" />
        <circle cx="242" cy="51" r="2" fill="#ffffff" />
        <circle cx="266" cy="51" r="2" fill="#ffffff" />
        <path d="M245 64 Q252 69 259 64" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" fill="none" />

        {/* Body */}
        <rect x="220" y="90" width="64" height="54" rx="20" fill="url(#alvc-robot-body)" stroke="#93c5fd" strokeWidth="1.5" />
        <circle cx="252" cy="116" r="13" fill="url(#alvc-glow-cyan)" opacity="0.22" stroke="#38bdf8" strokeWidth="1.5" />
        <text
          x="252"
          y="120"
          textAnchor="middle"
          fill="#1d4ed8"
          fontSize="10"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          AI
        </text>

        {/* Arms */}
        <path d="M220 104 Q198 100 188 86" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="186" cy="84" r="6" fill="#38bdf8" />
        <path d="M284 104 Q300 112 296 128" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="296" cy="130" r="5.5" fill="#60a5fa" />
      </svg>
    </div>
  );
}
