import { useEffect, useState } from "react";
import MapView from "./components/MapView";
import ReportForm from "./components/ReportForm";
import Dashboard from "./components/Dashboard";
import mockReportes from "./data/mock.json";
import { getMaxRainNext6h } from "./services/weather";

const LIMITE_MM = 5; // chuva forte (mm/h)

export default function App() {
  const [reportes, setReportes] = useState(mockReportes);
  const [ponto, setPonto] = useState(null);
  const [chuva, setChuva] = useState(null);
  const [simular, setSimular] = useState(false);
  const [aba, setAba] = useState("mapa"); // "mapa" ou "painel"

  useEffect(() => {
    getMaxRainNext6h().then(setChuva).catch(console.error);
  }, []);

  const chuvaAtual = simular ? 20 : chuva;
  const emAlerta = chuvaAtual !== null && chuvaAtual >= LIMITE_MM;

  const abertos = reportes.filter((r) => (r.status ?? "novo") !== "resolvido");

  function adicionar(novo) {
    setReportes([...reportes, { ...novo, confirmacoes: 0, status: "novo" }]);
    setPonto(null);
  }

  function confirmar(id) {
    setReportes(reportes.map((r) => (r.id === id ? { ...r, confirmacoes: (r.confirmacoes ?? 0) + 1 } : r)));
  }

  function mudarStatus(id, status) {
    setReportes(reportes.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  const botaoAba = (nome, texto) => (
    <button
      onClick={() => setAba(nome)}
      style={{
        marginRight: 8, padding: "6px 12px", border: "none", borderRadius: 4, cursor: "pointer",
        background: aba === nome ? "white" : "transparent", color: aba === nome ? "#222" : "white",
      }}
    >
      {texto}
    </button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <header style={{ padding: 12, background: emAlerta ? "#c0392b" : "#2c3e50", color: "white" }}>
        <div style={{ marginBottom: 8 }}>
          {botaoAba("mapa", "🗺️ Mapa")}
          {botaoAba("painel", "🛡️ Painel Defesa Civil")}
        </div>
        {emAlerta
          ? `⚠️ Chuva forte prevista (${chuvaAtual} mm/h). ${abertos.length} pontos de risco ativos.`
          : `Sem chuva forte prevista nas próximas 6h${chuva !== null ? ` (máx. ${chuva} mm/h)` : ""}`}
        <label style={{ marginLeft: 16, fontSize: 14 }}>
          <input type="checkbox" checked={simular} onChange={(e) => setSimular(e.target.checked)} />
          {" "}Modo demo: simular chuva forte
        </label>
      </header>

      {aba === "mapa" ? (
        <div style={{ flex: 1, position: "relative" }}>
          <MapView reportes={abertos} emAlerta={emAlerta} onMapClick={setPonto} ponto={ponto} onConfirmar={confirmar} />

          <div
            style={{
              position: "absolute", top: 10, right: 10, zIndex: 1000, width: 260,
              background: "white", color: "#222", padding: 12, borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            {ponto ? (
              <ReportForm ponto={ponto} onEnviar={adicionar} onCancelar={() => setPonto(null)} />
            ) : (
              <span>📍 Toque no mapa para marcar onde está o problema.</span>
            )}
          </div>
        </div>
      ) : (
        <Dashboard reportes={reportes} emAlerta={emAlerta} onStatus={mudarStatus} />
      )}
    </div>
  );
}