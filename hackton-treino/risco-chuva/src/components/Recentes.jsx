import BotaoVotar from "./BotaoVotar";
import { getCategoria } from "../data/categorias";
import { urgenciaPorVotos } from "../utils/prioridade";

const STATUS_TEXTO = { novo: "Recebido", andamento: "Em andamento", resolvido: "Resolvido" };

export default function Recentes({ reportes, usuario, onVotar }) {
  const lista = [...reportes]
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
    .slice(0, 30);

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 16, background: "#f4f6f8", color: "#222" }}>
      <h2 style={{ marginTop: 0 }}>Relatos recentes</h2>

      {lista.map((r) => {
        const info = getCategoria(r.categoria);
        const melhoria = info.grupo === "melhoria";
        const urg = urgenciaPorVotos(r.confirmacoes ?? 0);
        const cor = melhoria ? "#27ae60" : urg.cor;

        return (
          <div
            key={r.id}
            style={{
              display: "flex", gap: 12, background: "white", borderLeft: `6px solid ${cor}`,
              borderRadius: 6, padding: 12, marginBottom: 10,
            }}
          >
            {r.foto && (
              <img src={r.foto} alt="Foto" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 4 }} />
            )}
            <div style={{ flex: 1 }}>
              <strong>{r.categoria}</strong>{" "}
              <span style={{ background: cor, color: "white", borderRadius: 4, padding: "2px 6px", fontSize: 12 }}>
                {melhoria ? "Sugestão de melhoria" : `Urgência: ${urg.texto}`}
              </span>
              <div><small>🏛️ {r.orgao} · {new Date(r.criadoEm).toLocaleString("pt-BR")} · {STATUS_TEXTO[r.status ?? "novo"]}</small></div>
              {r.tipoLocal && <div><small>Local: {r.tipoLocal} · Motivo: {r.motivo}</small></div>}
              <div>{r.descricao}</div>
              <BotaoVotar r={r} usuario={usuario} melhoria={melhoria} onVotar={onVotar} />
            </div>
          </div>
        );
      })}
    </div>
  );
}