import { useState, useRef } from "react";

const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"];
const MAKES = [
  "Acura","Audi","BMW","Buick","Cadillac","Chevrolet","Chrysler","Dodge","Ford",
  "Genesis","GMC","Honda","Hyundai","Infiniti","Jeep","Kia","Land Rover","Lexus",
  "Lincoln","Mazda","Mercedes-Benz","Mitsubishi","Nissan","Porsche","Ram",
  "Subaru","Tesla","Toyota","Volkswagen","Volvo"
];
const CONDITION_MULTIPLIERS = { Excellent: 0.85, Good: 1.0, Fair: 1.2, Poor: 1.5 };

const CLASS_META = {
  budget:    { label: "Budget",    icon: "◈", color: "#3a7d44", bg: "#eef7f0", border: "#b2d9bb", desc: "Value-focused, lowest TCO" },
  standard:  { label: "Standard",  icon: "◇", color: "#185FA5", bg: "#eef3fb", border: "#aac5e8", desc: "Mainstream segment match" },
  luxury:    { label: "Luxury",    icon: "◆", color: "#c8a84b", bg: "#fdf8ec", border: "#e8d48a", desc: "Premium experience, higher costs" },
  performance:{ label: "Performance", icon: "▲", color: "#b5361e", bg: "#fdf0ed", border: "#f0b8a8", desc: "Sport-focused, elevated ownership" },
};

function GaugeBar({ label, value, max, color }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: "#8a8a72", fontFamily: "'DM Mono', monospace" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#1a1a0f", fontFamily: "'DM Mono', monospace" }}>${value.toLocaleString()}</span>
      </div>
      <div style={{ height: 6, background: "#e8e6d8", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: pct + "%", background: color, borderRadius: 3, transition: "width 0.8s cubic-bezier(0.34,1.56,0.64,1)" }} />
      </div>
    </div>
  );
}

