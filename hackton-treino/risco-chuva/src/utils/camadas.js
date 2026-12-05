import { getCategoria } from "../data/categorias";

export const ehMelhoria = (r) => getCategoria(r.categoria).grupo === "melhoria";

// REGRA OBRIGATÓRIA: relatos e pontos de melhoria nunca se misturam.
// Todo o mapa usa o resultado desta função.
export function separar(reportes) {
  return {
    relatos: reportes.filter((r) => !ehMelhoria(r)),
    melhorias: reportes.filter(ehMelhoria),
  };
}