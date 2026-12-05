import { useState } from "react";
import { calcularPrioridade, nivel, NIVEIS_ORGAO } from "../utils/prioridade";
import { ORGAOS } from "../data/categorias";

const STATUS = [
  { valor: "novo", texto: "Novo" },
  { valor: "andamento", texto: "Em andamento" },
  { valor: "resolvido", texto: "Resolvido" },
];

const fmt = (iso) => (iso ? new Date(iso).toLocaleString("pt-BR") : "—");
const th = { textAlign: "left", padding: 8, background: "#2c3e50", color: "white", whiteSpace: "nowrap" };
const td = { padding: 8, borderBottom: "1px solid #ddd", verticalAlign: "top" };

export default function Dashboard({ reportes, usuario, emAlerta, onStatus, onNivel }) {
  const [filtro, setFiltro] = useState(usuario.orgao);

  const lista = reportes
    .filter((r) => filtro === "Todos" || r.orgao === filtro)
    .map((r) => ({ ...r, pontos: calcularPrioridade(r, emAlerta) }))
    .sort((a, b) => {
      const ra = (a.status ?? "novo") === "resolvido" ? 1 : 0;
      const rb = (b.status ?? "novo") === "resolvido" ? 1 : 0;
      return ra - rb || b.pontos - a.pontos;
    });

  const abertos = lista.filter((r) => (r.status ?? "novo") !== "resolvido").length;

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 16, background: "#f4f6f8", color: "#222" }}>
      <h2 style={{ marginTop: 0 }}>Painel — {usuario.orgao}</h2>

      <label>
        Mostrar:{" "}
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option>Todos</option>
          {Object.values(ORGAOS).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>

      <p>
        {abertos} ocorrências abertas. Você só altera as do seu órgão; as demais são para acompanhamento.
        {emAlerta ? " Chuva forte prevista: relatos sensíveis à chuva com prioridade elevada." : ""}
      </p>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}>
          <thead>
            <tr>
              <th style={th}>Protocolo</th>
              <th style={th}>Relatos existentes</th>
              <th style={th}>Última atualização</th>
              <th style={th}>Status</th>
              <th style={th}>Local</th>
              <th style={th}>Órgão inicial</th>
              <th style={th}>Ocorrência</th>
              <th style={th}>Nível (órgão)</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((r) => {
              const minha = r.orgao === usuario.orgao;
              const n = nivel(r.pontos);
              const status = r.status ?? "novo";

              return (
                <tr key={r.id} style={{ opacity: status === "resolvido" ? 0.5 : 1 }}>
                  <td style={{ ...td, borderLeft: `6px solid ${n.cor}`, whiteSpace: "nowrap" }}>
                    <strong>{r.protocolo}</strong>
                  </td>
                  <td style={td}>{1 + (r.confirmacoes ?? 0)}</td>
                  <td style={td}>{fmt(r.atualizadoEm)}</td>
                  <td style={td}>
                    <select value={status} disabled={!minha} onChange={(e) => onStatus(r.id, e.target.value)}>
                      {STATUS.map((s) => (
                        <option key={s.valor} value={s.valor}>{s.texto}</option>
                      ))}
                    </select>
                  </td>
                  <td style={td}>
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=17/${r.lat}/${r.lng}`}
                      target="_blank" rel="noreferrer"
                    >
                      {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                    </a>
                  </td>
                  <td style={td}>{r.orgaoInicial ?? r.orgao}</td>
                  <td style={td}>
                    <div style={{ display: "flex", gap: 8 }}>
                      {r.foto && (
                        <img src={r.foto} alt="Foto" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 4 }} />
                      )}
                      <div>
                        <strong>{r.categoria}</strong>
                        <div>{r.descricao}</div>
                        {r.tipoLocal && <div><small>Local: {r.tipoLocal} · Motivo: {r.motivo}</small></div>}
                        {r.canal === "Telefone" && r.solicitante && (
                          <div><small>📞 Via atendente: {r.solicitante.nome} · {r.solicitante.telefone}</small></div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={td}>
                    <select value={r.gravidade ?? 0} disabled={!minha} onChange={(e) => onNivel(r.id, e.target.value)}>
                      {NIVEIS_ORGAO.map((o) => (
                        <option key={o.valor} value={o.valor}>{o.texto}</option>
                      ))}
                    </select>
                    <div><small>Prioridade: {n.texto}</small></div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}