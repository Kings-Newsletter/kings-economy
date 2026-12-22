// Marca do King's Economy: coroa com um candle e barras de gráfico, desenhada em
// currentColor para seguir o tema. O corpo do candle é sempre amarelo.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="60 100 300 228" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <circle cx="80" cy="186" r="17" />
        <circle cx="340" cy="186" r="17" />
        <path d="M196 144 Q132 166 156 238 Q148 184 198 158 Z" />
        <path d="M224 144 Q288 166 264 238 Q272 184 222 158 Z" />
        <path d="M93 189 Q140 192 157 239 Q128 210 91 201 Z" />
        <path d="M327 189 Q280 192 263 239 Q292 210 329 201 Z" />
        <path d="M71 196 L89 194 L114 284 L306 284 L331 194 L349 196 L320 296 L100 296 Z" />
        <rect x="107" y="301" width="206" height="10" rx="1" />
        <path d="M199 309 Q210 323 221 309 Z" />
        <rect x="117" y="256" width="16" height="22" />
        <rect x="138" y="253" width="16" height="25" />
        <rect x="159" y="250" width="16" height="28" />
        <rect x="180" y="246" width="16" height="32" />
        <rect x="202" y="242" width="16" height="36" />
        <rect x="224" y="246" width="16" height="32" />
        <rect x="245" y="250" width="16" height="28" />
        <rect x="266" y="253" width="16" height="25" />
        <rect x="287" y="256" width="16" height="22" />
        <rect x="207.5" y="107" width="5" height="131" />
      </g>
      <rect x="198" y="137" width="24" height="70" rx="2" fill="#F5C518" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
