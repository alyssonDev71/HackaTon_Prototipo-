import { useState } from "react";

const CATEGORIAS = [
  "Encosta com rachadura",
  "Alagamento",
  "Bueiro entupido",
  "Lixo acumulado",
];

export default function ReportForm({ ponto, onEnviar, onCancelar }) {
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [gravidade, setGravidade] = useState(2);
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState(null);

  function lerFoto(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setFoto(leitor.result);
    leitor.readAsDataURL(arquivo);
  }

  function enviar() {
    onEnviar({
      id: Date.now(),
      categoria,
      gravidade: Number(gravidade),
      descricao,
      foto,
      lat: ponto.lat,
      lng: ponto.lng,
    });
  }

  const campo = { display: "block", width: "100%", marginBottom: 8, boxSizing: "border-box" };

  return (
    <div>
      <strong>Novo reporte</strong>
      <label style={{ display: "block", marginTop: 8 }}>Tipo</label>
      <select style={campo} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
        {CATEGORIAS.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <label>Gravidade</label>
      <select style={campo} value={gravidade} onChange={(e) => setGravidade(e.target.value)}>
        <option value={1}>Baixa</option>
        <option value={2}>Média</option>
        <option value={3}>Alta</option>
      </select>

      <label>Descrição</label>
      <textarea style={campo} rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} />

      <label>Foto</label>
      <input style={campo} type="file" accept="image/*" onChange={lerFoto} />
      {foto && <img src={foto} alt="Prévia" style={{ width: "100%", borderRadius: 4, marginBottom: 8 }} />}

      <button onClick={enviar} style={{ marginRight: 8 }}>Enviar</button>
      <button onClick={onCancelar}>Cancelar</button>
    </div>
  );
}