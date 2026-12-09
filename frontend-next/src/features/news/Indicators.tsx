"use client";

import { useIndicators } from "./hooks";

export function IndicatorsPanel() {
  const { temp, sky, usd, eur } = useIndicators();
  const rows = [
    ["São Paulo", temp],
    ["Dólar", usd],
    ["Euro", eur],
  ];

  return (
    <>
      <h2 className="column-head">
        Indicadores <small>tempo real</small>
      </h2>
      <div className="indicators">
        {rows.map(([label, value]) => (
          <div className="indicator" key={label}>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
          </div>
        ))}
      </div>
      {sky && <p className="byline indicators-note">Céu: {sky}</p>}
    </>
  );
}
