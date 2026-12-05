// Calcula a prioridade de um reporte
export function calcularPrioridade(r, emAlerta) {
  let pontos = r.gravidade * 10 + (r.confirmacoes ?? 0) * 3;

  const sensivelAChuva =
    r.categoria === "Encosta com rachadura" || r.categoria === "Alagamento";
  if (emAlerta && sensivelAChuva) pontos += 20;

  return pontos;
}

export function nivel(pontos) {
  if (pontos >= 40) return { texto: "Urgente", cor: "#e74c3c" };
  if (pontos >= 25) return { texto: "Alta", cor: "#e67e22" };
  return { texto: "Normal", cor: "#f1c40f" };
}