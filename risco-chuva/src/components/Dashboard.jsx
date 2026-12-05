import { calcularPrioridade, nivel } from "../utils/prioridade";

const STATUS = [
  { valor: "novo", texto: "Novo" },
  { valor: "andamento", texto: "Em andamento" },
  { valor: "resolvido", texto: "Resolvido" },
];

export default function Dashboard({ reportes, emAlerta, onStatus }) {
  const lista = reportes
    .map((r) => ({ ...r, pontos: calcularPrioridade(r, emAlerta) }))
    .sort((a, b) => {
      const ra = (a.status ?? "novo") === "resolvido" ? 1 : 0;
      const rb = (b.status ?? "novo") === "resolvido" ? 1 : 0;
      return ra - rb || b.pontos - a.pontos; // resolvidos por último
    });

  const abertos = lista.filter((r) => (r.status ?? "novo") !== "resolvido").length;

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 16, background: "#f4f6f8", color: "#222" }}>
      <h2 style={{ marginTop: 0 }}>Painel da Defesa Civil</h2>
      <p>
        {abertos} ocorrências abertas
        {emAlerta ? ". Chuva forte prevista: encostas e alagamentos com prioridade elevada." : "."}
      </p>

      {lista.map((r) => {
        const n = nivel(r.pontos);
        const status = r.status ?? "novo";
        return (
          <div
            key={r.id}
            style={{
              display: "flex", gap: 12, alignItems: "center", background: "white",
              borderLeft: `6px solid ${n.cor}`, borderRadius: 6, padding: 12, marginBottom: 10,
              opacity: status === "resolvido" ? 0.5 : 1,
            }}
          >
            {r.foto && (
              <img src={r.foto} alt="Foto" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 4 }} />
            )}
            <div style={{ flex: 1 }}>
              <strong>{r.categoria}</strong>{" "}
              <span style={{ background: n.cor, color: "white", borderRadius: 4, padding: "2px 6px", fontSize: 12 }}>
                {n.texto}
              </span>
              <div>{r.descricao}</div>
              <small>
                👍 {r.confirmacoes ?? 0} confirmações · prioridade {r.pontos} · {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
              </small>
            </div>
            <select value={status} onChange={(e) => onStatus(r.id, e.target.value)}>
              {STATUS.map((s) => (
                <option key={s.valor} value={s.valor}>{s.texto}</option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}
