import React, { useState } from "react";

export default function ReconciliationChart() {
  const [chartTimeline, setChartTimeline] = useState<"weekly" | "monthly">(
    "monthly",
  );
  const [activeTooltipIndex, setActiveTooltipIndex] = useState<number | null>(
    null,
  );

  const weeklyDataPoints = [
    { label: "Mon", val: 120000, detail: "₦120K" },
    { label: "Tue", val: 80000, detail: "₦80K" },
    { label: "Wed", val: 190000, detail: "₦190K" },
    { label: "Thu", val: 140000, detail: "₦140K" },
    { label: "Fri", val: 260000, detail: "₦260K" },
    { label: "Sat", val: 180000, detail: "₦180K" },
    { label: "Sun", val: 340000, detail: "₦340K" },
  ];

  const monthlyDataPoints = [
    { label: "Jan", val: 1800000, detail: "₦1.8M" },
    { label: "Feb", val: 2400000, detail: "₦2.4M" },
    { label: "Mar", val: 1600000, detail: "₦1.6M" },
    { label: "Apr", val: 3100000, detail: "₦3.1M" },
    { label: "May", val: 2800000, detail: "₦2.8M" },
    { label: "Jun", val: 4200000, detail: "₦4.2M" },
    { label: "Jul", val: 3900000, detail: "₦3.9M" },
  ];

  const currentChartPoints =
    chartTimeline === "weekly" ? weeklyDataPoints : monthlyDataPoints;

  const chartHeight = 220;
  const chartWidth = 550;
  const paddingX = 40;
  const paddingY = 30;

  const pointsCount = currentChartPoints.length;
  const segmentWidth =
    pointsCount > 1 ? (chartWidth - paddingX * 2) / (pointsCount - 1) : 0;
  const maxVal =
    pointsCount > 0 ? Math.max(...currentChartPoints.map((p) => p.val)) : 100;
  const minVal =
    pointsCount > 0
      ? Math.min(...currentChartPoints.map((p) => p.val)) * 0.8
      : 0;
  const range = maxVal - minVal || 1;

  // Map values to SVG coordinates
  const coords = currentChartPoints.map((p, index) => {
    const x = paddingX + index * segmentWidth;
    const y =
      chartHeight -
      paddingY -
      ((p.val - minVal) / range) * (chartHeight - paddingY * 2);
    return { x, y, label: p.label, detail: p.detail };
  });

  // Construct curved path
  let pathD = "";
  if (coords.length > 0) {
    pathD = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const cpX1 = coords[i].x + segmentWidth / 2;
      const cpY1 = coords[i].y;
      const cpX2 = coords[i + 1].x - segmentWidth / 2;
      const cpY2 = coords[i + 1].y;
      pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${coords[i + 1].x} ${coords[i + 1].y}`;
    }
  }

  // Construct area path (closing the bottom)
  const areaD =
    coords.length > 0
      ? `${pathD} L ${coords[coords.length - 1].x} ${chartHeight - paddingY} L ${coords[0].x} ${chartHeight - paddingY} Z`
      : "";

  return (
    <section className="card-panel p-5 space-y-4 animate-fade-in-up delay-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-sm font-bold uppercase text-text-primary tracking-wider">
            Reconciliation Statistics
          </h2>
          <p className="text-[10px] text-text-secondary">
            Tracking monthly and weekly incoming ledger settlements.
          </p>
        </div>
        <div className="flex bg-background-custom p-0.5 rounded border border-border-custom text-[10px] font-bold">
          <button
            onClick={() => {
              setChartTimeline("weekly");
              setActiveTooltipIndex(null);
            }}
            className={`px-3 py-1 rounded transition-colors ${
              chartTimeline === "weekly"
                ? "bg-brand text-background-custom"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => {
              setChartTimeline("monthly");
              setActiveTooltipIndex(null);
            }}
            className={`px-3 py-1 rounded transition-colors ${
              chartTimeline === "monthly"
                ? "bg-brand text-background-custom"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Spline Area Chart Representation */}
      <div className="relative flex justify-center py-2 bg-background-custom/30 rounded-lg border border-border-custom/50 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-auto max-w-xl overflow-visible"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Y Axis Grid lines */}
          {[0, 1, 2, 3].map((v) => {
            const y = paddingY + (v * (chartHeight - paddingY * 2)) / 3;
            return (
              <line
                key={v}
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="#222A35"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            );
          })}

          {/* The Spline area gradient */}
          {areaD && (
            <path
              d={areaD}
              fill="url(#chartGradient)"
              className="transition-all duration-500 ease-in-out"
            />
          )}

          {/* The Spline Line */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="#10B981"
              strokeWidth="3.5"
              className="animate-draw-path transition-all duration-500 ease-in-out"
            />
          )}

          {/* Coordinate Dots & Hover Triggers */}
          {coords.map((c, idx) => (
            <g key={idx} className="group/dot cursor-pointer">
              {/* Outer hover ring */}
              <circle
                cx={c.x}
                cy={c.y}
                r="10"
                className="fill-brand/20 opacity-0 group-hover/dot:opacity-100 transition-opacity"
                onMouseEnter={() => setActiveTooltipIndex(idx)}
                onMouseLeave={() => setActiveTooltipIndex(null)}
              />
              {/* Inner core dot */}
              <circle
                cx={c.x}
                cy={c.y}
                r="4.5"
                className="fill-background-custom stroke-brand stroke-[2.5]"
              />
            </g>
          ))}

          {/* X Axis Labels */}
          {coords.map((c, idx) => (
            <text
              key={idx}
              x={c.x}
              y={chartHeight - 8}
              textAnchor="middle"
              className="fill-text-secondary font-bold text-[9px] uppercase tracking-wider"
            >
              {c.label}
            </text>
          ))}
        </svg>

        {/* Floating Tooltip Box */}
        {activeTooltipIndex !== null && coords[activeTooltipIndex] && (
          <div
            style={
              {
                "--tooltip-x": `${coords[activeTooltipIndex].x - 65}px`,
                "--tooltip-y": `${coords[activeTooltipIndex].y - 48}px`,
              } as React.CSSProperties
            }
            className="reconciliation-tooltip"
          >
            <p className="text-[9px] text-text-secondary uppercase font-bold tracking-wider">
              Settled
            </p>
            <p className="text-xs font-black text-brand">
              {coords[activeTooltipIndex].detail}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
