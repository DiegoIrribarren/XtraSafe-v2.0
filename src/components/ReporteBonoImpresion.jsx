export function ReporteBonoImpresion({
  usuario = {},
  infoPeriodo,
  autorizadosCount = 0,
  noAutorizadosCount = 0,
  montoPorCaso = 7,
  bonoAcumulado = 0,
  conteoPorMes = [],
  casosPeriodo = [],
}) {
  const base = import.meta.env.BASE_URL;
  const logoSrc = `${base}icons/logo-light.svg`;

  return (
    <div className="reporte-impresion reporte-bono-impresion" aria-hidden="true">
      <img src={logoSrc} alt="" className="reporte-marca-agua" />

      <div className="reporte-encabezado reporte-bono-header">
        <div className="reporte-brand">
          <img src={logoSrc} alt="XtraSafe" className="reporte-logo" />
          <div>
            <h2>Resumen de Bono Trimestral</h2>
            <p className="reporte-sub">Comprobante referencial de cálculo</p>
          </div>
        </div>

        <div className="reporte-meta">
          <p>
            <strong>Trabajador:</strong> {usuario.nombre || "No registrado"} ·{" "}
            <strong>DNI:</strong> {usuario.dni || "—"}
          </p>
          <p>
            <strong>Periodo:</strong> {infoPeriodo?.rangoMeses} ({infoPeriodo?.anio})
          </p>
          <p>
            <strong>Cierre:</strong> {infoPeriodo?.mesCierre} ·{" "}
            <strong>Pago estimado:</strong> {infoPeriodo?.pagoEstimado}
          </p>
        </div>
      </div>

      <div className="reporte-resumen-bono">
        <div className="reporte-monto-box">
          <span>Total acumulado referencial</span>
          <strong>S/ {bonoAcumulado.toFixed(2)}</strong>
        </div>

        <div className="reporte-kpis">
          <div>
            <span>Casos autorizados</span>
            <strong>{autorizadosCount}</strong>
          </div>
          <div>
            <span>No autorizados</span>
            <strong>{noAutorizadosCount}</strong>
          </div>
          <div>
            <span>Tarifa referencial</span>
            <strong>~S/ {montoPorCaso.toFixed(2)}</strong>
          </div>
        </div>

        {conteoPorMes.length > 0 && (
          <div className="reporte-kpis" style={{ marginTop: "10px" }}>
            {conteoPorMes.map((mes) => (
              <div key={mes.prefijo}>
                <span>
                  {mes.nombreCorto} ({mes.autorizados ?? 0} aut. / {mes.total ?? 0} tot.)
                </span>
                <strong>S/ {(mes.monto ?? 0).toFixed(2)}</strong>
              </div>
            ))}
          </div>
        )}

        <p className="reporte-nota">
          Cálculo referencial y aproximado: solo suman casos autorizados dentro
          del trimestre seleccionado.
        </p>
      </div>

      <table className="reporte-tabla">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>N° Caso</th>
            <th>Tipo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {casosPeriodo.length === 0 ? (
            <tr>
              <td colSpan="4">Sin casos registrados en este periodo.</td>
            </tr>
          ) : (
            casosPeriodo.map((c) => (
              <tr key={c.id}>
                <td>{c.fecha}</td>
                <td>{c.numCaso}</td>
                <td>{c.tipo}</td>
                <td>{c.autorizado === "si" ? "Autorizado" : "No autorizado"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}