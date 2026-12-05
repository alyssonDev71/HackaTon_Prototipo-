import { useState } from "react";
import { autenticar, USUARIOS } from "../data/usuarios";

export default function Login({ onEntrar, onCancelar }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  function entrar() {
    const u = autenticar(usuario, senha);
    if (u) onEntrar(u);
    else setErro("Usuário ou senha incorretos.");
  }

  const campo = { display: "block", width: "100%", marginBottom: 10, padding: 8, boxSizing: "border-box" };

  return (
    <div
      style={{
        minHeight: "100%", display: "flex", justifyContent: "center", alignItems: "center",
        background: "#f4f6f8", color: "#222", padding: 16, boxSizing: "border-box",
      }}
    >
      <div style={{ background: "white", padding: 24, borderRadius: 8, width: 340, boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}>
        <h2 style={{ marginTop: 0 }}>Entrar</h2>
        <input style={campo} placeholder="Usuário" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
        <input
          style={campo} type="password" placeholder="Senha" value={senha}
          onChange={(e) => setSenha(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && entrar()}
        />
        {erro && <div style={{ color: "#c0392b", marginBottom: 10 }}>{erro}</div>}
        <button onClick={entrar} style={{ marginRight: 8 }}>Entrar</button>
        <button onClick={onCancelar}>Voltar</button>
        <hr />
        <small>
          <strong>Contas de demonstração</strong> (senha de todas: 1234)
          <br />
          {USUARIOS.map((u) => `${u.usuario} (${u.papel})`).join(" · ")}
        </small>
      </div>
    </div>
  );
}