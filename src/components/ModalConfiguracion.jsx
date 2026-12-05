import { useEffect, useState } from "react";
import { obtenerValorHora } from "../utils/calculos";

const REGEX_DNI = /^\d{8}$/;
const MAX_NOMBRE = 100;

function normalizarConfig(raw = {}) {
  const asignacion = raw.asignacion === "si" ? "si" : "no";

  const basicoRaw = raw.basico;
  const basicoNum =
    basicoRaw === "" || basicoRaw === undefined || basicoRaw === null
      ? ""
      : Number(basicoRaw);

  const montoRaw = raw.montoAsignacion;
  const montoAsigNum =
    montoRaw === "" || montoRaw === undefined || montoRaw === null
      ? 102.5
      : Number(montoRaw);

  const multRaw = raw.multiplicador;
  const multNum =
    multRaw === "" || multRaw === undefined || multRaw === null
      ? 2
      : Number(multRaw);

  return {
    nombre: String(raw.nombre ?? "").slice(0, MAX_NOMBRE),
    dni: String(raw.dni ?? "").replace(/\D/g, "").slice(0, 8),
    basico: typeof basicoNum === "number" && Number.isFinite(basicoNum) ? basicoNum : "",
    asignacion,
    montoAsignacion:
      typeof montoAsigNum === "number" && Number.isFinite(montoAsigNum)
        ? montoAsigNum
        : 102.5,
    multiplicador:
      typeof multNum === "number" && Number.isFinite(multNum) ? multNum : 2,
  };
}

