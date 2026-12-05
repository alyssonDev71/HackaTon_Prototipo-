import { getCategoria } from "../data/categorias";

// Prioridade interna (usada no painel dos órgãos)
export function calcularPrioridade(r, emAlerta) {
  let pontos = (r.gravidade ?? 0) * 10 + Math.min(r.confirmacoes ?? 0, 10) * 3;
  if (emAlerta && getCategoria(r.categoria).sensivelChuva) pontos += 20;
  return pontos;
}

export function nivel(pontos) {
  if (pontos >= 40) return { texto: "Urgente", cor: "#e74c3c" };
  if (pontos >= 25) return { texto: "Alta", cor: "#e67e22" };
  return { texto: "Normal", cor: "#f1c40f" };
}

// Urgência que vem da comunidade: quanto mais votos, mais urgente
export function urgenciaPorVotos(votos) {
  if (votos >= 10) return { texto: "Urgente", cor: "#e74c3c" };
  if (votos >= 5) return { texto: "Alta", cor: "#e67e22" };
  if (votos >= 2) return { texto: "Média", cor: "#f1c40f" };
  return { texto: "Baixa", cor: "#7f8c8d" };
}

// Nível definido pelo órgão
export const NIVEIS_ORGAO = [
  { valor: 0, texto: "A definir" },
  { valor: 1, texto: "Baixa" },
  { valor: 2, texto: "Média" },
  { valor: 3, texto: "Alta" },
  { valor: 4, texto: "Crítica" },
];