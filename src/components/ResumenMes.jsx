function aNumeroSeguro(valor, fallback = 0) {
  const num = Number(valor);
  return Number.isFinite(num) ? num : fallback;
}

function formatearHoras(valor) {
  const num = aNumeroSeguro(valor, 0);
  const redondeado = Math.round(num * 10) / 10;
  return Number.isInteger(redondeado) ? String(redondeado) : redondeado.toFixed(1);
}

export function ResumenMes({
  mesSeleccionado = "",
  onCambiarMes,
  opcionesMeses = [],
  sinSueldoConfigurado = false,
  resumen = {
    totalSoles: 0,
    totalHoras: 0,
    horas25: 0,
    horas35: 0,
    horasFeriado: 0,
  },
}) {
  const totalSoles = aNumeroSeguro(resumen?.totalSoles, 0);
  const totalHorasTexto = formatearHoras(resumen?.totalHoras);
  const horas25Texto = formatearHoras(resumen?.horas25);
  const horas35Texto = formatearHoras(resumen?.horas35);
  const horasFeriadoTexto = formatearHoras(resumen?.horasFeriado);
  const tieneFeriado = aNumeroSeguro(resumen?.horasFeriado, 0) > 0;
  const listaOpciones = Array.isArray(opcionesMeses) ? opcionesMeses : [];

  return (
    <section className="resumen-card" aria-label="Resumen mensual de horas extras">
      <div className="resumen-header">
        <div>
          <span className="resumen-eyebrow">Consolidado mensual</span>
          <h2>Mis horas extras</h2>
        </div>

        <div className="resumen-mes-control">
          <label htmlFor="selectMes">Mes</label>
          <select
            id="selectMes"
            value={mesSeleccionado}
            onChange={(e) => onCambiarMes?.(e.target.value)}
          >
            {listaOpciones.map((op) => (
              <option key={op.value} value={op.value}>
                {op.texto}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="resumen-hero">
        <div className="resumen-monto num-tabular">
          S/ {totalSoles.toFixed(2)}
        </div>
        <p className="resumen-subtexto">
          <strong className="num-tabular">{totalHorasTexto} h</strong> extras este mes · estimado
        </p>
        {sinSueldoConfigurado && (
          <p className="texto-ayuda" style={{ marginTop: "6px", marginBottom: 0 }}>
            Configura tu sueldo básico en Configuración para calcular el monto estimado.
          </p>
        )}
      </div>

      <div className="desglose-cajitas">
        <div className="cajita-stat">
          <span className="cajita-tag">Tramo 1</span>
          <strong className="cajita-titulo">25%</strong>
          <span className="cajita-valor num-tabular">{horas25Texto} h</span>
        </div>

        <div className="cajita-stat">
          <span className="cajita-tag">Tramo 2</span>
          <strong className="cajita-titulo">35%</strong>
          <span className="cajita-valor num-tabular">{horas35Texto} h</span>
        </div>

        <div className={`cajita-stat ${tieneFeriado ? "cajita-feriado-activa" : ""}`}>
          <span className="cajita-tag">Especial</span>
          <strong className="cajita-titulo">Feriado</strong>
          <span className="cajita-valor num-tabular">{horasFeriadoTexto} h</span>
        </div>
      </div>
    </section>
  );
}