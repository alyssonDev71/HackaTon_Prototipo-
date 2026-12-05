import { Fragment, useMemo, useState } from "react";
import { MapContainer, TileLayer, Circle, CircleMarker, Popup, Pane, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { getCategoria } from "../data/categorias";
import { urgenciaPorVotos } from "../utils/prioridade";
import { separar } from "../utils/camadas";
import { calcularZonas, distanciaM } from "../utils/calor";
import BotaoVotar from "./BotaoVotar";
import Legenda from "./Legenda";

const VERDE = "#27ae60";
const VERDE_ESCURO = "#145a32";
// Pontos individuais de relato ficam neutros: amarelo/laranja/vermelho são só do mapa de calor
const COR_RELATO = "#1f3a5f";

const STATUS_TEXTO = { novo: "Recebido", andamento: "Em andamento", resolvido: "Resolvido" };
const aberto = (r) => (r.status ?? "novo") !== "resolvido";
const fmt = (iso) => (iso ? new Date(iso).toLocaleString("pt-BR") : "—");

function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function PopupZona({ zona, historico }) {
  const porCategoria = {};
  zona.relatos.forEach((r) => {
    porCategoria[r.categoria] = (porCategoria[r.categoria] ?? 0) + 1;
  });

  return (
    <div style={{ maxHeight: 280, overflowY: "auto", minWidth: 250 }}>
      <strong style={{ color: zona.cor }}>● {zona.texto}</strong>
      <div><strong>{zona.quantidade}</strong> relato(s) aberto(s) nesta área</div>

      <div style={{ marginTop: 8 }}><strong>Categorias</strong></div>
      {Object.entries(porCategoria).map(([cat, qtd]) => (
        <div key={cat}><small>{qtd}× {cat}</small></div>
      ))}

      <div style={{ marginTop: 8 }}><strong>Relatos abertos</strong></div>
      {zona.relatos.map((r) => (
        <div key={r.id} style={{ marginBottom: 4 }}>
          <small>{fmt(r.criadoEm)} · {r.categoria}<br />{r.descricao}</small>
        </div>
      ))}

      <div style={{ marginTop: 8 }}><strong>Histórico da região</strong> ({historico.length})</div>
      {historico.map((r) => (
        <div key={r.id}>
          <small>{fmt(r.criadoEm)} · {r.categoria} · {STATUS_TEXTO[r.status ?? "novo"]}</small>
        </div>
      ))}
    </div>
  );
}

export default function MapView({ reportes, onMapClick, ponto, usuario, onVotar }) {
  const [mostrarRelatos, setMostrarRelatos] = useState(true);
  const [mostrarMelhorias, setMostrarMelhorias] = useState(true);

  // 1) separa as duas categorias
  const { relatos, melhorias } = useMemo(() => separar(reportes), [reportes]);
  const relatosAbertos = useMemo(() => relatos.filter(aberto), [relatos]);
  const melhoriasAbertas = useMemo(() => melhorias.filter(aberto), [melhorias]);

  // 2) o mapa de calor recebe SÓ as coordenadas dos relatos abertos
  const zonas = useMemo(() => {
    const coords = relatosAbertos.map((r) => ({ lat: r.lat, lng: r.lng }));
    return calcularZonas(coords).map((z) => ({ ...z, relatos: z.indices.map((i) => relatosAbertos[i]) }));
  }, [relatosAbertos]);

  return (
    <div style={{ position: "relative", height: "100%", width: "100%" }}>
      <MapContainer center={[-12.97, -38.48]} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onMapClick={onMapClick} />

        {/* CAMADA 1: RELATOS (calor + pontos) */}
        {mostrarRelatos && (
          <>
            <Pane name="calor" style={{ zIndex: 410 }}>
              {zonas.map((z) => {
                const historico = relatos
                  .filter((r) => distanciaM({ lat: r.lat, lng: r.lng }, z.centro) <= z.raio)
                  .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
                const centro = [z.centro.lat, z.centro.lng];
                return (
                  <Fragment key={`${z.centro.lat}_${z.centro.lng}`}>
                    <Circle
                      center={centro}
                      radius={z.raio}
                      bubblingMouseEvents={false}
                      pathOptions={{ stroke: false, fillColor: z.cor, fillOpacity: 0.22 }}
                    >
                      <Popup maxWidth={320}>
                        <PopupZona zona={z} historico={historico} />
                      </Popup>
                    </Circle>
                    <Circle
                      center={centro}
                      radius={z.raio * 0.66}
                      interactive={false}
                      pathOptions={{ stroke: false, fillColor: z.cor, fillOpacity: 0.22 }}
                    />
                    <Circle
                      center={centro}
                      radius={z.raio * 0.33}
                      interactive={false}
                      pathOptions={{ stroke: false, fillColor: z.cor, fillOpacity: 0.3 }}
                    />
                  </Fragment>
                );
              })}
            </Pane>

            <Pane name="relatos" style={{ zIndex: 430 }}>
              {relatosAbertos.map((r) => {
                const info = getCategoria(r.categoria);
                const urg = urgenciaPorVotos(r.confirmacoes ?? 0);
                return (
                  <CircleMarker
                    key={r.id}
                    center={[r.lat, r.lng]}
                    radius={6}
                    bubblingMouseEvents={false}
                    pathOptions={{ color: "white", weight: 2, fillColor: COR_RELATO, fillOpacity: 1 }}
                  >
                    <Popup>
                      <strong>{r.categoria}</strong>
                      <div><small>Órgão responsável: {r.orgao ?? info.orgao}</small></div>
                      <div><small>Urgência pela comunidade: <strong>{urg.texto}</strong></small></div>
                      <div><small>{fmt(r.criadoEm)}</small></div>
                      <div>{r.descricao}</div>
                      {r.foto && (
                        <img src={r.foto} alt="Foto do relato" style={{ width: 160, marginTop: 6, borderRadius: 4, display: "block" }} />
                      )}
                      <BotaoVotar r={r} usuario={usuario} melhoria={false} onVotar={onVotar} />
                    </Popup>
                  </CircleMarker>
                );
              })}
            </Pane>
          </>
        )}

        {/* CAMADA 2: MELHORIAS (sempre verde, nunca entra no calor) */}
        {mostrarMelhorias && (
          <Pane name="melhorias" style={{ zIndex: 420 }}>
            {melhoriasAbertas.map((m) => {
              const info = getCategoria(m.categoria);
              return (
                <Fragment key={m.id}>
                  <CircleMarker
                    center={[m.lat, m.lng]}
                    radius={11}
                    bubblingMouseEvents={false}
                    pathOptions={{ color: VERDE_ESCURO, weight: 3, fillColor: VERDE, fillOpacity: 0.95 }}
                  >
                    <Popup>
                      <strong style={{ color: VERDE }}>🟢 Oportunidade de melhoria</strong>
                      <div><strong>{m.categoria}</strong></div>
                      <div><small>Órgão responsável: {m.orgao ?? info.orgao}</small></div>
                      {m.tipoLocal && <div><small>Local: {m.tipoLocal} · Motivo: {m.motivo}</small></div>}
                      <div><small>{fmt(m.criadoEm)}</small></div>
                      <div>{m.descricao}</div>
                      {m.foto && (
                        <img src={m.foto} alt="Foto" style={{ width: 160, marginTop: 6, borderRadius: 4, display: "block" }} />
                      )}
                      <BotaoVotar r={m} usuario={usuario} melhoria={true} onVotar={onVotar} />
                    </Popup>
                  </CircleMarker>
                  <CircleMarker
                    center={[m.lat, m.lng]}
                    radius={3}
                    interactive={false}
                    pathOptions={{ stroke: false, fillColor: "white", fillOpacity: 1 }}
                  />
                </Fragment>
              );
            })}
          </Pane>
        )}

        {ponto && (
          <CircleMarker
            center={[ponto.lat, ponto.lng]}
            radius={10}
            pathOptions={{ color: "#2980b9", fillColor: "#2980b9", fillOpacity: 0.5 }}
          />
        )}
      </MapContainer>

      <Legenda
        mostrarRelatos={mostrarRelatos}
        onRelatos={setMostrarRelatos}
        mostrarMelhorias={mostrarMelhorias}
        onMelhorias={setMostrarMelhorias}
        totalRelatos={relatosAbertos.length}
        totalMelhorias={melhoriasAbertas.length}
      />
    </div>
  );
}