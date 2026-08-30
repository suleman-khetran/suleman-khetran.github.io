export function ParkMatrixDiagram() {
  return (
    <div className="system-diagram flex flex-col gap-3">
      <style>{`
        .pm-blockerA { animation: pm-blockerA 9s ease-in-out infinite; }
        .pm-blockerB { animation: pm-blockerB 9s ease-in-out infinite; }
        .pm-target { animation: pm-target 9s ease-in-out infinite; }
        .pm-lora { animation: pm-lora 2.2s ease-in-out infinite; }
        @keyframes pm-blockerA {
          0%, 25% { transform: translate(0px, 0px); }
          40%, 65% { transform: translate(-78px, 0px); }
          90%, 100% { transform: translate(0px, 0px); }
        }
        @keyframes pm-blockerB {
          0%, 15% { transform: translate(0px, 0px); }
          30%, 50% { transform: translate(-78px, 0px); }
          90%, 100% { transform: translate(0px, 0px); }
        }
        @keyframes pm-target {
          0%, 45% { transform: translate(0px, 0px); }
          55%, 60% { transform: translate(-78px, 0px); }
          70%, 84% { transform: translate(-78px, -136px); }
          92%, 100% { transform: translate(0px, 0px); }
        }
        @keyframes pm-lora {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pm-blockerA, .pm-blockerB, .pm-target, .pm-lora { animation: none; }
        }
      `}</style>
      <svg
        viewBox="0 0 700 340"
        width="100%"
        className="h-auto w-full"
        role="img"
        aria-label="Plan view of the ParkMatrix pallet grid: cars sit on self-driven pallets that shuffle like a sliding puzzle — two pallets move aside to clear a route so a third can drive out around a fixed structural column — coordinated over a LoRa radio link to a supervisory controller."
      >
        <title>ParkMatrix — self-driven pallet puzzle, plan view</title>
        <desc>
          A grid of stackable pallets viewed from above. Each pallet is a self-driving unit — there is no fixed
          lift or shuttle rail. The target pallet sits directly beneath a fixed structural column, so it cannot
          exit straight up: it must detour. Pallet A, blocking the row above, moves aside; pallet B, blocking the
          column to its left, moves aside; the target then drives left and up around the column to exit. Every
          pallet reports position and status over a LoRa radio link to a supervisory controller that sequences
          the moves so pallets never collide.
        </desc>

        {/* pallet grid — 5 columns x 4 rows, one cell removed for the structural column */}
        <g stroke="hsl(var(--foreground))" strokeWidth="1" opacity="0.35" fill="none">
          <rect x="26" y="26" width="66" height="56" />
          <rect x="104" y="26" width="66" height="56" />
          <rect x="260" y="26" width="66" height="56" />
          <rect x="338" y="26" width="66" height="56" />
          <rect x="26" y="94" width="66" height="56" />
          <rect x="104" y="94" width="66" height="56" />
          <rect x="260" y="94" width="66" height="56" />
          <rect x="338" y="94" width="66" height="56" />
          <rect x="26" y="162" width="66" height="56" />
          <rect x="104" y="162" width="66" height="56" />
          <rect x="182" y="162" width="66" height="56" />
          <rect x="260" y="162" width="66" height="56" />
          <rect x="338" y="162" width="66" height="56" />
          <rect x="26" y="230" width="66" height="56" />
          <rect x="104" y="230" width="66" height="56" />
          <rect x="182" y="230" width="66" height="56" />
          <rect x="260" y="230" width="66" height="56" />
          <rect x="338" y="230" width="66" height="56" />
        </g>

        {/* structural column, fixed obstacle the grid routes around */}
        <rect x="182" y="94" width="66" height="56" fill="hsl(var(--foreground) / 0.14)" stroke="hsl(var(--foreground))" strokeWidth="1.4" />
        <text x="188" y="126" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--foreground))" opacity="0.8">COLUMN</text>

        {/* three occupied pallets elsewhere in the grid, static */}
        <rect x="346" y="103" width="50" height="38" rx="2" fill="hsl(var(--primary))" opacity="0.3" />
        <rect x="268" y="35" width="50" height="38" rx="2" fill="hsl(var(--primary))" opacity="0.3" />
        <rect x="34" y="239" width="50" height="38" rx="2" fill="hsl(var(--primary))" opacity="0.3" />

        {/* blocker pallet A: sits above the detour route, moves left to clear it */}
        <g className="pm-blockerA">
          <rect x="112" y="103" width="50" height="38" rx="2" fill="hsl(var(--primary))" />
          <text x="129" y="127" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--primary-foreground))">A</text>
        </g>

        {/* blocker pallet B: sits beside the target, moves left to clear the first step */}
        <g className="pm-blockerB">
          <rect x="112" y="171" width="50" height="38" rx="2" fill="hsl(var(--primary))" />
          <text x="129" y="195" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--primary-foreground))">B</text>
        </g>

        {/* target pallet: sits directly under the column, so it detours left then up around it */}
        <g className="pm-target">
          <rect x="190" y="171" width="50" height="38" rx="2" fill="hsl(var(--accent))" />
          <text x="204" y="195" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--accent-foreground))">OUT</text>
        </g>

        {/* LoRa supervisory link */}
        <g className="pm-lora">
        </g>

        {/* right-side panel: legend + supervisory controller, clear of the grid */}
        <line x1="420" y1="14" x2="420" y2="326" stroke="hsl(var(--border))" strokeWidth="1" />

        <text x="440" y="34" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--foreground))">LEGEND</text>
        <rect x="440" y="46" width="16" height="16" rx="2" fill="hsl(var(--primary))" />
        <text x="464" y="58" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">blocker — clears the route</text>
        <rect x="440" y="70" width="16" height="16" rx="2" fill="hsl(var(--accent))" />
        <text x="464" y="82" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">target — drives itself out</text>
        <rect x="440" y="94" width="16" height="16" rx="2" fill="hsl(var(--foreground) / 0.14)" stroke="hsl(var(--foreground))" strokeWidth="1" />
        <text x="464" y="106" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.75">fixed structural column</text>

        <text x="440" y="146" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--foreground))">WHY IT'S A DETOUR</text>
        <text x="440" y="160" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">
          <tspan x="440" dy="0">Target sits under the</tspan>
          <tspan x="440" dy="11">column, so it can't exit</tspan>
          <tspan x="440" dy="11">straight up — A and B</tspan>
          <tspan x="440" dy="11">clear a side route first</tspan>
        </text>

        <rect x="430" y="270" width="250" height="52" fill="hsl(var(--primary))" stroke="hsl(var(--accent))" strokeWidth="1.2" />
        <text x="440" y="288" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fontWeight="700" fill="hsl(var(--primary-foreground))">SUPERVISORY CONTROLLER</text>
        <text x="440" y="301" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--primary-foreground))" opacity="0.75">
          <tspan x="440" dy="0">LoRa link — sequences every</tspan>
          <tspan x="440" dy="11">pallet so none collide</tspan>
        </text>

        <text x="18" y="336" fontFamily="var(--app-font-mono, monospace)" fontSize="9" fill="hsl(var(--foreground))" opacity="0.7">Plug-and-play — no fixed rails, no lift, no shuttle: the pallet is the vehicle</text>
      </svg>
      <p className="m-0 font-mono-ui text-[11px] uppercase tracking-[.08em] text-slate-500">
        Cars sit on pallets that drive themselves. Retrieval is a sliding-puzzle shuffle: neighbours move aside so
        the target can route itself out, even around a fixed column.
      </p>
    </div>
  );
}
