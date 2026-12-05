export const LIMITE_CONFIRMACOES = 50;

export const ORGAOS = {
  defesaCivil: "Defesa Civil",
  eletrica: "Infraestrutura elétrica",
  arborizacao: "Arborização urbana",
  drenagem: "Drenagem urbana",
  limpeza: "Limpeza urbana",
  ambiente: "Meio ambiente",
};

export const CATEGORIAS = [
  // Riscos e problemas
  { nome: "Encosta com rachadura", grupo: "risco", orgao: ORGAOS.defesaCivil, sensivelChuva: true },
  { nome: "Alagamento", grupo: "risco", orgao: ORGAOS.defesaCivil, sensivelChuva: true },
  { nome: "Erosão do solo", grupo: "risco", orgao: ORGAOS.defesaCivil, sensivelChuva: true },
  { nome: "Muro de contenção danificado", grupo: "risco", orgao: ORGAOS.defesaCivil, sensivelChuva: true },
  { nome: "Árvore com risco de queda", grupo: "risco", orgao: ORGAOS.arborizacao, sensivelChuva: true },
  { nome: "Poste ou fiação em situação de risco", grupo: "risco", orgao: ORGAOS.eletrica, sensivelChuva: true },
  { nome: "Bueiro entupido", grupo: "risco", orgao: ORGAOS.drenagem, sensivelChuva: true },
  { nome: "Água da chuva sem escoamento", grupo: "risco", orgao: ORGAOS.drenagem, sensivelChuva: true },
  { nome: "Lixo acumulado", grupo: "risco", orgao: ORGAOS.limpeza, sensivelChuva: false },
  // Melhorias ambientais
  { nome: "Local indicado para plantio de árvores", grupo: "melhoria", orgao: ORGAOS.ambiente, sensivelChuva: false },
  { nome: "Área com pouca arborização", grupo: "melhoria", orgao: ORGAOS.arborizacao, sensivelChuva: false },
  { nome: "Espaço público que precisa de revitalização", grupo: "melhoria", orgao: ORGAOS.ambiente, sensivelChuva: false },
  { nome: "Área de preservação degradada", grupo: "melhoria", orgao: ORGAOS.ambiente, sensivelChuva: false },
  { nome: "Local para jardim de chuva", grupo: "melhoria", orgao: ORGAOS.ambiente, sensivelChuva: false },
  { nome: "Necessidade de ponto de coleta seletiva", grupo: "melhoria", orgao: ORGAOS.limpeza, sensivelChuva: false },
];

export const TIPOS_LOCAL = ["Calçada", "Praça", "Terreno público", "Canteiro", "Outro"];
export const MOTIVOS = ["Falta de sombra", "Calor excessivo", "Pouca vegetação", "Melhoria ambiental"];

export function getCategoria(nome) {
  return (
    CATEGORIAS.find((c) => c.nome === nome) ?? {
      nome, grupo: "risco", orgao: ORGAOS.defesaCivil, sensivelChuva: false,
    }
  );
}