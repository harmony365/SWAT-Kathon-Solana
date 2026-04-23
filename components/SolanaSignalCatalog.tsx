// Descripcion: components/SolanaSignalCatalog.tsx - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
"use client";
// @ts-nocheck
import { useMemo, useState } from "react";
import {
  SOLANA_SIGNAL_CATALOG,
  SOLANA_SIGNAL_CATALOG_META,
} from "./data/solanaSignalCatalogData";

const CATEGORY_LABELS = {
  program_control: "Program Control",
  account_model: "Account Model",
  token_spl: "Token SPL",
  defi_amm: "DeFi AMM",
  oracle: "Oracle",
  mev: "MEV / Jito",
  cpi: "CPI",
  bridge: "Bridge",
  governance: "Governance",
  behavioral: "Behavioral",
};

const SEVERITY_COLORS = {
  critical: "#ff2055",
  high: "#ff8a00",
  medium: "#00d4ff",
  low: "#00d4aa",
};

function severityColor(sev) {
  return SEVERITY_COLORS[sev] || "#64748b";
}

export default function SolanaSignalCatalog({ onBack }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const filteredSignals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SOLANA_SIGNAL_CATALOG.filter((signal) => {
      const byCategory = category === "all" || signal.category === category;
      if (!byCategory) return false;
      if (!q) return true;

      const blob = [
        signal.id,
        signal.category,
        signal.subcategory,
        signal.description,
        signal.detection_method,
        signal.program_id,
        signal.account_type,
        signal.rpc_method,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return blob.includes(q);
    });
  }, [search, category]);

  const signalsByCategory = useMemo(() => {
    const grouped = new Map();
    for (const signal of filteredSignals) {
      const key = signal.category || "uncategorized";
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(signal);
    }
    return grouped;
  }, [filteredSignals]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030712",
        backgroundImage: `
          radial-gradient(ellipse at 20% 10%, rgba(0,212,255,0.12) 0%, transparent 40%),
          radial-gradient(ellipse at 80% 90%, rgba(168,85,247,0.1) 0%, transparent 45%),
          repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.01) 40px, rgba(255,255,255,0.01) 41px),
          repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.01) 40px, rgba(255,255,255,0.01) 41px)
        `,
        color: "#e2e8f0",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      }}
    >
      <div
        style={{
          padding: "16px 24px",
          borderBottom: "1px solid rgba(0,212,255,0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(3,7,18,0.9)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={onBack}
            style={{
              background: "transparent",
              border: "1px solid rgba(0,212,255,0.35)",
              borderRadius: 4,
              color: "#00d4ff",
              padding: "6px 12px",
              cursor: "pointer",
              marginRight: 14,
              fontSize: 12,
              fontFamily: "monospace",
            }}
          >
            ⟵ VOLVER
          </button>
          <div style={{ fontSize: 22, color: "#00d4ff" }}>⬡</div>
          <div>
            <div style={{ fontSize: 14, letterSpacing: 1, fontWeight: "bold" }}>
              SOLANA SIGNAL CATALOG
            </div>
            <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 2 }}>
              SWAT PROTOCOL · DSL READY · v{SOLANA_SIGNAL_CATALOG_META.catalogVersion}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 10, color: "#64748b" }}>
          <span>
            CHAIN: <span style={{ color: "#00d4ff" }}>{SOLANA_SIGNAL_CATALOG_META.chain}</span>
          </span>
          <span>
            SIGNALS: <span style={{ color: "#facc15" }}>{SOLANA_SIGNAL_CATALOG_META.totalSignals}</span>
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 18px 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
            gap: 8,
            marginBottom: 14,
          }}
        >
          {[
            ["Total", SOLANA_SIGNAL_CATALOG_META.totalSignals, "#facc15"],
            ["Critical", SOLANA_SIGNAL_CATALOG_META.countsBySeverity.critical || 0, "#ff2055"],
            ["High", SOLANA_SIGNAL_CATALOG_META.countsBySeverity.high || 0, "#ff8a00"],
            ["Medium", SOLANA_SIGNAL_CATALOG_META.countsBySeverity.medium || 0, "#00d4ff"],
            ["Low", SOLANA_SIGNAL_CATALOG_META.countsBySeverity.low || 0, "#00d4aa"],
          ].map(([label, value, color]) => (
            <div
              key={label}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 6,
                padding: "12px 10px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 24, color, fontWeight: "bold", lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 1.5, marginTop: 2 }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por id, descripción, categoría, programa..."
          style={{
            width: "100%",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 6,
            padding: "10px 12px",
            color: "#e2e8f0",
            fontFamily: "monospace",
            fontSize: 12,
            marginBottom: 10,
            outline: "none",
          }}
        />

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          <button
            onClick={() => setCategory("all")}
            style={{
              padding: "5px 10px",
              borderRadius: 4,
              fontSize: 10,
              fontFamily: "monospace",
              cursor: "pointer",
              border: `1px solid ${category === "all" ? "#00d4ff" : "#334155"}`,
              color: category === "all" ? "#00d4ff" : "#64748b",
              background: category === "all" ? "rgba(0,212,255,0.12)" : "transparent",
            }}
          >
            ALL
          </button>
          {SOLANA_SIGNAL_CATALOG_META.categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "5px 10px",
                borderRadius: 4,
                fontSize: 10,
                fontFamily: "monospace",
                cursor: "pointer",
                border: `1px solid ${category === cat ? "#00d4ff" : "#334155"}`,
                color: category === cat ? "#00d4ff" : "#64748b",
                background: category === cat ? "rgba(0,212,255,0.12)" : "transparent",
              }}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>

        <div style={{ color: "#64748b", fontSize: 10, marginBottom: 14 }}>
          {filteredSignals.length} signal{filteredSignals.length === 1 ? "" : "s"}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {Array.from(signalsByCategory.entries()).map(([cat, list]) => (
            <div
              key={cat}
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                overflow: "hidden",
                background: "rgba(255,255,255,0.015)",
              }}
            >
              <div
                style={{
                  padding: "10px 14px",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: "bold", letterSpacing: 0.6 }}>
                  {CATEGORY_LABELS[cat] || cat}
                </div>
                <div style={{ fontSize: 10, color: "#64748b" }}>{list.length}</div>
              </div>

              {list.map((signal, index) => {
                const open = expandedId === signal.id;
                const sevColor = severityColor(signal.severity_hint);
                return (
                  <div
                    key={signal.id}
                    style={{
                      borderTop: index === 0 ? "none" : "1px solid rgba(255,255,255,0.05)",
                      background: open ? "rgba(255,255,255,0.03)" : "transparent",
                    }}
                  >
                    <button
                      onClick={() => setExpandedId(open ? null : signal.id)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        border: "none",
                        background: "transparent",
                        color: "inherit",
                        padding: "12px 14px",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <div style={{ flex: 1, minWidth: 220, fontSize: 12, color: "#e2e8f0", fontWeight: "bold" }}>
                          {signal.id}
                        </div>
                        <span
                          style={{
                            fontSize: 9,
                            color: sevColor,
                            border: `1px solid ${sevColor}66`,
                            background: `${sevColor}1a`,
                            padding: "2px 7px",
                            borderRadius: 3,
                            textTransform: "uppercase",
                            letterSpacing: 0.6,
                          }}
                        >
                          {signal.severity_hint}
                        </span>
                        <span
                          style={{
                            fontSize: 9,
                            color: "#facc15",
                            border: "1px solid rgba(250,204,21,0.35)",
                            background: "rgba(250,204,21,0.08)",
                            padding: "2px 7px",
                            borderRadius: 3,
                          }}
                        >
                          w {(signal.default_weight ?? 0).toFixed(2)}
                        </span>
                        <span style={{ color: "#64748b", fontSize: 12 }}>{open ? "▾" : "▸"}</span>
                      </div>
                    </button>

                    {open && (
                      <div style={{ padding: "0 14px 12px" }}>
                        <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.65, marginBottom: 10 }}>
                          {signal.description}
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 8 }}>
                          {[
                            ["Detection", signal.detection_method],
                            ["Instruction", signal.instruction],
                            ["Program ID", signal.program_id],
                            ["Account Type", signal.account_type],
                            ["RPC Method", signal.rpc_method],
                            ["Subcategory", signal.subcategory],
                          ]
                            .filter(([, val]) => !!val)
                            .map(([label, val]) => (
                              <div
                                key={label}
                                style={{
                                  border: "1px solid rgba(255,255,255,0.09)",
                                  background: "rgba(0,0,0,0.22)",
                                  borderRadius: 6,
                                  padding: "8px 9px",
                                }}
                              >
                                <div style={{ fontSize: 9, color: "#64748b", letterSpacing: 1, marginBottom: 4 }}>
                                  {label}
                                </div>
                                <div style={{ fontSize: 10, color: "#cbd5e1", lineHeight: 1.5, wordBreak: "break-word" }}>
                                  {val}
                                </div>
                              </div>
                            ))}
                        </div>

                        {signal.incident_ref && (
                          <div
                            style={{
                              marginTop: 8,
                              fontSize: 10,
                              lineHeight: 1.5,
                              color: "#ff8ea0",
                              border: "1px solid rgba(255,32,85,0.35)",
                              background: "rgba(255,32,85,0.08)",
                              borderRadius: 6,
                              padding: "8px 9px",
                            }}
                          >
                            Incident: {signal.incident_ref}
                          </div>
                        )}

                        {signal.false_positive && (
                          <div
                            style={{
                              marginTop: 8,
                              fontSize: 10,
                              lineHeight: 1.5,
                              color: "#fbbf24",
                              border: "1px solid rgba(251,191,36,0.35)",
                              background: "rgba(251,191,36,0.08)",
                              borderRadius: 6,
                              padding: "8px 9px",
                            }}
                          >
                            False Positive: {signal.false_positive}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
