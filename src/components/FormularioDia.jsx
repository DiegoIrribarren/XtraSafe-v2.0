import { useState } from "react";
import { calcularDiferenciaHoras, calcularDesgloseHoras } from "../utils/calculos";

const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MAX_ZONA = 80;
const MAX_OBS = 200;

const ESTADO_INICIAL = {
  fecha: "",
  tipoDia: "Normal",
  estadoDia: "laborable",
  zona: "",
  normInicio: "07:00",
  normFin: "15:00",
  extraInicio: "",
  extraFin: "",
  observacion: "",
};

function formatearHoraInput(valor) {
  const digitos = String(valor || "").replace(/\D/g, "").slice(0, 4);
  if (digitos.length > 2) {
    return `${digitos.slice(0, 2)}:${digitos.slice(2)}`;
  }
  return digitos;
}

export function FormularioDia({ onGuardarDia }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errorMsg, setErrorMsg] = useState("");

  const esDescanso = form.estadoDia === "descanso";
  const esFeriado = form.tipoDia === "Feriado";

  const handleChange = (campo) => (e) => {
    const valor = e.target.value;
    if (errorMsg) setErrorMsg("");

    if (campo === "zona") {
      setForm((prev) => ({ ...prev, zona: valor.slice(0, MAX_ZONA) }));
      return;
    }

    if (campo === "observacion") {
      setForm((prev) => ({ ...prev, observacion: valor.slice(0, MAX_OBS) }));
      return;
    }

    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleHoraChange = (campo) => (e) => {
    const formateada = formatearHoraInput(e.target.value);
    if (errorMsg) setErrorMsg("");
    setForm((prev) => ({ ...prev, [campo]: formateada }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!REGEX_FECHA.test(form.fecha)) {
      setErrorMsg("Selecciona una fecha válida antes de guardar.");
      return;
    }

    let horasBrutas = 0;
    let horarioExtra = "";

    if (!esDescanso) {
      if (!REGEX_HORA.test(form.normInicio) || !REGEX_HORA.test(form.normFin)) {
        setErrorMsg("El turno normal debe tener horas válidas en formato 24 h (ej. 07:00).");
        return;
      }

      // CAMBIO 1: turno normal con inicio y fin iguales
      if (form.normInicio === form.normFin) {
        setErrorMsg("El inicio y el fin del turno normal no pueden ser iguales.");
        return;
      }

      const hayExtra = form.extraInicio !== "" || form.extraFin !== "";

      if (hayExtra) {
        if (!REGEX_HORA.test(form.extraInicio) || !REGEX_HORA.test(form.extraFin)) {
          setErrorMsg("Completa inicio y fin de las horas extras en formato 24 h (ej. 15:00).");
          return;
        }

        // CAMBIO 2: horas extras con inicio y fin iguales
        if (form.extraInicio === form.extraFin) {
          setErrorMsg("El inicio y el fin de las horas extras no pueden ser iguales.");
          return;
        }

        horasBrutas = calcularDiferenciaHoras(form.extraInicio, form.extraFin);
        if (typeof horasBrutas !== "number" || Number.isNaN(horasBrutas) || horasBrutas <= 0) {
          setErrorMsg("El rango de horas extras debe generar más de 0 horas.");
          return;
        }
        horarioExtra = `${form.extraInicio} – ${form.extraFin}`;
      } else if (!esFeriado) {
        setErrorMsg("Ingresa el horario de inicio y fin de las horas extras.");
        return;
      }
    }

    const horasParaDesglose =
      !esDescanso && esFeriado && horasBrutas === 0
        ? calcularDiferenciaHoras(form.normInicio, form.normFin)
        : horasBrutas;

    const desglose = calcularDesgloseHoras({
      horasExtras: horasParaDesglose,
      esFeriado,
      esDescanso,
      aplicarBreak: true,
    });

    let obsFinal = form.observacion.trim();
    if (esDescanso && !obsFinal) obsFinal = "Día de descanso";
    if (!esDescanso && esFeriado && !obsFinal) obsFinal = "Feriado";

    const nuevoRegistro = {
      id: Date.now(),
      fecha: form.fecha,
      zona: esDescanso ? "DESCANSO" : form.zona.trim() || "-",
      horarioNormal: esDescanso ? "-" : `${form.normInicio} – ${form.normFin}`,
      horarioExtra: esDescanso ? "DÍA DE DESCANSO" : horarioExtra,
      totalHoras: Number(desglose?.totalHoras) || 0,
      h25: Number(desglose?.h25) || 0,
      h35: Number(desglose?.h35) || 0,
      hFeriado: Number(desglose?.hFeriado) || 0,
      esDescanso,
      esFeriado,
      observacion: obsFinal,
    };

    // CAMBIO 3: si el usuario canceló el reemplazo, conserva lo escrito
    const guardado = onGuardarDia?.(nuevoRegistro);
    if (guardado === false) return;

    setErrorMsg("");
    setForm(ESTADO_INICIAL);
  };

  return (
    <section>
      <h2>Registrar un día</h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="fila-horarios">
          <div>
            <label htmlFor="inputFecha">Fecha</label>
            <input
              type="date"
              id="inputFecha"
              value={form.fecha}
              onChange={handleChange("fecha")}
              required
            />
          </div>

          <div>
            <label htmlFor="selectTipoDia">Tipo de día</label>
            <select
              id="selectTipoDia"
              value={form.tipoDia}
              onChange={handleChange("tipoDia")}
            >
              <option value="Normal">Normal</option>
              <option value="Feriado">Feriado</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="selectEstadoDia">Estado del día</label>
          <select
            id="selectEstadoDia"
            value={form.estadoDia}
            onChange={handleChange("estadoDia")}
          >
            <option value="laborable">Turno / Horas Extras</option>
            <option value="descanso">Día de Descanso (Libre)</option>
          </select>
        </div>

        {!esDescanso && (
          <div>
            <div>
              <label htmlFor="inputZona">Zona-base</label>
              <input
                type="text"
                id="inputZona"
                value={form.zona}
                onChange={handleChange("zona")}
                placeholder="Ej. Surco"
                maxLength={MAX_ZONA}
              />
            </div>

            <span className="titulo-bloque">Turno normal</span>
            <div className="fila-horarios">
              <div>
                <label htmlFor="inputNormInicio">Inicio</label>
                <input
                  type="text"
                  id="inputNormInicio"
                  value={form.normInicio}
                  onChange={handleHoraChange("normInicio")}
                  placeholder="07:00"
                  maxLength={5}
                  inputMode="numeric"
                />
              </div>

              <div>
                <label htmlFor="inputNormFin">Fin</label>
                <input
                  type="text"
                  id="inputNormFin"
                  value={form.normFin}
                  onChange={handleHoraChange("normFin")}
                  placeholder="15:00"
                  maxLength={5}
                  inputMode="numeric"
                />
              </div>
            </div>

            <span className="titulo-bloque">
              Horas extras <small>{esFeriado ? "(opcional)" : "(obligatorio)"}</small>
            </span>
            <div className="fila-horarios">
              <div>
                <label htmlFor="inputExtraInicio">Inicio</label>
                <input
                  type="text"
                  id="inputExtraInicio"
                  value={form.extraInicio}
                  onChange={handleHoraChange("extraInicio")}
                  placeholder="15:00"
                  maxLength={5}
                  inputMode="numeric"
                />
              </div>

              <div>
                <label htmlFor="inputExtraFin">Fin</label>
                <input
                  type="text"
                  id="inputExtraFin"
                  value={form.extraFin}
                  onChange={handleHoraChange("extraFin")}
                  placeholder="23:00"
                  maxLength={5}
                  inputMode="numeric"
                />
              </div>
            </div>
            <p className="texto-ayuda">
              Si pasa de medianoche, escribe la hora real de fin (formato 24 h).
            </p>
          </div>
        )}

        <div>
          <label htmlFor="inputObs">Observación</label>
          <input
            type="text"
            id="inputObs"
            value={form.observacion}
            onChange={handleChange("observacion")}
            placeholder="Ej. Turno regular con extensión o motivo de descanso"
            maxLength={MAX_OBS}
          />
        </div>

        {errorMsg && (
          <p className="texto-ayuda" role="alert" style={{ color: "var(--accent-red)", fontWeight: 600 }}>
            {errorMsg}
          </p>
        )}

        <button type="submit">Guardar día</button>
      </form>
    </section>
  );
}