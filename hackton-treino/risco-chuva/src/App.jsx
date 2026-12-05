import { useEffect, useState } from "react";
import MapView from "./components/MapView";
import ReportForm from "./components/ReportForm";
import Dashboard from "./components/Dashboard";
import Recentes from "./components/Recentes";
import Login from "./components/Login";
import mockReportes from "./data/mock.json";
import { getMaxRainNext6h } from "./services/weather";
import { getCategoria, LIMITE_CONFIRMACOES } from "./data/categorias";

const LIMITE_MM = 5; // chuva forte (mm/h)
const VOTOS_EXEMPLO = [6, 3, 1, 12, 4]; // apoios de exemplo, só para a demo

function gerarProtocolo(n) {
  return `SSA-${new Date().getFullYear()}-${String(n).padStart(5, "0")}`;
}

function iniciais() {
  return mockReportes.map((r, i) => {
    const orgao = getCategoria(r.categoria).orgao;
    const criado = new Date(Date.now() - (i + 1) * 5 * 3600 * 1000).toISOString();
    return {
      ...r,
      orgao,
      orgaoInicial: orgao,
      protocolo: gerarProtocolo(i + 1),
      criadoEm: criado,
      atualizadoEm: criado,
      confirmacoes: VOTOS_EXEMPLO[i] ?? 0,
      votantes: [],
      status: "novo",
      canal: "Site",
    };
  });
}

