export function aNumeroSeguro(valor, fallback = 0) {
  const num = Number(valor);
  return Number.isFinite(num) ? num : fallback;
}

export function formatearHoras(valor) {
  const num = aNumeroSeguro(valor, 0);
  const decimas = Math.round(num * 10);
  const entero = Math.trunc(decimas / 10);
  const fraccion = Math.abs(decimas % 10);
  return fraccion === 0 ? String(entero) : `${entero}.${fraccion}`;
}