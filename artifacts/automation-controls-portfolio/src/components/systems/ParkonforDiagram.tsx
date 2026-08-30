export function ParkonforDiagram() {
  return (
    <div className="system-diagram">
      <style>{`
        .bridge-slide { animation: bridge-travel 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bridge-slide { animation: none; }
        }
        @keyframes bridge-travel {
          0%, 15% { transform: translateX(0px); }
          45%, 65% { transform: translateX(118px); }
          90%, 100% { transform: translateX(0px); }
        }
      `}</style>
      <svg
        viewBox="0 0 460 320"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Side elevation of the Parkonfor 111 PT: three parking levels sit over a shallow 25 centimetre pit, and a sliding bridge moves sideways across that shallow pit to give hydraulic access to the rear row, instead of digging the much deeper pit a conventional system would need."
      >
        <title>Parkonfor 111 PT — sliding bridge over a 25 cm pit</title>
        <desc>
          Three hydraulic parking levels stacked over a corridor. A conventional rear-row system would need a
          full-depth excavated pit, shown here as a dashed outline for scale; this system instead uses a shallow
          25 cm pit and a sliding bridge that moves sideways on rails to reach across and service the rear row,
          then slides back.
        </desc>

        <line x1="20" y1="230" x2="440" y2="230" stroke="hsl(var(--foreground))" strokeWidth="1.4" opacity="0.6" />

        {/* three levels, front row */}
        {[168, 108, 48].map((y, i) => (
          <g key={y}>
            <rect x="60" y={y} width="150" height="36" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" opacity="0.55" />
            <rect x="72" y={y + 8} width="46" height="20" rx="2" fill="hsl(var(--primary))" opacity={i === 0 ? 1 : 0.35} />
          </g>
        ))}
        <text x="60" y="216" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.6">FRONT ROW · 3 LEVELS</text>

        {/* rear row, reached via bridge */}
        {[168, 108, 48].map((y) => (
          <rect key={y} x="280" y={y} width="150" height="36" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.45" />
        ))}
        <text x="330" y="216" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.6">REAR ROW</text>

        {/* shallow pit, real */}
        <rect x="60" y="230" width="370" height="14" fill="hsla(var(--accent), 0.22)" stroke="hsl(var(--accent))" strokeWidth="1.4" />
        <text x="150" y="240" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">ACTUAL PIT — 25 CM</text>

        {/* ghost of a conventional full-depth pit, drawn to the same scale for contrast */}
        <rect x="60" y="244" width="370" height="64" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="4 4" opacity="0.35" />
        <text x="150" y="282" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.55">CONVENTIONAL FULL-DEPTH PIT — NOT NEEDED</text>

        {/* sliding bridge */}
        <g className="bridge-slide">
          <rect x="118" y="176" width="92" height="10" fill="hsl(var(--accent))" />
          <text x="118" y="172" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fontWeight="700" fill="hsl(var(--accent-foreground))">SLIDING BRIDGE</text>
        </g>
        <line x1="60" y1="196" x2="430" y2="196" stroke="hsl(var(--foreground))" strokeWidth="0.8" strokeDasharray="1 5" opacity="0.4" />
        <text x="250" y="192" fontFamily="var(--app-font-mono, monospace)" fontSize="7" fill="hsl(var(--foreground))" opacity="0.5">BRIDGE RAIL — reaches rear row</text>

        {/* annotation */}
        <text x="238" y="18" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.7">
          <tspan x="238" dy="0">No column at corridor entrance</tspan>
          <tspan x="238" dy="11">Remote multi-panel doors,</tspan>
          <tspan x="238" dy="11">touch-screen operator interface</tspan>
        </text>
      </svg>
    </div>
  );
}
