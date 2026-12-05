// Mapa de calor: recebe SOMENTE coordenadas de relatos: [{ lat, lng }, ...]

export const DISTANCIA_ZONA_M = 500; // relatos até 500 m uns dos outros formam uma zona
export const LIMIAR_MODERADA = 3; // a partir de 3 relatos: laranja
export const LIMIAR_ALTA = 5; // a partir de 5 relatos: vermelho

export function distanciaM(a, b) {
  const R = 6371000;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function intensidade(qtd) {
  if (qtd >= LIMIAR_ALTA) return { chave: "alta", texto: "Alta concentração", cor: "#e74c3c" };
  if (qtd >= LIMIAR_MODERADA) return { chave: "moderada", texto: "Concentração moderada", cor: "#e67e22" };
  return { chave: "baixa", texto: "Baixa concentração", cor: "#f1c40f" };
}

export function calcularZonas(coords) {
  // agrupa pontos próximos (union-find)
  const pai = coords.map((_, i) => i);
  const achar = (i) => {
    while (pai[i] !== i) {
      pai[i] = pai[pai[i]];
      i = pai[i];
    }
    return i;
  };

  for (let i = 0; i < coords.length; i++) {
    for (let j = i + 1; j < coords.length; j++) {
      if (distanciaM(coords[i], coords[j]) <= DISTANCIA_ZONA_M) {
        pai[achar(i)] = achar(j);
      }
    }
  }

  const grupos = {};
  coords.forEach((_, i) => {
    const raiz = achar(i);
    if (!grupos[raiz]) grupos[raiz] = [];
    grupos[raiz].push(i);
  });

  return Object.values(grupos).map((indices) => {
    const membros = indices.map((i) => coords[i]);
    const centro = {
      lat: membros.reduce((s, m) => s + m.lat, 0) / membros.length,
      lng: membros.reduce((s, m) => s + m.lng, 0) / membros.length,
    };
    const maisLonge = Math.max(...membros.map((m) => distanciaM(centro, m)));
    return {
      centro,
      raio: Math.max(300, maisLonge + 250),
      quantidade: indices.length,
      indices,
      ...intensidade(indices.length),
    };
  });
}