export function ModalConfiguracion({
  abierto,
  esPrimerIngreso = false,
  config,
  onGuardarConfig,
  onCerrar,
}) {
  const [form, setForm] = useState(() => normalizarConfig(config));
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setForm(normalizarConfig(config));
    setErrorMsg("");
  }, [config, abierto]);

  if (!abierto) return null;

  const formNormalizado = normalizarConfig(form);
  const valorHora = obtenerValorHora(formNormalizado);

  const datosValidos =
    form.nombre.trim().length > 0 &&
    REGEX_DNI.test(form.dni.trim()) &&
    Number.isFinite(Number(form.basico)) &&
    Number(form.basico) > 0 &&
    Number.isFinite(Number(form.multiplicador)) &&
    Number(form.multiplicador) >= 1;

  const handleChange = (campo) => (e) => {
    const { type, value } = e.target;
    if (errorMsg) setErrorMsg("");

    if (campo === "nombre") {
      setForm((prev) => ({ ...prev, nombre: value.slice(0, MAX_NOMBRE) }));
      return;
    }

    if (campo === "dni") {
      const soloDigitos = value.replace(/\D/g, "").slice(0, 8);
      setForm((prev) => ({ ...prev, dni: soloDigitos }));
      return;
    }

    if (campo === "asignacion" && value === "no") {
      setForm((prev) => ({ ...prev, asignacion: "no" }));
      return;
    }

    if (campo === "asignacion" && value === "si") {
      setForm((prev) => ({
        ...prev,
        asignacion: "si",
        montoAsignacion:
          Number(prev.montoAsignacion) > 0 ? Number(prev.montoAsignacion) : 102.5,
      }));
      return;
    }

    const nuevoValor =
      type === "number" ? (value === "" ? "" : Number(value)) : value;

    setForm((prev) => ({ ...prev, [campo]: nuevoValor }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nombreLimpio = form.nombre.trim().toUpperCase();
    const dniLimpio = form.dni.trim();
    const basicoNum = Number(form.basico);
    const multNum = Number(form.multiplicador);
    const montoAsigNum =
      form.asignacion === "si"
        ? Number(form.montoAsignacion) > 0
          ? Number(form.montoAsignacion)
          : 102.5
        : 0;

    if (!nombreLimpio) {
      setErrorMsg("Ingresa tus apellidos y nombres.");
      return;
    }

    if (!REGEX_DNI.test(dniLimpio)) {
      setErrorMsg("El DNI debe tener exactamente 8 dígitos numéricos.");
      return;
    }

    if (!Number.isFinite(basicoNum) || basicoNum <= 0) {
      setErrorMsg("Ingresa un sueldo básico mayor a S/ 0.");
      return;
    }

    if (form.asignacion === "si" && (!Number.isFinite(montoAsigNum) || montoAsigNum <= 0)) {
      setErrorMsg("Ingresa un monto válido de asignación familiar.");
      return;
    }

    if (!Number.isFinite(multNum) || multNum < 1) {
      setErrorMsg("El multiplicador de feriado debe ser al menos 1.");
      return;
    }

    onGuardarConfig?.({
      nombre: nombreLimpio,
      dni: dniLimpio,
      basico: basicoNum,
      asignacion: form.asignacion === "si" ? "si" : "no",
      montoAsignacion: montoAsigNum,
      multiplicador: multNum,
    });
    setErrorMsg("");
    onCerrar?.();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-config-titulo"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="resumen-eyebrow">
              {esPrimerIngreso ? "Configuración inicial" : "Preferencias"}
            </span>
            <h2 id="modal-config-titulo">Mis datos personales y de pago</h2>
          </div>
          {!esPrimerIngreso && (
            <button
              type="button"
              className="btn-eliminar"
              onClick={onCerrar}
              aria-label="Cerrar"
            >
              ✕
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="cfg-nombre">Apellidos y Nombres</label>
          <input
            id="cfg-nombre"
            type="text"
            placeholder="Ej. VASQUEZ IRRIBARREN DIEGO"
            value={form.nombre}
            onChange={handleChange("nombre")}
            maxLength={MAX_NOMBRE}
            required
          />

          <div className="fila-horarios">
            <div>
              <label htmlFor="cfg-dni">DNI</label>
              <input
                id="cfg-dni"
                type="text"
                inputMode="numeric"
                maxLength={8}
                placeholder="8 dígitos"
                value={form.dni}
                onChange={handleChange("dni")}
                required
              />
            </div>

            <div>
              <label htmlFor="cfg-basico">Sueldo básico (S/)</label>
              <input
                id="cfg-basico"
                type="number"
                step="0.01"
                min="1"
                placeholder="Ej. 1850"
                value={form.basico}
                onChange={handleChange("basico")}
                required
              />
            </div>
          </div>

          <div className="fila-horarios">
            <div>
              <label htmlFor="cfg-asig">¿Asignación familiar?</label>
              <select
                id="cfg-asig"
                value={form.asignacion}
                onChange={handleChange("asignacion")}
              >
                <option value="no">No</option>
                <option value="si">Sí</option>
              </select>
            </div>

            <div>
              <label htmlFor="cfg-monto-asig">Monto asignación (S/)</label>
              <input
                id="cfg-monto-asig"
                type="number"
                step="0.01"
                min="0"
                disabled={form.asignacion !== "si"}
                value={form.asignacion === "si" ? form.montoAsignacion : 0}
                onChange={handleChange("montoAsignacion")}
              />
            </div>
          </div>

          <label htmlFor="cfg-feriado">Pago en feriado (multiplicador)</label>
          <input
            id="cfg-feriado"
            type="number"
            step="0.1"
            min="1"
            value={form.multiplicador}
            onChange={handleChange("multiplicador")}
          />

          <div className="resumen-hero">
            <strong>Valor de tu hora: S/ {Number(valorHora || 0).toFixed(2)}</strong>
            <p className="resumen-subtexto">
              (Sueldo básico + asignación familiar) ÷ 240. Primeras 2 h al 25% y
              desde la 3.ª al 35%.
            </p>
          </div>

          {errorMsg && (
            <p
              className="texto-ayuda"
              role="alert"
              style={{ color: "var(--accent-red)", fontWeight: 600, marginTop: "-6px", marginBottom: "10px" }}
            >
              {errorMsg}
            </p>
          )}

          <button type="submit" disabled={!datosValidos}>
            Guardar datos
          </button>
        </form>
      </div>
    </div>
  );
}