export default function App() {
  const [reportes, setReportes] = useState(iniciais);
  const [ponto, setPonto] = useState(null);
  const [chuva, setChuva] = useState(null);
  const [simular, setSimular] = useState(false);
  const [aba, setAba] = useState("mapa"); // "mapa" | "recentes" | "painel"
  const [usuario, setUsuario] = useState(null);
  const [mostrarLogin, setMostrarLogin] = useState(false);

  useEffect(() => {
    getMaxRainNext6h().then(setChuva).catch(console.error);
  }, []);

  const chuvaAtual = simular ? 20 : chuva;
  const emAlerta = chuvaAtual !== null && chuvaAtual >= LIMITE_MM;

  const abertos = reportes.filter((r) => (r.status ?? "novo") !== "resolvido");
  const riscosAbertos = abertos.filter((r) => getCategoria(r.categoria).grupo === "risco");

  const podeReportar = usuario && (usuario.papel === "cidadao" || usuario.papel === "atendente");

  function adicionar(dados) {
    const agora = new Date().toISOString();
    setReportes([
      ...reportes,
      {
        ...dados,
        id: Date.now(),
        protocolo: gerarProtocolo(reportes.length + 1),
        orgaoInicial: dados.orgao,
        criadoEm: agora,
        atualizadoEm: agora,
        confirmacoes: 0,
        votantes: [],
        status: "novo",
      },
    ]);
    setPonto(null);
  }

  // um voto por conta, com limite por relato
  function votar(id) {
    if (!usuario || usuario.papel !== "cidadao") return;
    setReportes(
      reportes.map((r) => {
        if (r.id !== id) return r;
        const votantes = r.votantes ?? [];
        if (votantes.includes(usuario.id) || (r.confirmacoes ?? 0) >= LIMITE_CONFIRMACOES) return r;
        return {
          ...r,
          confirmacoes: (r.confirmacoes ?? 0) + 1,
          votantes: [...votantes, usuario.id],
          atualizadoEm: new Date().toISOString(),
        };
      })
    );
  }

  // só o órgão responsável altera status e nível
  function atualizar(id, campos) {
    if (usuario?.papel !== "orgao") return;
    setReportes(
      reportes.map((r) =>
        r.id === id && r.orgao === usuario.orgao
          ? { ...r, ...campos, atualizadoEm: new Date().toISOString() }
          : r
      )
    );
  }

  function sair() {
    setUsuario(null);
    setPonto(null);
    setAba("mapa");
  }

  if (mostrarLogin) {
    return (
      <Login
        onEntrar={(u) => {
          setUsuario(u);
          setMostrarLogin(false);
          setAba(u.papel === "orgao" ? "painel" : "mapa");
        }}
        onCancelar={() => setMostrarLogin(false)}
      />
    );
  }

  const botaoAba = (nome, texto) => (
    <button
      onClick={() => setAba(nome)}
      style={{
        padding: "6px 12px", border: "none", borderRadius: 4, cursor: "pointer",
        background: aba === nome ? "white" : "transparent", color: aba === nome ? "#222" : "white",
      }}
    >
      {texto}
    </button>
  );

  let mensagemLateral;
  if (!usuario) {
    mensagemLateral = (
      <span>
        🔒 Para reportar ou votar,{" "}
        <button onClick={() => setMostrarLogin(true)}>entre na sua conta</button>.
      </span>
    );
  } else if (usuario.papel === "atendente") {
    mensagemLateral = <span>📞 Atendimento: toque no mapa no local informado pelo cidadão.</span>;
  } else if (usuario.papel === "cidadao") {
    mensagemLateral = <span>📍 Toque no mapa para marcar um problema ou sugerir uma melhoria.</span>;
  } else {
    mensagemLateral = <span>🏛️ Os órgãos acompanham e atualizam as ocorrências na aba Painel.</span>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <header style={{ padding: 12, background: emAlerta ? "#c0392b" : "#2c3e50", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
          {botaoAba("mapa", "🗺️ Mapa")}
          {botaoAba("recentes", "🕒 Relatos recentes")}
          {usuario?.papel === "orgao" && botaoAba("painel", "🏛️ Painel dos órgãos")}
          <span style={{ marginLeft: "auto" }}>
            {usuario ? (
              <>
                👤 {usuario.nome} <button onClick={sair}>Sair</button>
              </>
            ) : (
              <button onClick={() => setMostrarLogin(true)}>Entrar</button>
            )}
          </span>
        </div>
        {emAlerta
          ? `⚠️ Chuva forte prevista (${chuvaAtual} mm/h). ${riscosAbertos.length} pontos de risco ativos.`
          : `Sem chuva forte prevista nas próximas 6h${chuva !== null ? ` (máx. ${chuva} mm/h)` : ""}`}
        <label style={{ marginLeft: 16, fontSize: 14 }}>
          <input type="checkbox" checked={simular} onChange={(e) => setSimular(e.target.checked)} />
          {" "}Modo demo: simular chuva forte
        </label>
      </header>

      <div style={{ padding: "6px 12px", background: "#d6eaf8", color: "#1b4f72", fontSize: 14 }}>
        📞 Dificuldade para usar o site? Ligue para a central de atendimento:{" "}
        <strong>0800 000 0000</strong> (número de exemplo) e um atendente faz o relato por você.
      </div>

      {aba === "mapa" && (
        <div style={{ flex: 1, position: "relative" }}>
          <MapView
            reportes={abertos}
            emAlerta={emAlerta}
            onMapClick={(p) => podeReportar && setPonto(p)}
            ponto={ponto}
            usuario={usuario}
            onVotar={votar}
          />

          <div
            style={{
              position: "absolute", top: 10, right: 10, zIndex: 1000, width: 270,
              maxHeight: "calc(100% - 20px)", overflowY: "auto",
              background: "white", color: "#222", padding: 12, borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            {ponto && podeReportar ? (
              <ReportForm
                ponto={ponto}
                atendente={usuario.papel === "atendente"}
                onEnviar={adicionar}
                onCancelar={() => setPonto(null)}
              />
            ) : (
              mensagemLateral
            )}
          </div>
        </div>
      )}

      {aba === "recentes" && <Recentes reportes={reportes} usuario={usuario} onVotar={votar} />}

      {aba === "painel" && usuario?.papel === "orgao" && (
        <Dashboard
          reportes={reportes}
          usuario={usuario}
          emAlerta={emAlerta}
          onStatus={(id, status) => atualizar(id, { status })}
          onNivel={(id, nivel) => atualizar(id, { gravidade: Number(nivel) })}
        />
      )}
    </div>
  );
}