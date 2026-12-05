import { ORGAOS } from "./categorias";

// CONTAS DE DEMONSTRAÇÃO (simulação). Login de verdade exige back-end.
const contasOrgaos = Object.entries(ORGAOS).map(([chave, nome], i) => ({
  id: `o${i + 1}`,
  usuario: chave.toLowerCase(),
  senha: "1234",
  nome,
  papel: "orgao",
  orgao: nome,
}));

export const USUARIOS = [
  { id: "c1", usuario: "maria", senha: "1234", nome: "Maria (cidadã)", papel: "cidadao" },
  { id: "c2", usuario: "joao", senha: "1234", nome: "João (cidadão)", papel: "cidadao" },
  { id: "a1", usuario: "atendente", senha: "1234", nome: "Atendente da central", papel: "atendente" },
  ...contasOrgaos,
];

export function autenticar(usuario, senha) {
  const nome = usuario.trim().toLowerCase();
  return USUARIOS.find((u) => u.usuario === nome && u.senha === senha) ?? null;
}