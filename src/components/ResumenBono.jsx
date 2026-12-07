const OPCIONES_PERIODO = [
  { value: "ene-mar", label: "Enero, Febrero y Marzo (Pago fines abril)" },
  { value: "abr-jun", label: "Abril, Mayo y Junio (Pago fines julio)" },
  { value: "jul-set", label: "Julio, Agosto y Setiembre (Pago fines octubre)" },
  { value: "oct-dic", label: "Octubre, Noviembre y Diciembre (Pago fines enero)" },
];

export function ResumenBono({
  bonoAcumulado = 0,
  montoPorCaso = 7,
  periodoBono = "oct-dic",
  onCambiarPeriodoBono,
  infoPeriodo,
}) {
  return (
    <section>
      <div className="resumen-header">
        <div>
          <span className="resumen-eyebrow">
            {infoPeriodo?.tituloCorto || "BONO TRIMESTRAL"}
          </span>
          <h2 style={{ margin: 0 }}>Bono Trimestral / Casos</h2>
        </div>
      </div>

      <div style={{ marginBottom: "0.75rem" }}>
        <label htmlFor="selectPeriodoBono">Periodo del bono</label>
        <select
          id="selectPeriodoBono"
          value={periodoBono}
          onChange={(e) => onCambiarPeriodoBono?.(e.target.value)}
        >
          {OPCIONES_PERIODO.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </div>

      <div className="resumen-hero">
        <div className="resumen-monto">S/ {bonoAcumulado.toFixed(2)}</div>
        <p className="resumen-subtexto">
          Acumulado de <strong>{infoPeriodo?.rangoMeses}</strong> · Cierra en{" "}
          <strong>{infoPeriodo?.mesCierre}</strong> · Pago:{" "}
          <strong>{infoPeriodo?.pagoEstimado}</strong>
        </p>
        <p className="resumen-subtexto">
          Referencial y aproximado: ~S/ {montoPorCaso.toFixed(2)} por caso
          autorizado (solo suman autorizados).
        </p>
      </div>
    </section>
  );
}