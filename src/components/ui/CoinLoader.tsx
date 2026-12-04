import React from 'react';

/** Coroa da King's Economy: a mesma coroa da família, com colunas de indicador e o candle da B3. */
const CROWN = 'M517.2,747.8C520.3,746.4 524.8,743.3 527.3,741.1L531.7,737.0L638.4,737.0L745.1,737.0L744.8,723.2L744.5,709.5L639.5,709.2C566.8,709.1 532.9,709.3 529.2,710.1C526.0,710.7 522.2,712.5 519.5,714.5C511.7,720.5 507.2,722.3 500.0,722.3C492.7,722.3 487.8,720.5 482.8,716.1C481.0,714.6 477.9,712.4 476.0,711.4C472.6,709.6 468.5,709.5 364.0,709.5L255.5,709.5L255.2,723.2L254.9,737.0L361.8,737.0L468.6,737.0L471.6,740.1C479.0,747.9 488.0,751.1 501.5,750.7C509.8,750.5 512.5,750.0 517.2,747.8ZM511.1,705.5C513.2,704.1 515.0,702.5 515.0,702.0C515.0,701.4 509.0,701.0 499.2,701.0L483.5,701.1L487.0,704.1C488.9,705.7 491.9,707.5 493.5,708.0C498.5,709.6 506.8,708.4 511.1,705.5ZM258.8,573.2C258.6,572.8 247.9,551.3 235.0,525.6C217.2,490.1 211.9,478.6 213.0,478.2C215.3,477.4 223.8,469.0 226.0,465.4C228.6,461.3 231.9,460.5 240.1,462.0C260.0,465.6 284.2,481.3 310.5,507.7C320.8,518.1 321.9,518.9 328.5,521.0C342.1,525.4 356.7,533.9 366.7,543.3C369.7,546.1 372.1,547.7 372.5,547.1C373.3,545.8 363.8,531.0 356.0,521.5C352.8,517.6 345.0,509.4 338.6,503.2C311.7,477.4 283.3,462.0 243.9,452.0C232.6,449.2 232.5,449.1 232.7,446.3C233.0,440.9 231.0,430.0 228.7,424.8C225.2,417.1 217.4,409.0 209.4,404.9C202.9,401.6 202.2,401.5 191.6,401.5C177.7,401.6 171.6,403.7 163.1,411.5C136.8,435.9 149.8,477.8 185.5,484.1C189.3,484.8 192.6,485.4 192.7,485.5C193.0,485.6 201.5,513.1 211.0,544.5C215.4,559.4 219.3,572.1 219.5,572.8C219.8,573.7 224.8,574.0 239.6,574.0C250.3,574.0 259.0,573.6 258.8,573.2ZM792.1,534.5C798.7,513.0 804.7,493.2 805.5,490.4L807.1,485.2L814.2,484.2C849.4,478.9 863.4,436.8 837.9,412.5C829.6,404.6 822.9,401.8 811.0,401.2C803.1,400.9 800.6,401.2 795.9,402.9C787.8,406.0 781.7,410.4 776.5,416.8C770.9,423.8 768.8,430.1 768.0,440.8L767.5,449.2L754.5,452.5C736.6,457.0 725.6,461.1 711.5,468.4C679.5,484.9 653.2,507.6 634.9,534.8C626.9,546.8 625.9,550.2 632.2,544.3C643.0,534.4 657.2,526.1 671.3,521.4C679.2,518.8 680.0,518.2 690.5,507.9C696.5,502.0 704.4,494.6 708.0,491.5C716.9,483.7 735.0,471.8 744.3,467.5C757.6,461.4 772.2,459.8 773.6,464.3C773.9,465.4 777.3,469.3 781.0,473.0L787.8,479.7L764.4,526.5C751.5,552.2 741.0,573.4 741.0,573.6C741.0,573.9 749.8,573.9 760.6,573.8L780.2,573.5L792.1,534.5ZM380.5,530.2C376.3,519.2 374.7,492.7 377.5,477.3C385.6,431.5 414.6,391.0 460.2,361.7L468.9,356.1L468.3,343.3C468.0,336.3 467.7,330.4 467.6,330.4C467.2,329.9 427.5,354.6 420.8,359.5C410.7,366.9 390.1,387.1 383.3,396.3C372.0,411.8 363.0,429.5 358.7,445.0C357.0,451.1 356.6,455.5 356.6,468.0C356.6,484.7 357.4,489.2 363.1,504.1C367.4,515.1 377.7,532.0 380.3,532.0C380.8,532.0 380.9,531.2 380.5,530.2ZM624.9,524.9C638.5,504.7 645.5,479.6 643.1,459.0C638.8,422.1 612.1,382.4 573.5,355.5C568.5,352.1 558.4,345.7 551.0,341.3L537.5,333.4L538.0,346.8L538.5,360.3L541.4,362.4C564.0,378.6 575.4,388.8 585.8,401.8C607.0,428.4 618.8,455.9 622.1,485.8C623.7,500.3 622.1,518.5 618.4,530.3C617.2,534.2 620.5,531.4 624.9,524.9Z';
const FRAME = 'M219,572 L252,690 L748,690 L781,572 L750,572 L722,667 L278,667 L250,572 Z';
/** Colunas do gráfico na base da coroa: [x, altura], mais altas no centro. */
const COLUMNS = [[280,44],[330,52],[380,60],[430,68],[480,76],[530,68],[580,60],[630,52],[680,44]] as const;

function Crown() {
  return (
    <svg viewBox="120 230 760 530" aria-hidden="true" focusable="false">
      <path d={CROWN} fill="currentColor" fillRule="evenodd" />
      <path d={FRAME} fill="currentColor" />
      {COLUMNS.map(([x, h]) => (
        <rect key={x} x={x} y={655 - h} width="40" height={h} rx="3" fill="currentColor" />
      ))}
      <path d="M500,262 V560" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
      <rect x="472" y="330" width="56" height="160" rx="7" fill="#ffe58a" stroke="currentColor" strokeWidth="10" />
    </svg>
  );
}

/** Espessura da moeda: discos empilhados atrás da face. */
const EDGE = Array.from({ length: 8 }, (_, i) => +((i + 1) * 0.035).toFixed(3));

/**
 * Cara ou coroa: a moeda despenca girando em 3D (R$ de um lado, a coroa do outro),
 * quica, balança e assenta deitada com a coroa para cima. Ciclo de 2,8 s, só CSS
 * (index.css, .coin-loader). Com "reduzir movimento", a moeda fica parada de frente.
 *
 * `size` é a largura do palco em px (a altura é ~1,23×).
 */
export const CoinLoader: React.FC<{ size?: number; label?: string; caption?: string; className?: string }> = ({
  size = 96,
  label,
  caption,
  className = '',
}) => (
  <span className={`coin-loader ${className}`} role={label || caption ? 'status' : undefined}>
    <span className="coin-loader-stage" style={{ fontSize: `${size / 6}px` }} aria-hidden="true">
      <span className="coin-loader-shadow" />
      <span className="coin-loader-coin">
        <span className="coin-loader-face" style={{ transform: 'translateZ(0)' }}>
          <Crown />
        </span>
        {EDGE.map((z) => (
          <span key={z} className="coin-loader-edge" style={{ transform: `translateZ(-${z}em)` }} />
        ))}
        <span className="coin-loader-face" style={{ transform: 'translateZ(-0.315em) rotateX(180deg)' }}>
          <span className="coin-loader-real">R$</span>
        </span>
      </span>
    </span>
    {caption && <span className="coin-loader-caption">{caption}</span>}
    {label && <span className="sr-only">{label}</span>}
  </span>
);
