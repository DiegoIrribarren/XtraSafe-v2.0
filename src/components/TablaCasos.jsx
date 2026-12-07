function formatearFechaCorta(fechaIso) {
  if (!fechaIso) return "";
  const partes = fechaIso.split("-");
  if (partes.length !== 3) return fechaIso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function TablaCasos({ casos = [], onEliminarCaso }) {
  return (
    <section className="tabla-card">
      <div className="tabla-header">
        <div>
          <span className="resumen-eyebrow">HISTORIAL EVALUADO</span>
          <h2 style={{ margin: 0 }}>Casos registrados</h2>
        </div>

        <span className="tabla-contador">
          {casos.length} {casos.length === 1 ? "caso" : "casos"}
        </span>
      </div>

      {casos.length === 0 ? (
        <p className="tabla-vacia">
          No hay casos registrados en este periodo.
        </p>
      ) : (
        <div className="tabla-scroll">
          <table className="tabla-excel-ui" style={{ minWidth: "560px" }}>
            <thead>
              <tr>
                <th>FECHA</th>
                <th>N° CASO</th>
                <th>TIPO</th>
                <th>ESTADO</th>
                <th>ELIMINAR</th>
              </tr>
            </thead>
            <tbody>
              {casos.map((caso) => (
                <tr key={caso.id}>
                  <td className="txt-center num-tabular">
                    {formatearFechaCorta(caso.fecha)}
                  </td>
                  <td className="txt-center celda-monto num-tabular">
                    {caso.numCaso}
                  </td>
                  <td className="txt-center">{caso.tipo}</td>
                  <td className="txt-center">
                    {caso.autorizado === "si" ? (
                      <span className="badge-caso badge-caso-si">
                        Autorizado: Sí
                      </span>
                    ) : (
                      <span className="badge-caso badge-caso-no">
                        Autorizado: No
                      </span>
                    )}
                  </td>
                  <td className="txt-center">
                    <button
                      type="button"
                      className="btn-eliminar"
                      title="Eliminar caso"
                      onClick={() => onEliminarCaso?.(caso.id)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}