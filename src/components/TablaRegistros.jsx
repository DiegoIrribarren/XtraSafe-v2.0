import { calcularPagoRegistro, obtenerValorHora } from "../utils/calculos";

const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function formatearFechaCorta(fechaISO = "") {
  const texto = String(fechaISO || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return texto;
  const [anio, mes, dia] = texto.split("-");
  const mesIdx = Number(mes) - 1;
  return `${dia}-${MESES_CORTOS[mesIdx] || mes}-${anio.slice(-2)}`;
}

function aNumeroSeguro(valor, fallback = 0) {
  const num = Number(valor);
  return Number.isFinite(num) ? num : fallback;
}

function formatearHoras(valor) {
  const num = aNumeroSeguro(valor, 0);
  const decimas = Math.round(num * 10);
  const entero = Math.trunc(decimas / 10);
  const fraccion = Math.abs(decimas % 10);
  return fraccion === 0 ? String(entero) : `${entero}.${fraccion}`;
}

export function TablaRegistros({
  registros = [],
  mesSeleccionado = "",
  config = {},
  onEliminarRegistro,
}) {
  const listaSegura = Array.isArray(registros) ? registros : [];

  const registrosMes = listaSegura
    .filter(
      (reg) =>
        reg &&
        typeof reg.fecha === "string" &&
        reg.fecha.slice(0, 7) === mesSeleccionado
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const valorHora = aNumeroSeguro(obtenerValorHora(config), 0);
  const multiplicador = aNumeroSeguro(config?.multiplicador, 2);

  return (
    <section className="tabla-card" aria-label="Detalle de días registrados">
      <div className="tabla-header">
        <div>
          <span className="resumen-eyebrow">Detalle del mes</span>
          <h2>Días registrados</h2>
        </div>
        <span className="tabla-contador">
          {registrosMes.length} {registrosMes.length === 1 ? "día" : "días"}
        </span>
      </div>

      {registrosMes.length === 0 ? (
        <p className="tabla-vacia">
          Aún no hay días registrados en este mes. Usa el formulario para agregar el primero.
        </p>
      ) : (
        <div className="tabla-scroll">
          <table className="tabla-excel-ui">
            <thead>
              <tr>
                <th className="col-ui-fecha">FECHA</th>
                <th className="col-ui-zona">ZONA-BASE</th>
                <th className="col-ui-normal">HORARIO NORMAL</th>
                <th className="col-ui-extra">HORARIO EXTRA</th>
                <th className="col-ui-h">TOTAL H.E.</th>
                <th className="col-ui-tramos">25% / 35% / FER.</th>
                <th className="col-ui-monto">EST. S/</th>
                <th className="col-ui-obs">OBSERVACIÓN</th>
                <th className="col-ui-acc"></th>
              </tr>
            </thead>
            <tbody>
              {registrosMes.map((reg) => {
                const esDescanso = Boolean(reg.esDescanso);
                const esFeriado = Boolean(reg.esFeriado) && !esDescanso;
                const totalHoras = esDescanso ? 0 : aNumeroSeguro(reg.totalHoras, 0);
                const h25 = esDescanso ? 0 : aNumeroSeguro(reg.h25, 0);
                const h35 = esDescanso ? 0 : aNumeroSeguro(reg.h35, 0);
                const hFeriado = esDescanso ? 0 : aNumeroSeguro(reg.hFeriado, 0);
                const pagoDia = esDescanso
                  ? 0
                  : aNumeroSeguro(
                      calcularPagoRegistro(reg, valorHora, multiplicador),
                      0
                    );
                const claveFila = reg.id ?? reg.fecha;

                return (
                  <tr
                    key={claveFila}
                    className={esDescanso ? "fila-descanso" : ""}
                  >
                    <td className="txt-center num-tabular">
                      {formatearFechaCorta(reg.fecha)}
                    </td>
                    <td className="txt-center">
                      {esDescanso ? "DESCANSO" : reg.zona || "-"}
                      {esFeriado && (
                        <span className="badge-feriado">Feriado</span>
                      )}
                    </td>
                    <td className="txt-center num-tabular">
                      {esDescanso ? "-" : reg.horarioNormal || "-"}
                    </td>
                    <td className="txt-center num-tabular">
                      {esDescanso
                        ? "DÍA DE DESCANSO"
                        : reg.horarioExtra || "-"}
                    </td>
                    <td className="txt-center num-tabular">
                      <strong>{formatearHoras(totalHoras)}</strong>
                    </td>
                    <td className="txt-center num-tabular">
                      {esDescanso
                        ? "—"
                        : `${formatearHoras(h25)} / ${formatearHoras(h35)} / ${formatearHoras(hFeriado)}`}
                    </td>
                    <td className="txt-right num-tabular celda-monto">
                      S/ {pagoDia.toFixed(2)}
                    </td>
                    <td className="celda-obs-ui" title={reg.observacion || ""}>
                      {reg.observacion || ""}
                    </td>
                    <td className="txt-center">
                      <button
                        type="button"
                        className="btn-eliminar"
                        onClick={() => onEliminarRegistro?.(claveFila)}
                        title="Eliminar registro"
                        aria-label={`Eliminar registro del ${formatearFechaCorta(reg.fecha)}`}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}