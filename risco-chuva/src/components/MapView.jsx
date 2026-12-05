import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const COR = { 1: "#f1c40f", 2: "#e67e22", 3: "#e74c3c" };

function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function MapView({ reportes, emAlerta, onMapClick, ponto, onConfirmar }) {
  return (
    <MapContainer center={[-12.97, -38.48]} zoom={12} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onMapClick={onMapClick} />

      {reportes.map((r) => (
        <CircleMarker
          key={r.id}
          center={[r.lat, r.lng]}
          radius={emAlerta ? 14 : 9}
          bubblingMouseEvents={false}
          pathOptions={{ color: COR[r.gravidade], fillColor: COR[r.gravidade], fillOpacity: 0.7 }}
        >
          <Popup>
            <strong>{r.categoria}</strong>
            <br />
            {r.descricao}
            {r.foto && (
              <img src={r.foto} alt="Foto do reporte" style={{ width: 160, marginTop: 6, borderRadius: 4, display: "block" }} />
            )}
            <button style={{ marginTop: 8 }} onClick={() => onConfirmar(r.id)}>
              👍 Também vejo esse problema ({r.confirmacoes ?? 0})
            </button>
          </Popup>
        </CircleMarker>
      ))}

      {ponto && (
        <CircleMarker
          center={[ponto.lat, ponto.lng]}
          radius={10}
          pathOptions={{ color: "#2980b9", fillColor: "#2980b9", fillOpacity: 0.5 }}
        />
      )}
    </MapContainer>
  );
}