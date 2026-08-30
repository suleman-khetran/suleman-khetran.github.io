export function ParkMatrixDiagram() {
  return (
    <div className="system-diagram">
      <style>{`
        .agv-route { animation: agv-travel 8s ease-in-out infinite; }
        .lora-pulse { animation: lora-pulse 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .agv-route, .lora-pulse { animation: none; }
        }
        @keyframes agv-travel {
          0%, 10% { transform: translate(0px, 0px); }
          30% { transform: translate(0px, -70px); }
          50% { transform: translate(90px, -70px); }
          70%, 85% { transform: translate(90px, 0px); }
          100% { transform: translate(0px, 0px); }
        }
        @keyframes lora-pulse {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.9; }
        }
      `}</style>
      <svg
        viewBox="0 0 460 300"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Plan view of the ParkMatrix pallet grid: self-driven pallets carry cars sideways and forwards around a fixed structural column to reach an open slot, while each unit reports over a LoRa radio link to a supervisory controller."
      >
        <title>ParkMatrix — self-driven pallet routing, plan view</title>
        <desc>
          A grid of stackable pallets viewed from above. Self-driven units carry vehicles laterally and forward
          through the puzzle grid, routing around a fixed structural column rather than requiring a column-free
          bay. Each pallet reports position and status over a LoRa radio link to a supervisory controller.
        </desc>

        {/* pallet grid */}
        {Array.from({ length: 5 }).map((_, col) =>
          Array.from({ length: 4 }).map((_, row) => {
            const x = 30 + col * 76;
            const y = 30 + row * 56;
            const isColumn = col === 2 && row === 1;
            if (isColumn) return null;
            return (
              <rect
                key={`${col}-${row}`}
                x={x}
                y={y}
                width="66"
                height="46"
                fill="none"
                stroke="hsl(var(--foreground))"
                strokeWidth="1"
                opacity="0.4"
              />
            );
          }),
        )}

        {/* structural column, fixed obstacle */}
        <rect x="182" y="86" width="66" height="46" fill="hsla(var(--foreground), 0.12)" stroke="hsl(var(--foreground))" strokeWidth="1.4" />
        <text x="187" y="113" fontFamily="var(--app-font-mono, monospace)" fontSize="7.5" fill="hsl(var(--foreground))" opacity="0.75">
          <tspan x="187" dy="0">STRUCTURAL</tspan>
          <tspan x="187" dy="9">COLUMN</tspan>
        </text>

        {/* routed path around the column, dashed */}
        <path
          d="M63 53 V 165 H 153 V 53"
          fill="none"
          stroke="hsl(var(--accent))"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          opacity="0.7"
        />

        {/* self-driven pallet + car, animated along the route */}
        <g className="agv-route">
          <rect x="42" y="38" width="42" height="30" rx="2" fill="hsl(var(--primary))" />
          <text x="48" y="57" fontFamily="var(--app-font-mono, monospace)" fontSize="7" fill="hsl(var(--primary-foreground))">AGV</text>
        </g>

        {/* another pallet occupying a slot */}
        <rect x="336" y="90" width="42" height="30" rx="2" fill="hsl(var(--primary))" opacity="0.35" />

        {/* LoRa link, from a pallet to supervisory controller */}
        <g className="lora-pulse">
          <path d="M270 30 L 350 60" stroke="hsl(var(--accent))" strokeWidth="1" strokeDasharray="2 3" fill="none" />
          <path d="M270 30 L 320 30" stroke="hsl(var(--accent))" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        </g>
        <rect x="352" y="20" width="90" height="46" fill="hsl(var(--primary))" stroke="hsl(var(--accent))" strokeWidth="1.2" />
        <text x="360" y="38" fontFamily="var(--app-font-mono, monospace)" fontSize="7.5" fontWeight="700" fill="hsl(var(--primary-foreground))">
          <tspan x="360" dy="0">SUPERVISORY</tspan>
          <tspan x="360" dy="10">CONTROLLER</tspan>
        </text>
        <text x="360" y="15" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fontWeight="700" fill="hsl(var(--accent-foreground))">LoRa link</text>

        {/* annotation about routing */}
        <text x="14" y="284" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.65">
          Multi-AGV routing works around fixed columns — no column-free bay required
        </text>
      </svg>
    </div>
  );
}
