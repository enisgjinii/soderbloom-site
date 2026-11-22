import { SERIES } from "@/data/catalog";
import { describeLayout, resolveLayout } from "@/lib/dock/layout";
import type { DockConfig, ResolvedLayout } from "@/lib/dock/types";

/**
 * Static SVG plan view of a configuration. Used as the no-WebGL fallback, on the quote page and in
 * print/PDF-adjacent views. Derived from the same resolved layout as the 3D scene.
 */
export function PlanView({
  config,
  layout: given,
  selectedId,
  onSelect,
  className,
  label = true,
}: {
  config: DockConfig;
  layout?: ResolvedLayout;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  label?: boolean;
}) {
  const layout = given ?? resolveLayout(config);
  const deck = SERIES[config.series].deckColors.find((c) => c.id === config.color)?.hex ?? "#c0904f";
  const b = layout.bounds;
  const m = 3;
  const x0 = Math.min(b.x0, -2) - m;
  const x1 = b.x1 + m;
  const z0 = b.z0 - m;
  const z1 = b.z1 + m;
  const w = x1 - x0;
  const h = z1 - z0;
  const dims = describeLayout(layout);
  const pts = (poly: [number, number][]) => poly.map(([x, z]) => `${x},${z}`).join(" ");

  return (
    <svg
      viewBox={`${x0} ${z0} ${w} ${h}`}
      className={className}
      role="img"
      aria-label={`Plan view of a ${dims.totalLengthFt} ft by ${dims.widthFt} ft dock layout`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="plan-grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M4 0H0V4" fill="none" stroke="#9fb4bd" strokeWidth="0.06" />
        </pattern>
        <pattern id="plan-shore" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="1.2" stroke="#a89c78" strokeWidth="0.18" />
        </pattern>
      </defs>
      <rect x={x0} y={z0} width={w} height={h} fill="#eef4f6" />
      <rect x={x0} y={z0} width={w} height={h} fill="url(#plan-grid)" />
      <rect x={x0} y={z0} width={Math.max(0, -x0)} height={h} fill="#e6dfc9" />
      <rect x={x0} y={z0} width={Math.max(0, -x0)} height={h} fill="url(#plan-shore)" />
      <line x1={0} y1={z0} x2={0} y2={z1} stroke="#6e6648" strokeWidth={0.16} />
      {label && (
        <text x={x0 + 0.6} y={z0 + 1.7} fontSize={1.25} fill="#5b5338" fontWeight={700} letterSpacing={0.15}>
          SHORE
        </text>
      )}
      {layout.parts.map((p) => (
        <polygon
          key={p.id}
          points={pts(p.poly)}
          fill={p.kind === "ramp" ? "#b9bec1" : deck}
          stroke={selectedId === p.id ? "#037fbb" : "#2f3b44"}
          strokeWidth={selectedId === p.id ? 0.3 : 0.12}
          onClick={onSelect ? () => onSelect(p.id) : undefined}
          style={onSelect ? { cursor: "pointer" } : undefined}
        />
      ))}
      {layout.accessories.map((a) => (
        <rect
          key={a.acc.id}
          x={a.bbox.x0}
          y={a.bbox.z0}
          width={a.bbox.x1 - a.bbox.x0}
          height={a.bbox.z1 - a.bbox.z0}
          rx={0.15}
          fill={a.inside ? "#8f959a" : "#e8edf0"}
          stroke={selectedId === a.acc.id ? "#037fbb" : "#3b4852"}
          strokeWidth={selectedId === a.acc.id ? 0.26 : 0.1}
          onClick={onSelect ? () => onSelect(a.acc.id) : undefined}
        />
      ))}
      {label &&
        layout.parts
          .filter((p) => p.kind !== "wedge")
          .map((p) => {
            const cx = p.origin[0] + (p.dir[0] * p.len) / 2;
            const cz = p.origin[1] + (p.dir[1] * p.len) / 2;
            return (
              <text key={`t${p.id}`} x={cx} y={cz} fontSize={1.15} textAnchor="middle" dominantBaseline="central" fill="#101e25" fontWeight={700} style={{ paintOrder: "stroke" }} stroke="#ffffff99" strokeWidth={0.35}>
                {p.kind === "sundeck" ? "8×8" : `${p.len}′`}
              </text>
            );
          })}
    </svg>
  );
}
