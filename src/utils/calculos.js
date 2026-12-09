const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function redondear(valor, decimales = 2) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return 0;
  const factor = Math.pow(10, decimales);
  return Math.round(num * factor) / factor;
}

export function obtenerValorHora(config = {}) {
  const basico = Number(config?.basico) || 0;
  const tieneAsignacion = config?.asignacion === "si";
  const montoAsignacion = tieneAsignacion
    ? Number(config?.montoAsignacion) || 0
    : 0;

  if (basico <= 0 && montoAsignacion <= 0) return 0;
  return redondear((basico + montoAsignacion) / 240, 4);
}

export function calcularDiferenciaHoras(inicio = "", fin = "") {
  if (!REGEX_HORA.test(inicio) || !REGEX_HORA.test(fin)) return 0;

  const [hI, mI] = inicio.split(":").map(Number);
  const [hF, mF] = fin.split(":").map(Number);

  const minInicio = hI * 60 + mI;
  let minFin = hF * 60 + mF;

  if (minFin <= minInicio) {
    minFin += 24 * 60;
  }

  return redondear((minFin - minInicio) / 60, 2);
}

export function calcularDesgloseHoras({
  horasExtras = 0,
  horasTurnoFeriado = 0,
  esFeriado = false,
  esDescanso = false,
  aplicarBreak = true,
}) {
  if (esDescanso) {
    return { totalHoras: 0, h25: 0, h35: 0, hFeriado: 0 };
  }

  const baseExtra = Math.max(0, Number(horasExtras) || 0);
  const baseFeriadoTurno = esFeriado
    ? Math.max(0, Number(horasTurnoFeriado) || 0)
    : 0;

  if (esFeriado) {
    const totalFeriado = redondear(
      baseExtra > 0 ? baseExtra : baseFeriadoTurno,
      1
    );
    return { totalHoras: 0, h25: 0, h35: 0, hFeriado: totalFeriado };
  }

  let total = baseExtra;
  if (aplicarBreak && total >= 6) {
    total = Math.max(0, total - 1);
  }

  total = redondear(total, 1);
  const h25 = redondear(Math.min(total, 2), 1);
  const h35 = redondear(Math.max(total - 2, 0), 1);

  return { totalHoras: total, h25, h35, hFeriado: 0 };
}

export function calcularPagoExtrasRegistro(registro = {}, valorHora = 0) {
  if (registro?.esDescanso || registro?.esFeriado) return 0;

  const vh = Number(valorHora) || 0;
  const total =
    (Number(registro?.h25) || 0) * vh * 1.25 +
    (Number(registro?.h35) || 0) * vh * 1.35;

  return redondear(total, 2);
}

export function calcularPagoFeriadoRegistro(
  registro = {},
  valorHora = 0,
  multiplicadorFeriado = 2
) {
  if (registro?.esDescanso) return 0;

  const vh = Number(valorHora) || 0;
  const mult =
    Number(multiplicadorFeriado) > 0 ? Number(multiplicadorFeriado) : 2;
  const hFer = Number(registro?.hFeriado) || 0;

  return redondear(hFer * vh * mult, 2);
}

export function calcularPagoRegistro(
  registro = {},
  valorHora = 0,
  multiplicadorFeriado = 2
) {
  if (registro?.esDescanso) return 0;
  if (registro?.esFeriado) {
    return calcularPagoFeriadoRegistro(registro, valorHora, multiplicadorFeriado);
  }
  return calcularPagoExtrasRegistro(registro, valorHora);
}

export function calcularResumenMensual(
  registros = [],
  mesSeleccionado = "",
  config = {}
) {
  const valorHora = obtenerValorHora(config);
  const multiplicadorFeriado =
    Number(config?.multiplicador) > 0 ? Number(config?.multiplicador) : 2;

  const iniciales = {
    valorHora,
    totalSoles: 0,
    montoFeriado: 0,
    totalHoras: 0,
    horas25: 0,
    horas35: 0,
    horasFeriado: 0,
  };

  if (!/^\d{4}-\d{2}$/.test(mesSeleccionado) || !Array.isArray(registros)) {
    return iniciales;
  }

  const acumulado = registros
    .filter(
      (reg) =>
        reg &&
        !reg.esDescanso &&
        typeof reg.fecha === "string" &&
        reg.fecha.slice(0, 7) === mesSeleccionado
    )
    .reduce((acum, reg) => {
      const h25 = Number(reg.h25) || 0;
      const h35 = Number(reg.h35) || 0;
      const hFer = Number(reg.hFeriado) || 0;

      acum.totalSoles += calcularPagoExtrasRegistro(reg, valorHora);
      acum.montoFeriado += calcularPagoFeriadoRegistro(
        reg,
        valorHora,
        multiplicadorFeriado
      );
      acum.totalHoras += h25 + h35;
      acum.horas25 += h25;
      acum.horas35 += h35;
      acum.horasFeriado += hFer;
      return acum;
    }, iniciales);

  return {
    valorHora,
    totalSoles: redondear(acumulado.totalSoles, 2),
    montoFeriado: redondear(acumulado.montoFeriado, 2),
    totalHoras: redondear(acumulado.totalHoras, 1),
    horas25: redondear(acumulado.horas25, 1),
    horas35: redondear(acumulado.horas35, 1),
    horasFeriado: redondear(acumulado.horasFeriado, 1),
  };
}