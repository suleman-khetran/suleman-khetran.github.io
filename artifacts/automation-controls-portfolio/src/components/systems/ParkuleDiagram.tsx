export function ParkuleDiagram() {
  return (
    <div className="system-diagram flex flex-col gap-3">
      <style>{`
        .pu-car { animation: pu-car-cycle 10s ease-in-out infinite; }
        .pu-driver { animation: pu-driver-cycle 10s ease-in-out infinite; }
        @keyframes pu-car-cycle {
          0%, 10% { transform: translate(0px, 0px); opacity: 1; }
          38%, 50% { transform: translate(0px, -92px); opacity: 1; }
          72%, 84% { transform: translate(118px, -92px); opacity: 1; }
          92% { transform: translate(118px, -92px); opacity: 0; }
          94% { transform: translate(0px, 0px); opacity: 0; }
          100% { transform: translate(0px, 0px); opacity: 1; }
        }
        @keyframes pu-driver-cycle {
          0%, 8% { transform: translate(0px, 0px); opacity: 1; }
          22%, 30% { transform: translate(-46px, 8px); opacity: 1; }
          34%, 90% { transform: translate(-46px, 8px); opacity: 0; }
          94% { transform: translate(0px, 0px); opacity: 0; }
          100% { transform: translate(0px, 0px); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pu-car, .pu-driver { animation: none; }
        }
      `}</style>
      <svg
        viewBox="0 0 520 300"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Cross-section of the Parkule automated tower: the driver stops in a street-level entry room and leaves on foot, a vertical lift raises the car through a central shaft with no ramps anywhere, and a shuttle then pushes it sideways into an open storage bay."
      >
        <title>Parkule — fully automated tower, cross-section</title>
        <desc>
          A vehicle stops in an entry-exit room at street level; the driver gets out and leaves on foot and never
          enters the storage structure. A vertical lift in a central shaft then raises the car past the storage
          levels. A shuttle moves horizontally to push the car sideways off the lift and into an empty bay. There
          are no ramps or drive aisles anywhere in the structure, which is where the floor-area saving comes from.
          The Siemens S7-1200 and Allen-Bradley FLEX 5000 controllers sequence the lift and shuttle; a SICK LMS111
          scanner supervises the entry room; Leuze DDLS 200 optical transceivers carry data to the moving shuttle;
          the lift drive runs at 87 hertz for extra continuous power from the same motor frame.
        </desc>

        {/* building outline + level bands */}
        <rect x="18" y="14" width="340" height="230" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.3" opacity="0.6" />
        <line x1="18" y1="91" x2="358" y2="91" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.4" />
        <line x1="18" y1="168" x2="358" y2="168" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.4" />
        <text x="24" y="30" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.55">LEVEL 3</text>
        <text x="24" y="107" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.55">LEVEL 2</text>
        <text x="24" y="176" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.55">LEVEL 1 — STREET</text>

        {/* storage bays, both flanks of the shaft, no drive aisle between them */}
        <rect x="210" y="20" width="68" height="64" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.55" />
        <rect x="290" y="20" width="68" height="64" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.55" />
        <rect x="210" y="97" width="68" height="64" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.55" />
        <rect x="290" y="97" width="68" height="64" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.55" />
        <rect x="298" y="34" width="52" height="24" rx="2" fill="hsl(var(--primary))" opacity="0.35" />
        <rect x="218" y="34" width="52" height="24" rx="2" fill="hsl(var(--primary))" opacity="0.35" />
        <rect x="298" y="111" width="52" height="24" rx="2" fill="hsl(var(--primary))" opacity="0.35" />

        {/* lift shaft */}
        <rect x="90" y="14" width="80" height="230" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.6" />
        <text x="96" y="28" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">LIFT SHAFT</text>

        {/* entry-exit room, base of shaft */}
        <rect x="90" y="180" width="80" height="58" fill="hsl(var(--accent) / 0.14)" stroke="hsl(var(--accent))" strokeWidth="1.2" />
        <text x="96" y="194" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">ENTRY ROOM</text>

        {/* shuttle rail toward the target bay at level 2 */}
        <line x1="170" y1="129" x2="210" y2="129" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
        <text x="150" y="112" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.6">SHUTTLE</text>

        {/* driver figure: stands by the car, then walks off and fades */}
        <g className="pu-driver">
          <circle cx="118" cy="200" r="4" fill="hsl(var(--foreground))" opacity="0.85" />
          <line x1="118" y1="204" x2="118" y2="216" stroke="hsl(var(--foreground))" strokeWidth="1.6" opacity="0.85" />
          <line x1="118" y1="208" x2="111" y2="214" stroke="hsl(var(--foreground))" strokeWidth="1.4" opacity="0.85" />
          <line x1="118" y1="208" x2="125" y2="214" stroke="hsl(var(--foreground))" strokeWidth="1.4" opacity="0.85" />
        </g>

        {/* car + pallet, animated: entry room -> lift rise -> shuttle sideways into bay */}
        <g className="pu-car">
          <rect x="104" y="210" width="52" height="22" rx="2" fill="hsl(var(--primary))" />
          <text x="113" y="225" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--primary-foreground))">CAR</text>
        </g>

        {/* captions */}
        <text x="90" y="256" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.65">STORAGE BAYS — STACKED, NO RAMPS</text>
        <text x="18" y="282" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">No ramps or drive lanes anywhere → ~50% less area than ramps need</text>

        {/* controls legend, static, no leader-line clutter */}
        <g>
          <rect x="372" y="14" width="140" height="230" fill="hsl(var(--background))" stroke="hsl(var(--border))" strokeWidth="1" />
          <text x="380" y="30" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--foreground))">CONTROLS</text>

          <text x="380" y="50" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">S7-1200 / FLEX 5000</text>
          <text x="380" y="61" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">runs lift + shuttle</text>

          <text x="380" y="92" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">SICK LMS111</text>
          <text x="380" y="103" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">entry-room safety scan</text>

          <text x="380" y="134" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">Leuze DDLS 200</text>
          <text x="380" y="145" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">data link to shuttle</text>

          <text x="380" y="176" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">87 Hz lift drive</text>
          <text x="380" y="187" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">
            <tspan x="380" dy="0">≈73% more power,</tspan>
            <tspan x="380" dy="11">same motor frame</tspan>
          </text>
        </g>
      </svg>
      <p className="m-0 font-mono-ui text-[11px] uppercase tracking-[.08em] text-slate-500">
        Driver leaves the car at street level and walks away — a lift and shuttle do the rest, with no ramps or
        drive lanes inside the tower.
      </p>
    </div>
  );
}
