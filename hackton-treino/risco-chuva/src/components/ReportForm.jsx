import { useState } from "react";
import { CATEGORIAS, TIPOS_LOCAL, MOTIVOS, getCategoria } from "../data/categorias";

export default function ReportForm({ ponto, atendente, onEnviar, onCancelar }) {
  const [categoria, setCategoria] = useState(CATEGORIAS[0].nome);
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState(null);
  const [tipoLocal, setTipoLocal] = useState(TIPOS_LOCAL[0]);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [nomeSol, setNomeSol] = useState("");
  const [telSol, setTelSol] = useState("");

  const info = getCategoria(categoria);
  const melhoria = info.grupo === "melhoria";
  const faltaDados = atendente && (!nomeSol.trim() || !telSol.trim());

  function lerFoto(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setFoto(leitor.result);
    leitor.readAsDataURL(arquivo);
  }

  function enviar() {
    const novo = {
      categoria,
      gravidade: 0, // quem define o nível é o órgão
      descricao,
      foto,
      lat: ponto.lat,
      lng: ponto.lng,
      orgao: info.orgao,
      canal: atendente ? "Telefone" : "Site",
    };
    if (atendente) novo.solicitante = { nome: nomeSol.trim(), telefone: telSol.trim() };
    if (melhoria) {
      novo.tipoLocal = tipoLocal;
      novo.motivo = motivo;
    }
    onEnviar(novo);
  }

  const campo = { display: "block", width: "100%", marginBottom: 8, boxSizing: "border-box" };

  return (
    <div>
      <strong>{atendente ? "📞 Novo relato por telefone" : "Novo relato"}</strong>

      {atendente && (
        <div style={{ marginTop: 8 }}>
          <label>Nome do cidadão</label>
          <input style={campo} value={nomeSol} onChange={(e) => setNomeSol(e.target.value)} />
          <label>Telefone</label>
          <input style={campo} value={telSol} onChange={(e) => setTelSol(e.target.value)} />
        </div>
      )}

      <label style={{ display: "block", marginTop: 8 }}>Tipo</label>
      <select style={campo} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
        <optgroup label="Riscos e problemas">
          {CATEGORIAS.filter((c) => c.grupo === "risco").map((c) => (
            <option key={c.nome}>{c.nome}</option>
          ))}
        </optgroup>
        <optgroup label="Melhorias ambientais">
          {CATEGORIAS.filter((c) => c.grupo === "melhoria").map((c) => (
            <option key={c.nome}>{c.nome}</option>
          ))}
        </optgroup>
      </select>
      <small style={{ display: "block", marginBottom: 8 }}>
        ➡️ Será encaminhado para: <strong>{info.orgao}</strong>
      </small>

      {melhoria && (
        <>
          <label>Tipo de local</label>
          <select style={campo} value={tipoLocal} onChange={(e) => setTipoLocal(e.target.value)}>
            {TIPOS_LOCAL.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>

          <label>Motivo da indicação</label>
          <select style={campo} value={motivo} onChange={(e) => setMotivo(e.target.value)}>
            {MOTIVOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </>
      )}

      <label>{melhoria ? "Descrição / sugestão" : "Descrição do problema"}</label>
      <textarea style={campo} rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} />

      <label>Foto</label>
      <input style={campo} type="file" accept="image/*" onChange={lerFoto} />
      {foto && <img src={foto} alt="Prévia" style={{ width: "100%", borderRadius: 4, marginBottom: 8 }} />}

      <button onClick={enviar} disabled={faltaDados} style={{ marginRight: 8 }}>Enviar</button>
      <button onClick={onCancelar}>Cancelar</button>
    </div>
  );
}