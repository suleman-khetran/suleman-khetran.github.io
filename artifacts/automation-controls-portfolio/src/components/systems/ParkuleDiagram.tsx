export function ParkuleDiagram() {
  return (
    <div className="system-diagram">
      <style>{`
        .parkule-car { animation: parkule-travel 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .parkule-car { animation: none; }
        }
        @keyframes parkule-travel {
          0%, 8% { transform: translate(0px, 0px); }
          28%, 40% { transform: translate(0px, -132px); }
          60%, 72% { transform: translate(150px, -132px); }
          92%, 100% { transform: translate(0px, 0px); }
        }
      `}</style>
      <svg
        viewBox="0 0 460 300"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Cross-section of the Parkule automated tower: a car enters a ground-level room with no driver inside, a lift raises it through the shaft, and a horizontal shuttle carries it sideways onto a storage bay on an upper level."
      >
        <title>Parkule — fully automated parking tower, cross-section</title>
        <desc>
          A vehicle enters an entry-exit room at ground level. A vertical lift raises the pallet through a shaft
          alongside three storage levels. A horizontal shuttle then moves the pallet sideways into an empty bay.
          The SICK LMS111 safety scanner watches the entry room; the S7-1200 / FLEX 5000 controllers sequence the
          lift, shuttle and bay locks; the drive runs the lift axis at 87 Hz.
        </desc>

        <g stroke="hsl(var(--foreground))" strokeWidth="1.2" fill="none" opacity="0.55">
          <rect x="18" y="14" width="424" height="270" />
          <line x1="18" y1="104" x2="442" y2="104" />
          <line x1="18" y1="194" x2="442" y2="194" />
        </g>

        {/* level labels */}
        <text x="26" y="30" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.6">LEVEL 3</text>
        <text x="26" y="120" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.6">LEVEL 2</text>
        <text x="26" y="210" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.6">LEVEL 1</text>

        {/* storage bays, right side */}
        {[26, 116, 206].map((y) => (
          <rect key={y} x="300" y={y} width="120" height="60" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
        ))}
        <text x="330" y="286" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.55">STORAGE BAYS</text>

        {/* lift shaft, entry-exit room sits at its base */}
        <rect x="76" y="20" width="80" height="258" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.4" />
        <line x1="76" y1="230" x2="156" y2="230" stroke="hsl(var(--accent))" strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
        <text x="80" y="36" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--accent))">LIFT SHAFT</text>
        <text x="80" y="242" fontFamily="var(--app-font-mono, monospace)" fontSize="7.5" fontWeight="700" fill="hsl(var(--accent-foreground))">ENTRY-EXIT ROOM</text>

        {/* car + pallet, animated */}
        <g className="parkule-car">
          <rect x="90" y="250" width="52" height="20" rx="2" fill="hsl(var(--primary))" />
          <text x="99" y="263" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--primary-foreground))">CAR</text>
        </g>

        {/* shuttle rail at level 2 */}
        <line x1="156" y1="146" x2="300" y2="146" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
        <text x="200" y="140" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))" opacity="0.6">SHUTTLE TRAVEL</text>

        {/* safety scanner annotation, leader line to entry room */}
        <circle cx="90" cy="234" r="3" fill="hsl(var(--accent))" />
        <line x1="90" y1="234" x2="40" y2="200" stroke="hsl(var(--foreground))" strokeWidth="0.8" opacity="0.6" />
        <text x="0" y="196" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))">
          <tspan x="0" dy="0">SICK LMS111</tspan>
          <tspan x="0" dy="10">LiDAR safety scan</tspan>
        </text>

        {/* controller annotation, leader line to lift shaft */}
        <circle cx="116" cy="60" r="3" fill="hsl(var(--accent))" />
        <line x1="116" y1="60" x2="180" y2="34" stroke="hsl(var(--foreground))" strokeWidth="0.8" opacity="0.6" />
        <text x="182" y="20" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))">
          <tspan x="182" dy="0">S7-1200 / TIA Portal</tspan>
          <tspan x="182" dy="10">FLEX 5000 / RSLogix 5000</tspan>
        </text>

        {/* 87Hz drive annotation, leader line to shaft middle */}
        <circle cx="156" cy="150" r="3" fill="hsl(var(--accent))" />
        <line x1="156" y1="150" x2="220" y2="176" stroke="hsl(var(--foreground))" strokeWidth="0.8" opacity="0.6" />
        <text x="222" y="192" fontFamily="var(--app-font-mono, monospace)" fontSize="8" fill="hsl(var(--foreground))">
          <tspan x="222" dy="0">Lift axis @ 87 Hz</tspan>
          <tspan x="222" dy="10">≈73% more power,</tspan>
          <tspan x="222" dy="10">same motor frame</tspan>
        </text>
      </svg>
    </div>
  );
}
