export function ParkonforDiagram() {
  return (
    <div className="system-diagram flex flex-col gap-3">
      <style>{`
        .pk-bridge { animation: pk-bridge-slide 11s ease-in-out infinite; }
        .pk-car { animation: pk-car-drive 11s ease-in-out infinite; }
        .pk-lower { animation: pk-platform-lower 11s ease-in-out infinite; }
        @keyframes pk-bridge-slide {
          0%, 9% { transform: translateX(0px); }
          22%, 52% { transform: translateX(-200px); }
          65%, 100% { transform: translateX(0px); }
        }
        @keyframes pk-car-drive {
          0%, 27% { transform: translateX(0px); opacity: 1; }
          52%, 82% { transform: translateX(510px); opacity: 1; }
          90% { transform: translateX(510px); opacity: 0; }
          92% { transform: translateX(0px); opacity: 0; }
          98%, 100% { transform: translateX(0px); opacity: 1; }
        }
        @keyframes pk-platform-lower {
          0%, 82% { transform: translateY(0px); }
          90%, 96% { transform: translateY(46px); }
          100% { transform: translateY(0px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pk-bridge, .pk-car, .pk-lower { animation: none; }
        }
      `}</style>
      <svg
        viewBox="0 0 700 330"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Cross-section of the Parkonfor 111 PT: each array is three hydraulic platforms stacked in a pit — one below grade, one at grade, one above grade. A sliding bridge, stored in a shallow 25 centimetre recess, extends across the open pit to let a driver cross at grade to the rear row, then retracts."
      >
        <title>Parkonfor 111 PT — pit stacker with pass-through bridge</title>
        <desc>
          Side elevation. Each array holds three platforms stacked vertically in a pit: one submerged, one at
          grade for drive-in, one elevated above grade. To free a lower car the platforms above it shuffle out of
          the way. Between the front and rear arrays the pit is open with no floor. A sliding bridge, parked in a
          shallow 25 centimetre recess, extends across that opening so a car can drive over it at grade to reach
          the rear array, then retracts back into its recess.
        </desc>

        <defs>
          <marker id="pk-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" fill="hsl(var(--foreground))" />
          </marker>
        </defs>

        {/* deep pit chambers */}
        <rect x="40" y="170" width="310" height="60" fill="hsl(var(--accent) / 0.18)" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.7" />
        <rect x="550" y="170" width="110" height="60" fill="hsl(var(--accent) / 0.18)" stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.7" />
        <text x="46" y="266" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.65">PIT — HOUSES SUBMERGED PLATFORM</text>

        {/* grade line */}
        <line x1="18" y1="170" x2="40" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1.4" />
        <line x1="150" y1="170" x2="350" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.6" />
        <line x1="350" y1="170" x2="550" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1.4" />
        <line x1="660" y1="170" x2="682" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1.4" />
        <text x="190" y="148" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">PIT OPENING</text>
        <text x="190" y="159" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">no floor at rest</text>

        {/* recess channel + bridge */}
        <rect x="150" y="170" width="400" height="8" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <g className="pk-bridge">
          <rect x="350" y="170" width="200" height="8" fill="hsl(var(--accent))" />
        </g>
        <text x="365" y="196" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">SLIDING BRIDGE</text>
        <text x="365" y="207" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">extends left over the opening</text>

        {/* headline dimension, tied to the bridge itself at rest */}
        <line x1="320" y1="170" x2="320" y2="178" stroke="hsl(var(--foreground))" strokeWidth="1.4" markerEnd="url(#pk-arrow)" markerStart="url(#pk-arrow)" />
        <text x="278" y="192" fontFamily="var(--app-font-mono, monospace)" fontSize="10" fontWeight="700" fill="hsl(var(--accent-foreground))">25 CM ONLY</text>

        {/* front array */}
        <line x1="40" y1="28" x2="40" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.35" />
        <line x1="150" y1="28" x2="150" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.35" />
        <text x="48" y="20" fontFamily="var(--app-font-mono, monospace)" fontSize="10" fontWeight="700" fill="hsl(var(--foreground))">FRONT ROW</text>

        {/* level 3, front — animates down to demonstrate hydraulic shuffle */}
        <text x="48" y="28" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">LEVEL 3</text>
        <g className="pk-lower">
          <rect x="48" y="32" width="94" height="30" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeWidth="1.3" />
          <rect x="60" y="38" width="70" height="18" rx="2" fill="hsl(var(--primary))" />
        </g>

        {/* level 2, front (grade) — this platform is the pit's lid; traveling car starts here */}
        <text x="48" y="136" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">LEVEL 2 — GRADE (DRIVE-IN)</text>
        <rect x="48" y="140" width="94" height="30" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.8" />

        {/* level 1, front (pit) */}
        <text x="48" y="180" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">LEVEL 1 — PIT</text>
        <rect x="48" y="184" width="94" height="30" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeWidth="1.3" />
        <rect x="60" y="190" width="70" height="18" rx="2" fill="hsl(var(--primary))" opacity="0.75" />

        {/* traveling car: starts on level 2 front, drives across bridge to level 2 rear */}
        <g className="pk-car">
          <rect x="60" y="146" width="70" height="18" rx="2" fill="hsl(var(--primary))" />
        </g>

        {/* shuffle callout */}
        <line x1="18" y1="64" x2="18" y2="138" stroke="hsl(var(--foreground))" strokeWidth="1" markerEnd="url(#pk-arrow)" markerStart="url(#pk-arrow)" opacity="0.6" />
        <text x="0" y="298" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">
          Dependent stack: to free a lower car, the platform(s) above shuffle up first
        </text>

        {/* rear array */}
        <line x1="550" y1="28" x2="550" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.35" />
        <line x1="660" y1="28" x2="660" y2="170" stroke="hsl(var(--foreground))" strokeWidth="1" strokeDasharray="2 4" opacity="0.35" />
        <text x="558" y="20" fontFamily="var(--app-font-mono, monospace)" fontSize="10" fontWeight="700" fill="hsl(var(--foreground))">REAR ROW</text>

        <rect x="558" y="32" width="94" height="30" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeWidth="1.3" />
        <rect x="570" y="38" width="70" height="18" rx="2" fill="hsl(var(--primary))" opacity="0.55" />

        <rect x="558" y="140" width="94" height="30" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.8" />

        <rect x="558" y="184" width="94" height="30" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeWidth="1.3" />
        <rect x="570" y="190" width="70" height="18" rx="2" fill="hsl(var(--primary))" opacity="0.55" />

        {/* recess detail inset, always static and legible regardless of animation state */}
        <g>
          <rect x="560" y="240" width="130" height="72" fill="hsl(var(--background))" stroke="hsl(var(--border))" strokeWidth="1" />
          <text x="568" y="254" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--foreground))">RECESS DETAIL</text>
          <text x="568" y="268" fontFamily="var(--app-font-mono, monospace)" fontSize="10" fontWeight="700" fill="hsl(var(--accent-foreground))">25 CM deck depth</text>
          <line x1="568" y1="288" x2="682" y2="288" stroke="hsl(var(--foreground))" strokeWidth="1.2" />
          <rect x="600" y="288" width="50" height="8" fill="hsl(var(--accent))" />
          <line x1="600" y1="298" x2="600" y2="306" stroke="hsl(var(--foreground))" strokeWidth="0.8" />
          <line x1="650" y1="298" x2="650" y2="306" stroke="hsl(var(--foreground))" strokeWidth="0.8" />
          <line x1="600" y1="304" x2="650" y2="304" stroke="hsl(var(--foreground))" strokeWidth="1" markerEnd="url(#pk-arrow)" markerStart="url(#pk-arrow)" />
        </g>

        <text x="0" y="313" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">Driver drives in at grade — semi-automatic, no robot</text>
      </svg>
      <p className="m-0 font-mono-ui text-[11px] uppercase tracking-[.08em] text-slate-500">
        1 level in the pit + 1 at grade + 1 above grade, per array. A bridge stored in a 25 cm recess spans the
        open pit so drivers can cross to the rear row without a full-depth excavation.
      </p>
    </div>
  );
}
