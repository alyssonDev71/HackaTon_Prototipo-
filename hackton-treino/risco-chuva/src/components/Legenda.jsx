import { LIMIAR_MODERADA, LIMIAR_ALTA } from "../utils/calor";

export default function Legenda({
  mostrarRelatos, onRelatos, mostrarMelhorias, onMelhorias, totalRelatos, totalMelhorias,
}) {
  return (
    <div
      style={{
        position: "absolute", left: 10, bottom: 24, zIndex: 1000, width: 250, fontSize: 13,
        background: "white", color: "#222", padding: 12, borderRadius: 8,
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      }}
    >
      <strong>Legenda</strong>

      <label style={{ display: "block", marginTop: 8 }}>
        <input type="checkbox" checked={mostrarRelatos} onChange={(e) => onRelatos(e.target.checked)} />{" "}
        <strong>Camada: Relatos</strong> ({totalRelatos} abertos)
      </label>
      <div
        style={{
          height: 10, borderRadius: 5, margin: "6px 0",
          background: "linear-gradient(to right, #f1c40f, #e67e22, #e74c3c)",
        }}
      />
      <div>🟡 Amarelo: baixa concentração de relatos (1 a {LIMIAR_MODERADA - 1})</div>
      <div>🟠 Laranja: concentração moderada ({LIMIAR_MODERADA} a {LIMIAR_ALTA - 1})</div>
      <div>🔴 Vermelho: alta concentração ({LIMIAR_ALTA} ou mais)</div>

      <label style={{ display: "block", marginTop: 10 }}>
        <input type="checkbox" checked={mostrarMelhorias} onChange={(e) => onMelhorias(e.target.checked)} />{" "}
        <strong>Camada: Melhorias</strong> ({totalMelhorias})
      </label>
      <div>🟢 Verde: pontos de melhoria</div>

      <small style={{ display: "block", marginTop: 8 }}>
        Pontos verdes não são relatos: não entram no índice nem no mapa de calor.
      </small>
    </div>
  );
}