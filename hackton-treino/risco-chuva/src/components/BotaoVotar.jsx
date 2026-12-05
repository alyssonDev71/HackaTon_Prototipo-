import { LIMITE_CONFIRMACOES } from "../data/categorias";

export default function BotaoVotar({ r, usuario, melhoria, onVotar }) {
  // só cidadãos votam; atendentes e órgãos não veem o botão
  if (usuario && usuario.papel !== "cidadao") return null;

  const qtd = r.confirmacoes ?? 0;
  const jaVotou = !!usuario && (r.votantes ?? []).includes(usuario.id);
  const cheio = qtd >= LIMITE_CONFIRMACOES;

  let rotulo = melhoria ? "👍 Apoio essa sugestão" : "👍 Também vejo esse problema";
  let desativado = false;

  if (!usuario) {
    rotulo = "🔒 Entre para votar";
    desativado = true;
  } else if (jaVotou) {
    rotulo = "✔ Você já apoiou";
    desativado = true;
  } else if (cheio) {
    rotulo = "Limite de apoios atingido";
    desativado = true;
  }

  return (
    <button style={{ marginTop: 8 }} disabled={desativado} onClick={() => onVotar(r.id)}>
      {rotulo}
    </button>
  );
}