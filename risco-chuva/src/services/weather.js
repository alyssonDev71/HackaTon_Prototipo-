const URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=-12.97&longitude=-38.50" +
  "&hourly=precipitation&forecast_days=2&timezone=America/Bahia";

// Retorna a maior chuva (mm/h) prevista nas próximas 6 horas
export async function getMaxRainNext6h() {
  const res = await fetch(URL);
  if (!res.ok) throw new Error("Falha ao buscar previsão");
  const data = await res.json();
  const h = new Date().getHours();
  const next = data.hourly.precipitation.slice(h, h + 6);
  return Math.max(...next);
}