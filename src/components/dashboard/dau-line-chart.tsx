'use client';

import { useCallback, useState } from 'react';

import { formatCompactUsers } from '@/lib/format';
import type { DauSeriesPoint } from '@/lib/scenario-generator';
import { cn } from '@/lib/utils';

type DauLineChartProps = {
  series: DauSeriesPoint[];
};

export function DauLineChart({ series }: DauLineChartProps) {
  const [hovered, setHovered] = useState<DauSeriesPoint | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (series.length < 2) return null;

  const w = 720;
  const h = 240;
  const pad = { t: 16, r: 16, b: 36, l: 52 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;

  const values = series.map((p) => p.dau);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const span = maxV - minV || 1;

  const xAt = (i: number) => pad.l + (i / (series.length - 1)) * iw;
  const yAt = (v: number) => pad.t + ih - ((v - minV) / span) * ih;

  const lineD = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(2)} ${yAt(p.dau).toFixed(2)}`)
    .join(' ');

  const lastDay = series[series.length - 1]?.day ?? 0;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * w;
      const chartX = (x - pad.l) / iw;
      const i = Math.round(chartX * (series.length - 1));
      const idx = Math.max(0, Math.min(i, series.length - 1));
      setHovered(series[idx] ?? null);
      setHoverIdx(idx);
    },
    [series],
  );

  const handleMouseLeave = useCallback(() => {
    setHovered(null);
    setHoverIdx(null);
  }, []);

  const tooltipLeft =
    hoverIdx != null ? Math.min(88, Math.max(12, (xAt(hoverIdx) / w) * 100)) : 50;

  return (
    <div className="relative w-full overflow-x-auto pt-11">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-auto w-full max-w-full cursor-crosshair text-zinc-900 dark:text-zinc-100"
        role="img"
        aria-label="Projected usage if nothing changes, 90 days"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <title>Projected usage if nothing changes, 90 days</title>
        <rect
          x={pad.l}
          y={pad.t}
          width={iw}
          height={ih}
          fill="transparent"
          aria-hidden
        />
        <text x={pad.l} y={28} className="fill-zinc-500 text-[11px] font-medium dark:fill-zinc-400">
          Projected usage
        </text>
        <line
          x1={pad.l}
          y1={pad.t + ih}
          x2={pad.l + iw}
          y2={pad.t + ih}
          className="stroke-zinc-200 dark:stroke-zinc-700"
          strokeWidth={1}
        />
        <line
          x1={pad.l}
          y1={pad.t}
          x2={pad.l}
          y2={pad.t + ih}
          className="stroke-zinc-200 dark:stroke-zinc-700"
          strokeWidth={1}
        />
        <text x={pad.l} y={h - 10} className="fill-zinc-400 text-[10px] dark:fill-zinc-500">
          Day 0
        </text>
        <text x={pad.l + iw - 28} y={h - 10} className="fill-zinc-400 text-[10px] dark:fill-zinc-500">
          Day {lastDay}
        </text>
        <text
          x={8}
          y={pad.t + ih / 2}
          className="fill-zinc-400 text-[10px] dark:fill-zinc-500"
          transform={`rotate(-90 8 ${pad.t + ih / 2})`}
        >
          Users
        </text>
        <path
          d={lineD}
          fill="none"
          className={cn(
            'transition-all duration-150 ease-out',
            'stroke-zinc-950 dark:stroke-zinc-50',
            hovered
              ? '[filter:drop-shadow(0_0_6px_rgba(0,0,0,0.18))] dark:[filter:drop-shadow(0_0_8px_rgba(255,255,255,0.18))]'
              : 'opacity-90',
          )}
          strokeWidth={hovered ? 2.5 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {hovered && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-md border border-zinc-200/80 bg-white px-3 py-2 text-center shadow-md dark:border-zinc-600/80 dark:bg-zinc-800 dark:shadow-zinc-950/40"
          style={{ left: `${tooltipLeft}%`, transform: 'translate(-50%, 0)' }}
        >
          <p className="text-[12px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            Day {hovered.day}
          </p>
          <p className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
            {formatCompactUsers(hovered.dau)} DAU
          </p>
        </div>
      )}
    </div>
  );
}