function YearCard({ year, depr, maint, repair, total, pctLost }) {
  return (
    <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 12, padding: "16px 18px", flex: "1 1 180px" }}>
      <div style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em", color: "#8a8a72", marginBottom: 4, textTransform: "uppercase" }}>{year} year{year > 1 ? "s" : ""}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#1a1a0f", lineHeight: 1.1, marginBottom: 8 }}>${total.toLocaleString()}</div>
      <div style={{ fontSize: 11, color: "#b5361e", fontFamily: "'DM Mono', monospace", marginBottom: 12 }}>−{pctLost}% of purchase price</div>
      <div style={{ borderTop: "1px solid #e8e6d8", paddingTop: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: "#8a8a72" }}>Depreciation</span><span style={{ color: "#b5361e", fontWeight: 500 }}>${depr.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: "#8a8a72" }}>Maintenance</span><span style={{ color: "#1a6b3c", fontWeight: 500 }}>${maint.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
          <span style={{ color: "#8a8a72" }}>Repairs</span><span style={{ color: "#8a4a0a", fontWeight: 500 }}>${repair.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

function ClassCompCard({ cls, car, isSelected, onSelect, yourTCO5 }) {
  const meta = CLASS_META[cls];
  const tco5 = car.price + car.totals[1].total;
  const diff = tco5 - yourTCO5;
  const diffStr = diff > 0 ? `+$${diff.toLocaleString()}` : `-$${Math.abs(diff).toLocaleString()}`;
  const diffColor = diff > 0 ? "#b5361e" : "#1a6b3c";

  return (
    <div
      onClick={() => onSelect(cls)}
      style={{
        flex: "1 1 220px", minWidth: 0, cursor: "pointer",
        border: `2px solid ${isSelected ? meta.color : meta.border}`,
        borderRadius: 14, padding: "18px 18px 14px",
        background: isSelected ? meta.bg : "#fffef7",
        transition: "all 0.18s", position: "relative",
        boxShadow: isSelected ? `0 2px 16px ${meta.color}22` : "none"
      }}
    >
      {isSelected && (
        <div style={{
          position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)",
          background: meta.color, color: "#fff", fontSize: 10,
          fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em",
          padding: "2px 10px", borderRadius: 20, textTransform: "uppercase", fontWeight: 600
        }}>Selected</div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 16, color: meta.color }}>{meta.icon}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: meta.color, fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em", textTransform: "uppercase" }}>{meta.label}</span>
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1a0f", marginBottom: 2, lineHeight: 1.2 }}>{car.name}</div>
      <div style={{ fontSize: 11, color: "#8a8a72", marginBottom: 12, fontFamily: "'DM Mono', monospace" }}>${car.price.toLocaleString()} est. price</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 10 }}>
        {[
          { label: "5yr depreciation", val: car.totals[1].depr, color: "#b5361e" },
          { label: "5yr maintenance",  val: car.totals[1].maint, color: "#1a6b3c" },
          { label: "5yr repairs",      val: car.totals[1].repair, color: "#8a4a0a" },
        ].map(r => (
          <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
            <span style={{ color: "#8a8a72" }}>{r.label}</span>
            <span style={{ color: r.color, fontWeight: 500 }}>${r.val.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div style={{ borderTop: `1px solid ${meta.border}`, paddingTop: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div style={{ fontSize: 10, color: "#8a8a72", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", marginBottom: 2 }}>5yr TCO</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1a0f" }}>${tco5.toLocaleString()}</div>
          </div>
          {yourTCO5 && (
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, color: "#8a8a72", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", marginBottom: 2 }}>vs yours</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: diffColor }}>{diffStr}</div>
            </div>
          )}
        </div>
        <div style={{ fontSize: 11, color: meta.color, marginTop: 6, fontStyle: "italic" }}>{meta.desc}</div>
      </div>
    </div>
  );
}

function ClassDetailPanel({ cls, car }) {
  const meta = CLASS_META[cls];
  return (
    <div style={{
      background: meta.bg, border: `1.5px solid ${meta.border}`,
      borderRadius: 14, padding: "22px 24px", marginTop: 18,
      animation: "fadeIn 0.3s ease"
    }}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 20, color: meta.color }}>{meta.icon}</span>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a0f" }}>{car.name}</div>
          <div style={{ fontSize: 12, color: meta.color, fontFamily: "'DM Mono', monospace" }}>{meta.label} class · est. ${car.price.toLocaleString()}</div>
        </div>
        <div style={{ marginLeft: "auto", background: meta.color, color: "#fff", fontSize: 11, fontWeight: 600, padding: "4px 12px", borderRadius: 20, fontFamily: "'DM Mono', monospace" }}>
          Reliability {car.reliabilityScore}/10
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        {car.totals.map(t => (
          <div key={t.year} style={{ flex: "1 1 130px", background: "#fff8", borderRadius: 10, padding: "12px 14px", border: `1px solid ${meta.border}` }}>
            <div style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: "#8a8a72", textTransform: "uppercase", marginBottom: 4 }}>{t.year}-year total</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1a0f" }}>${t.total.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: "#b5361e", fontFamily: "'DM Mono', monospace" }}>−{t.pctLost}%</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 13, color: "#3a3a2a", fontFamily: "'Lora', serif", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
        {car.narrative}
      </div>
    </div>
  );
}

export default function App() {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [mileage, setMileage] = useState("");
  const [condition, setCondition] = useState("Good");
  const [purchasePrice, setPurchasePrice] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [narrative, setNarrative] = useState("");
  const [error, setError] = useState("");
  const [streamDone, setStreamDone] = useState(false);

  const [compLoading, setCompLoading] = useState(false);
  const [comparisons, setComparisons] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  function buildTotals(price, depRates, maintCosts, repairCosts, condMult) {
    let value = price;
    const yearly = [];
    for (let i = 0; i < 10; i++) {
      const deprAmt = Math.round(value * (depRates[i] / 100));
      value = Math.round(value - deprAmt);
      const maint = Math.round(maintCosts[i] * condMult);
      const repair = Math.round(repairCosts[i] * condMult);
      yearly.push({ yr: i + 1, deprAmt, remainingValue: value, maint, repair });
    }
    const totals = [3, 5, 10].map(n => {
      const slice = yearly.slice(0, n);
      const depr = slice.reduce((s, r) => s + r.deprAmt, 0);
      const maint = slice.reduce((s, r) => s + r.maint, 0);
      const repair = slice.reduce((s, r) => s + r.repair, 0);
      return { year: n, depr, maint, repair, total: depr + maint + repair, pctLost: Math.round(((depr + maint + repair) / price) * 100) };
    });
    return { yearly, totals };
  }

  async function analyze() {
    if (!make || !model || !year || !mileage || !purchasePrice) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    setNarrative("");
    setStreamDone(false);
    setComparisons(null);
    setSelectedClass(null);

    const age = currentYear - parseInt(year);
    const miles = parseInt(mileage.replace(/,/g, ""));
    const price = parseInt(purchasePrice.replace(/,/g, ""));
    const condMult = CONDITION_MULTIPLIERS[condition];

    const prompt = `You are an automotive cost analyst. Given the following vehicle details, provide:
1. A JSON block (between <json> tags) with precise financial projections
2. A detailed narrative analysis (between <narrative> tags)

Vehicle: ${year} ${make} ${model}
Current mileage: ${miles.toLocaleString()} miles
Condition: ${condition}
Current purchase price: $${price.toLocaleString()}
Vehicle age: ${age} years

Provide the JSON with this exact structure:
<json>
{
  "annualDepreciationRates": [rate_yr1, rate_yr2, rate_yr3, rate_yr4, rate_yr5, rate_yr6, rate_yr7, rate_yr8, rate_yr9, rate_yr10],
  "annualMaintenanceCosts": [cost_yr1, cost_yr2, cost_yr3, cost_yr4, cost_yr5, cost_yr6, cost_yr7, cost_yr8, cost_yr9, cost_yr10],
  "annualRepairCosts": [cost_yr1, cost_yr2, cost_yr3, cost_yr4, cost_yr5, cost_yr6, cost_yr7, cost_yr8, cost_yr9, cost_yr10],
  "majorRepairProbability5yr": number_0_to_100,
  "reliabilityScore": number_1_to_10,
  "brandReliabilityTier": "excellent|good|average|below_average|poor",
  "conditionAdjustmentNotes": "brief note on how condition affects costs",
  "vehicleSegment": "compact_suv|midsize_suv|fullsize_suv|sedan|truck|sports|minivan|compact_car|luxury_sedan|luxury_suv"
}
</json>

<narrative>
Write 3-4 paragraphs analyzing:
1. Why this specific vehicle depreciates the way it does (brand, age, segment)
2. Maintenance pattern — what to expect year by year, common service items
3. Key repair risks — what typically fails on this model at this mileage/age
4. Overall ownership verdict — is this a good value, what to watch for
Be specific to the make/model. Use real-world data patterns. Be direct and informative.
</narrative>

Base depreciation on the vehicle's age, brand tier, condition, and mileage.`;

    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          stream: true,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "content_block_delta" && data.delta?.text) {
                fullText += data.delta.text;
                const nm = fullText.match(/<narrative>([\s\S]*?)(<\/narrative>|$)/);
                if (nm) setNarrative(nm[1].trim());
              }
            } catch {}
          }
        }
      }

      const jsonMatch = fullText.match(/<json>([\s\S]*?)<\/json>/);
      if (!jsonMatch) throw new Error("Could not parse vehicle data.");
      const data = JSON.parse(jsonMatch[1].trim());
      const { yearly, totals } = buildTotals(price, data.annualDepreciationRates, data.annualMaintenanceCosts, data.annualRepairCosts, condMult);
      setResult({ data, yearly, totals, price, vehicleName: `${year} ${make} ${model}`, segment: data.vehicleSegment });
      setStreamDone(true);

      // Now fetch comparisons
      fetchComparisons(data.vehicleSegment, age, miles, condMult);

    } catch (e) {
      setError("Analysis failed: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchComparisons(segment, age, miles, condMult) {
    setCompLoading(true);
    const compPrompt = `You are an automotive cost analyst. For the vehicle segment "${segment}", provide 4 comparable vehicles across different price/class tiers: budget, standard, luxury, and performance.

For each tier, pick a REAL, commonly available ${currentYear - age} (or similar year ±2) used vehicle that fits the segment.

Return ONLY valid JSON in this exact structure (no markdown, no preamble):
{
  "budget": {
    "name": "YEAR Make Model Trim",
    "estimatedPrice": number,
    "reliabilityScore": number_1_to_10,
    "annualDepreciationRates": [10 numbers],
    "annualMaintenanceCosts": [10 numbers],
    "annualRepairCosts": [10 numbers],
    "narrative": "2-3 sentence ownership summary. What makes this a budget pick, key tradeoffs, who it's best for."
  },
  "standard": { same structure },
  "luxury": { same structure },
  "performance": { same structure }
}

Rules:
- budget: under $20,000 used, high value, reliable (e.g. Honda, Toyota, Hyundai base)
- standard: $20,000–$35,000 used, mainstream midmarket (e.g. Mazda, Subaru, VW)
- luxury: $35,000–$65,000 used, premium brand (e.g. Lexus, BMW, Audi, Mercedes)
- performance: focus on sport/performance regardless of price (e.g. WRX, Golf GTI, M340i, Mustang GT)
- All vehicles should be in the same segment: ${segment}
- Base costs on real market data. Luxury = higher maintenance. Budget = may have higher repair risk.
- Adjust for ${miles.toLocaleString()} miles and ${age} years of age context`;

    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{ role: "user", content: compPrompt }]
        })
      });
      const data = await resp.json();
      let raw = data.content.filter(b => b.type === "text").map(b => b.text).join("");
      raw = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);

      const out = {};
      for (const cls of ["budget", "standard", "luxury", "performance"]) {
        const c = parsed[cls];
        const { totals } = buildTotals(c.estimatedPrice, c.annualDepreciationRates, c.annualMaintenanceCosts, c.annualRepairCosts, condMult);
        out[cls] = { name: c.name, price: c.estimatedPrice, reliabilityScore: c.reliabilityScore, totals, narrative: c.narrative };
      }
      setComparisons(out);
      setSelectedClass("standard");
    } catch (e) {
      console.error("Comparison fetch failed", e);
    } finally {
      setCompLoading(false);
    }
  }

  const tierColor = { excellent: "#1a6b3c", good: "#2d7a4f", average: "#8a6a0a", below_average: "#b5361e", poor: "#8b1a1a" };
  const yourTCO5 = result ? result.price + result.totals[1].total : null;

  return (
    <div style={{ minHeight: "100vh", background: "#f5f3e8", fontFamily: "'DM Sans', sans-serif", padding: "0 0 80px" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&family=Lora:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ background: "#1a1a0f", padding: "28px 32px", borderBottom: "3px solid #c8a84b" }}>
        <div style={{ maxWidth: 940, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <span style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#c8a84b", letterSpacing: "0.12em", textTransform: "uppercase" }}>Vehicle Intelligence</span>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: "#f5f3e8", margin: "4px 0 0", letterSpacing: "-0.02em", lineHeight: 1.1 }}>Cost Trajectory Analyzer</h1>
          <p style={{ color: "#8a8a72", fontSize: 14, margin: "6px 0 0", fontWeight: 300 }}>Depreciation · Maintenance · Repair — projected across 3, 5 &amp; 10 years + class comparison</p>
        </div>
      </div>

      <div style={{ maxWidth: 940, margin: "0 auto", padding: "32px 24px 0" }}>

        {/* Input Form */}
        <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 16, padding: "28px", marginBottom: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Make</label>
              <select value={make} onChange={e => setMake(e.target.value)} style={inputStyle}>
                <option value="">Select make</option>
                {MAKES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Model</label>
              <input value={model} onChange={e => setModel(e.target.value)} placeholder="e.g. CX-50, X3, Model 3" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Year</label>
              <select value={year} onChange={e => setYear(e.target.value)} style={inputStyle}>
                <option value="">Select year</option>
                {years.map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle}>Mileage</label>
              <input value={mileage} onChange={e => setMileage(e.target.value)} placeholder="e.g. 45,000" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Purchase price</label>
              <input value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)} placeholder="e.g. 28,500" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Condition</label>
              <div style={{ display: "flex", gap: 6 }}>
                {CONDITIONS.map(c => (
                  <button key={c} onClick={() => setCondition(c)} style={{
                    flex: 1, padding: "9px 4px", fontSize: 12, fontWeight: 500,
                    border: `1.5px solid ${condition === c ? "#1a1a0f" : "#d4d0b8"}`,
                    borderRadius: 8, cursor: "pointer",
                    background: condition === c ? "#1a1a0f" : "transparent",
                    color: condition === c ? "#f5f3e8" : "#8a8a72", transition: "all 0.15s"
                  }}>{c}</button>
                ))}
              </div>
            </div>
          </div>
          {error && <div style={{ background: "#fdf0ed", border: "1px solid #f0b8a8", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#b5361e", marginBottom: 14 }}>{error}</div>}
          <button onClick={analyze} disabled={loading} style={{
            width: "100%", padding: "14px", fontSize: 15, fontWeight: 600,
            background: loading ? "#8a8a72" : "#1a1a0f", color: "#f5f3e8",
            border: "none", borderRadius: 10, cursor: loading ? "not-allowed" : "pointer",
            letterSpacing: "0.02em", transition: "all 0.15s"
          }}>
            {loading ? "Analyzing vehicle costs..." : "Run Cost Analysis →"}
          </button>
        </div>

        {/* Loading */}
        {loading && !result && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 16 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#c8a84b", animation: "pulse 1.2s ease-in-out infinite", animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            <p style={{ color: "#8a8a72", fontSize: 14, fontFamily: "'DM Mono', monospace" }}>Querying historical cost data...</p>
            <style>{`@keyframes pulse{0%,100%{opacity:.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1.2)}}`}</style>
          </div>
        )}

        {/* Main Results */}
        {result && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>

            {/* Section header */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a0f", letterSpacing: "-0.01em", margin: 0 }}>{result.vehicleName}</h2>
                <p style={{ color: "#8a8a72", fontSize: 13, margin: "3px 0 0", fontFamily: "'DM Mono', monospace" }}>
                  {condition} condition · {parseInt(mileage.replace(/,/g, "")).toLocaleString()} mi · ${parseInt(purchasePrice.replace(/,/g, "")).toLocaleString()} purchase
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{
                  padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500,
                  background: (tierColor[result.data.brandReliabilityTier] || "#888") + "18",
                  color: tierColor[result.data.brandReliabilityTier] || "#888",
                  border: `1px solid ${(tierColor[result.data.brandReliabilityTier] || "#888")}40`,
                  textTransform: "capitalize"
                }}>{(result.data.brandReliabilityTier || "").replace("_", " ")} reliability</div>
                <div style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: "#1a1a0f", color: "#c8a84b" }}>{result.data.reliabilityScore}/10</div>
              </div>
            </div>

            {/* 3/5/10 Year Cards */}
            <div style={{ display: "flex", gap: 14, marginBottom: 28, flexWrap: "wrap" }}>
              {result.totals.map(t => <YearCard key={t.year} year={t.year} depr={t.depr} maint={t.maint} repair={t.repair} total={t.total} pctLost={t.pctLost} />)}
            </div>

            {/* Table + Gauges */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
              <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 14, padding: "20px 22px" }}>
                <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#8a8a72", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>Year-by-year breakdown</p>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #e8e6d8" }}>
                        {["Yr","Depreciation","Maint.","Repairs","Remaining Value"].map(h => (
                          <th key={h} style={{ padding: "4px 8px", textAlign: h === "Yr" ? "center" : "right", color: "#8a8a72", fontWeight: 500, fontSize: 11, fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.yearly.map(row => (
                        <tr key={row.yr} style={{ borderBottom: "1px solid #f0ede0" }}>
                          <td style={{ padding: "5px 8px", textAlign: "center", fontFamily: "'DM Mono', monospace", color: "#8a8a72", fontSize: 11 }}>{row.yr}</td>
                          <td style={{ padding: "5px 8px", textAlign: "right", color: "#b5361e", fontWeight: 500 }}>${row.deprAmt.toLocaleString()}</td>
                          <td style={{ padding: "5px 8px", textAlign: "right", color: "#1a6b3c" }}>${row.maint.toLocaleString()}</td>
                          <td style={{ padding: "5px 8px", textAlign: "right", color: "#8a4a0a" }}>${row.repair.toLocaleString()}</td>
                          <td style={{ padding: "5px 8px", textAlign: "right", fontWeight: 600, color: "#1a1a0f" }}>${row.remainingValue.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 14, padding: "20px 22px" }}>
                <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#8a8a72", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>5-year cost snapshot</p>
                <GaugeBar label="Depreciation (5yr)" value={result.totals[1].depr} max={result.price} color="#b5361e" />
                <GaugeBar label="Maintenance (5yr)" value={result.totals[1].maint} max={result.price} color="#1a6b3c" />
                <GaugeBar label="Repairs (5yr)" value={result.totals[1].repair} max={result.price} color="#8a4a0a" />
                <div style={{ borderTop: "1px solid #e8e6d8", paddingTop: 12, marginTop: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#8a8a72" }}>Major repair probability (5yr)</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: result.data.majorRepairProbability5yr > 50 ? "#b5361e" : result.data.majorRepairProbability5yr > 30 ? "#8a4a0a" : "#1a6b3c" }}>{result.data.majorRepairProbability5yr}%</span>
                  </div>
                </div>
                {result.data.conditionAdjustmentNotes && (
                  <div style={{ background: "#f5f3e8", borderRadius: 8, padding: "10px 12px", marginTop: 14, fontSize: 12, color: "#5a5a45", fontStyle: "italic", lineHeight: 1.5 }}>
                    {result.data.conditionAdjustmentNotes}
                  </div>
                )}
              </div>
            </div>

            {/* Narrative */}
            {(narrative || streamDone) && (
              <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 14, padding: "22px 26px", marginBottom: 36 }}>
                <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#8a8a72", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>Expert analysis</p>
                <div style={{ fontFamily: "'Lora', serif", fontSize: 14, color: "#3a3a2a", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{narrative}</div>
              </div>
            )}

            {/* ── CLASS COMPARISON SECTION ── */}
            <div style={{ borderTop: "3px solid #c8a84b", paddingTop: 32, marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#c8a84b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Class Comparison</div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a0f", margin: 0, letterSpacing: "-0.01em" }}>
                    Same segment, different class
                  </h3>
                  <p style={{ color: "#8a8a72", fontSize: 13, margin: "4px 0 0" }}>
                    How does your {result.vehicleName} stack up against Budget, Standard, Luxury &amp; Performance alternatives?
                  </p>
                </div>
                {comparisons && (
                  <div style={{ fontSize: 11, color: "#8a8a72", fontFamily: "'DM Mono', monospace", textAlign: "right" }}>
                    5yr TCO includes<br/>purchase + ownership costs
                  </div>
                )}
              </div>

              {compLoading && (
                <div style={{ textAlign: "center", padding: "40px 0" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 14 }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#c8a84b", animation: "pulse 1.2s ease-in-out infinite", animationDelay: `${i*0.2}s` }} />
                    ))}
                  </div>
                  <p style={{ color: "#8a8a72", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>Finding class alternatives in the same segment...</p>
                </div>
              )}

              {comparisons && (
                <>
                  {/* Your vehicle reference banner */}
                  <div style={{
                    background: "#1a1a0f", borderRadius: 12, padding: "14px 20px",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    marginBottom: 20, flexWrap: "wrap", gap: 10
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#c8a84b" }} />
                      <span style={{ color: "#f5f3e8", fontSize: 14, fontWeight: 600 }}>Your vehicle: {result.vehicleName}</span>
                    </div>
                    <div style={{ display: "flex", gap: 24 }}>
                      {[
                        { label: "Purchase", val: `$${result.price.toLocaleString()}` },
                        { label: "5yr costs", val: `$${result.totals[1].total.toLocaleString()}` },
                        { label: "5yr TCO", val: `$${yourTCO5.toLocaleString()}`, gold: true },
                      ].map(item => (
                        <div key={item.label} style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 10, color: "#8a8a72", fontFamily: "'DM Mono', monospace", textTransform: "uppercase" }}>{item.label}</div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: item.gold ? "#c8a84b" : "#f5f3e8" }}>{item.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Class cards */}
                  <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 4 }}>
                    {["budget","standard","luxury","performance"].map(cls => (
                      <ClassCompCard
                        key={cls} cls={cls} car={comparisons[cls]}
                        isSelected={selectedClass === cls}
                        onSelect={setSelectedClass}
                        yourTCO5={yourTCO5}
                      />
                    ))}
                  </div>

                  {/* Detail panel */}
                  {selectedClass && comparisons[selectedClass] && (
                    <ClassDetailPanel cls={selectedClass} car={comparisons[selectedClass]} />
                  )}

                  {/* 5yr TCO comparison bar chart */}
                  <div style={{ background: "#fffef7", border: "1px solid #d4d0b8", borderRadius: 14, padding: "20px 24px", marginTop: 20 }}>
                    <p style={{ fontSize: 11, fontFamily: "'DM Mono', monospace", color: "#8a8a72", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>5-year TCO visual comparison</p>
                    {(() => {
                      const items = [
                        { label: result.vehicleName, tco: yourTCO5, color: "#1a1a0f", isYours: true },
                        ...["budget","standard","luxury","performance"].map(cls => ({
                          label: comparisons[cls].name,
                          tco: comparisons[cls].price + comparisons[cls].totals[1].total,
                          color: CLASS_META[cls].color,
                          cls
                        }))
                      ];
                      const maxTco = Math.max(...items.map(i => i.tco));
                      return items.map(item => (
                        <div key={item.label} style={{ marginBottom: 12 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color: item.isYours ? "#1a1a0f" : "#5a5a45", fontWeight: item.isYours ? 600 : 400, maxWidth: "60%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {item.isYours ? "★ " : ""}{item.label}
                            </span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: item.color, fontFamily: "'DM Mono', monospace" }}>${item.tco.toLocaleString()}</span>
                          </div>
                          <div style={{ height: 8, background: "#e8e6d8", borderRadius: 4, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: Math.round((item.tco / maxTco) * 100) + "%", background: item.color, borderRadius: 4, transition: "width 1s cubic-bezier(0.34,1.56,0.64,1)", opacity: item.isYours ? 1 : 0.75 }} />
                          </div>
                        </div>
                      ));
                    })()}
                    <p style={{ fontSize: 11, color: "#8a8a72", marginTop: 12, fontStyle: "italic" }}>TCO = purchase price + 5-year depreciation, maintenance &amp; repair costs. Does not include fuel, insurance, or financing.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 11, fontFamily: "'DM Mono', monospace",
  color: "#8a8a72", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6
};

const inputStyle = {
  width: "100%", padding: "10px 12px", fontSize: 14,
  border: "1px solid #d4d0b8", borderRadius: 8, background: "#f5f3e8",
  color: "#1a1a0f", fontFamily: "'DM Sans', sans-serif",
  outline: "none", boxSizing: "border-box"
};
