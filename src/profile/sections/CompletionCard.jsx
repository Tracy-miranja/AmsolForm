import { calcCompletion } from "../shared/utils";

// Brand tokens (derived from #065698; keep in sync with the other components)
const BLUE = "#065698", BLUE_MID = "#0a6dbd", BLUE_TINT = "#e6f0f8";

const chip = (bg, color) => ({ fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 500, background: bg, color });

export default function CompletionCard({ profile, hasWorkExperience }) {
  const pct = calcCompletion(profile);
  // bar colour + a lighter end colour of the same hue for the gradient
  const [barColor, barEnd] = pct < 50 ? ["#ef4444", "#f87171"] : pct < 80 ? ["#f59e0b", "#fbbf24"] : [BLUE, BLUE_MID];
  const hasSummary = Array.isArray(profile?.specialization) ? profile.specialization.length : profile?.specialization;

  return (
    <div className="completion-card" style={{ background: "#fff", borderRadius: 14, border: "1px solid rgba(0,0,0,0.08)", padding: "18px 24px" }}>
      <div style={{ flex: "0 0 auto" }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#065698", marginBottom: 3 }}>Complete your profile</div>
        <div style={{ fontSize: 12, color: "#9090a8" }}>Employers find you 4× faster with a complete profile</div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
          <span style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 600, color: barColor }}>{pct}%</span>
          {pct < 80 && <span style={{ fontSize: 12, color: BLUE, fontWeight: 500 }}>+{Math.round((100 - pct) / 2)}% — add experience</span>}
        </div>
        <div style={{ height: 7, background: "#e8edf5", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${barColor}, ${barEnd})`, borderRadius: 99, transition: "width 0.7s" }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
        {!hasWorkExperience && <span style={chip("#fef0e8", "#f26722")}>Missing: work experience</span>}
        {!hasSummary && <span style={chip(BLUE_TINT, BLUE)}>Missing: summary</span>}
        {!profile?.savedCvFileId && <span style={chip("#fef9c3", "#854d0e")}>Missing: CV</span>}
      </div>
    </div>
  );
}