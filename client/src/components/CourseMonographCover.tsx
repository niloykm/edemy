import React from 'react';

export interface CourseMonographCoverProps {
  slug: string;
  title: string;
  category: string;
  catalogCode?: string;
  level?: string;
  duration?: string;
  aspectRatio?: '16/10' | '16/9' | '4/3';
  compact?: boolean;
  className?: string;
}

/**
 * Deterministic FNV-1a 32-bit string hash for zero-network, hydration-safe
 * monograph geometry generation.
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function renderMonographGeometry(hash: number) {
  const motif = hash % 5;
  const cx = 360 + (hash % 180);
  const cy = 120 + ((hash >> 4) % 150);
  const accentColor = hash % 2 === 0 ? 'var(--accent)' : 'var(--signal)';
  const secondaryColor = hash % 2 === 0 ? 'var(--signal)' : 'var(--accent)';

  switch (motif) {
    case 0:
      // Isometric concentric arcs
      return (
        <g fill="none">
          {[56, 108, 160, 212, 264].map((r, idx) => (
            <circle
              key={r}
              cx={cx}
              cy={cy}
              r={r}
              stroke={idx === 2 ? accentColor : 'var(--border-subtle)'}
              strokeOpacity={idx === 2 ? 0.5 : 0.9}
              strokeWidth={idx === 2 ? 1.25 : 0.85}
              strokeDasharray={idx % 2 === 1 ? '4 6' : undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line
            x1="0"
            y1={cy}
            x2="640"
            y2={cy}
            stroke="var(--border-subtle)"
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={cx}
            y1="0"
            x2={cx}
            y2="400"
            stroke="var(--border-subtle)"
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={cx} cy={cy} r="4" fill={accentColor} fillOpacity="0.85" />
        </g>
      );

    case 1:
      // Golden-section architectural grid
      return (
        <g fill="none">
          {[80, 160, 240, 320, 400, 480, 560].map((x) => (
            <line
              key={`vx-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="400"
              stroke="var(--border-subtle)"
              strokeOpacity="0.65"
              strokeWidth="0.75"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[80, 160, 240, 320].map((y) => (
            <line
              key={`hy-${y}`}
              x1="0"
              y1={y}
              x2="640"
              y2={y}
              stroke="var(--border-subtle)"
              strokeOpacity="0.65"
              strokeWidth="0.75"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <rect
            x="320"
            y="80"
            width="240"
            height="240"
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M320 320 A240 240 0 0 1 560 80"
            stroke={accentColor}
            strokeOpacity="0.55"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="400"
            y="160"
            width="80"
            height="80"
            stroke={secondaryColor}
            strokeOpacity="0.45"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      );

    case 2:
      // Topographic strata lines
      return (
        <g fill="none">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const baseY = 120 + i * 38;
            const amp = 18 + ((hash >> i) % 24);
            const shift = ((hash >> (i + 2)) % 60) - 30;
            return (
              <path
                key={`topo-${i}`}
                d={`M-20 ${baseY} C ${140 + shift} ${baseY - amp}, ${320 - shift} ${baseY + amp}, ${480 + shift} ${baseY - amp * 0.6} S 640 ${baseY + amp * 0.4}, 660 ${baseY}`}
                stroke={i === 3 ? accentColor : 'var(--border-subtle)'}
                strokeOpacity={i === 3 ? 0.55 : 0.9}
                strokeWidth={i === 3 ? 1.3 : 0.85}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>
      );

    case 3:
      // Swiss modular matrix
      return (
        <g fill="none">
          {Array.from({ length: 6 }).map((_, col) =>
            Array.from({ length: 4 }).map((__, row) => {
              const bit = (hash >> ((col * 4 + row) % 24)) & 3;
              const x = 310 + col * 52;
              const y = 78 + row * 58;
              return (
                <g key={`m-${col}-${row}`}>
                  <rect
                    x={x}
                    y={y}
                    width="36"
                    height="36"
                    stroke="var(--border-subtle)"
                    strokeOpacity="0.8"
                    strokeWidth="0.75"
                    vectorEffect="non-scaling-stroke"
                  />
                  {bit === 1 && (
                    <line
                      x1={x}
                      y1={y + 36}
                      x2={x + 36}
                      y2={y}
                      stroke={accentColor}
                      strokeOpacity="0.5"
                      strokeWidth="1.15"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                  {bit === 2 && (
                    <circle
                      cx={x + 18}
                      cy={y + 18}
                      r="7"
                      stroke={secondaryColor}
                      strokeOpacity="0.5"
                      strokeWidth="1.1"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </g>
              );
            })
          )}
        </g>
      );

    default:
      // Vernier astrolabe & radial ticks
      return (
        <g fill="none">
          <circle
            cx="490"
            cy="200"
            r="148"
            stroke="var(--border-subtle)"
            strokeWidth="0.9"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="490"
            cy="200"
            r="112"
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1.15"
            strokeDasharray="6 6"
            vectorEffect="non-scaling-stroke"
          />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * Math.PI) / 6;
            const x1 = 490 + Math.cos(angle) * 124;
            const y1 = 200 + Math.sin(angle) * 124;
            const x2 = 490 + Math.cos(angle) * 156;
            const y2 = 200 + Math.sin(angle) * 156;
            return (
              <line
                key={`tick-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 3 === 0 ? accentColor : 'var(--text-muted)'}
                strokeOpacity={i % 3 === 0 ? 0.65 : 0.3}
                strokeWidth="0.9"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          <line
            x1="0"
            y1="200"
            x2="640"
            y2="200"
            stroke="var(--border-subtle)"
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx="490" cy="200" r="3.5" fill={secondaryColor} fillOpacity="0.85" />
        </g>
      );
  }
}

const ASPECT_CLASSES: Record<NonNullable<CourseMonographCoverProps['aspectRatio']>, string> = {
  '16/10': 'aspect-[16/10]',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
};

export default function CourseMonographCover({
  slug,
  title,
  category,
  catalogCode,
  level,
  duration,
  aspectRatio = '16/10',
  compact = false,
  className = '',
}: CourseMonographCoverProps) {
  const hash = hashString(`${slug}:${category}`);
  const resolvedCode = catalogCode || `ND-${101 + (hash % 899)}`;
  const edition = `ED. 0${(hash % 9) + 1}`;
  const aspectClass = ASPECT_CLASSES[aspectRatio];

  return (
    <div
      data-monograph-code={resolvedCode}
      className={`relative w-full ${aspectClass} overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] select-none ${className}`}
    >
      {/* Seeded architectural line plate */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <rect width="640" height="400" fill="var(--bg-surface)" />
        {renderMonographGeometry(hash)}
      </svg>

      {/* Hairline monograph typography overlay */}
      <div
        className={`relative z-10 h-full w-full flex flex-col justify-between ${
          compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
        }`}
      >
        {/* Top index bar */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="w-2 h-2 flex-shrink-0 bg-[var(--accent)]"
            />
            <span className="font-mono text-[11px] sm:text-xs font-medium tabular-nums tracking-[0.04em] text-[var(--text-primary)] whitespace-nowrap">
              {resolvedCode}
            </span>
          </div>
          <span className="font-sans text-[11px] sm:text-xs font-medium text-[var(--text-muted)] truncate">
            {category}
          </span>
        </div>

        {/* Center editorial plate title */}
        <div className={compact ? 'py-1.5 max-w-[90%]' : 'py-2 max-w-[88%]'}>
          <div
            className={`font-display italic font-medium text-[var(--text-primary)] tracking-[-0.02em] leading-[1.16] line-clamp-2 ${
              compact
                ? 'text-lg sm:text-xl'
                : 'text-xl sm:text-2xl'
            }`}
          >
            {title}
          </div>
        </div>

        {/* Bottom colophon bar */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <span className="font-sans text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
            {level ? `${level} monograph` : 'Ndemy monograph'}
          </span>
          <span className="font-mono text-[11px] sm:text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
            {duration || edition}
          </span>
        </div>
      </div>
    </div>
  );
}
