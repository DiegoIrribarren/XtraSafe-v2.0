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

const MESES_LARGOS = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SETIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

function esMesValido(mesSeleccionado) {
  if (typeof mesSeleccionado !== "string" || !/^\d{4}-\d{2}$/.test(mesSeleccionado)) {
    return false;
  }
  const [, mes] = mesSeleccionado.split("-").map(Number);
  return mes >= 1 && mes <= 12;
}

function obtenerDiasDelMes(mesSeleccionado) {
  if (!esMesValido(mesSeleccionado)) return [];
  const [anio, mes] = mesSeleccionado.split("-").map(Number);
  const ultimoDia = new Date(anio, mes, 0).getDate();
  const mesCorto = MESES_CORTOS[mes - 1];
  const anioCorto = String(anio).slice(-2);
  const mesStr = String(mes).padStart(2, "0");

  return Array.from({ length: ultimoDia }, (_, idx) => {
    const diaNum = idx + 1;
    const diaStr = String(diaNum).padStart(2, "0");
    return {
      fechaISO: `${anio}-${mesStr}-${diaStr}`,
      fechaEtiqueta: `${diaStr}-${mesCorto}-${anioCorto}`,
    };
  });
}

function formatearTituloMes(mesSeleccionado) {
  if (!esMesValido(mesSeleccionado)) {
    return `REGISTRO Y CONTROL DE HORAS EXTRAS - ${String(mesSeleccionado || "")}`;
  }
  const [anio, mes] = mesSeleccionado.split("-").map(Number);
  const ultimoDia = new Date(anio, mes, 0).getDate();
  const nombreMes = MESES_LARGOS[mes - 1] || "";
  const diaFinalStr = String(ultimoDia).padStart(2, "0");
  return `REGISTRO Y CONTROL DE HORAS EXTRAS - DEL 01 AL ${diaFinalStr} DE ${nombreMes} DEL ${anio}`;
}

function normalizarRangoHorario(valor = "") {
  return String(valor || "").replace(/\s*[–-]\s*/g, "-").trim();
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

export function ReporteImpresion({
  mesSeleccionado = "2026-12",
  registros = [],
  usuario = { nombre: "", dni: "" },
}) {
  const diasMes = obtenerDiasDelMes(mesSeleccionado);
  const listaRegistros = Array.isArray(registros) ? registros : [];

  const mapaRegistros = new Map();
  for (const reg of listaRegistros) {
    if (reg && typeof reg.fecha === "string" && reg.fecha.trim()) {
      mapaRegistros.set(reg.fecha.trim(), reg);
    }
  }

  const filas = diasMes.map(({ fechaISO, fechaEtiqueta }) => {
    const reg = mapaRegistros.get(fechaISO);

    if (!reg) {
      return {
        fechaISO,
        fechaEtiqueta,
        zona: "",
        horarioNormal: "",
        horarioExtra: "",
        totalHorasNum: 0,
        totalHorasTexto: "",
        observacion: "",
      };
    }

    if (reg.esDescanso) {
      return {
        fechaISO,
        fechaEtiqueta,
        zona: "DESCANSO",
        horarioNormal: "-",
        horarioExtra: "DESCANSO",
        totalHorasNum: 0,
        totalHorasTexto: "0",
        observacion: String(reg.observacion || "DESCANSO"),
      };
    }

    if (reg.esFeriado) {
      return {
        fechaISO,
        fechaEtiqueta,
        zona: String(reg.zona || ""),
        horarioNormal: normalizarRangoHorario(reg.horarioNormal),
        horarioExtra: "",
        totalHorasNum: 0,
        totalHorasTexto: "FERIADO",
        observacion: String(reg.observacion || "Feriado"),
      };
    }

    const totalNum = aNumeroSeguro(reg.totalHoras, 0);
    return {
      fechaISO,
      fechaEtiqueta,
      zona: String(reg.zona || ""),
      horarioNormal: normalizarRangoHorario(reg.horarioNormal),
      horarioExtra: normalizarRangoHorario(reg.horarioExtra),
      totalHorasNum: totalNum,
      totalHorasTexto: totalNum > 0 ? formatearHoras(totalNum) : "",
      observacion: String(reg.observacion || ""),
    };
  });

  const sumaTotalHoras = filas.reduce(
    (acc, f) => acc + aNumeroSeguro(f.totalHorasNum, 0),
    0
  );

  const nombreUsuario = String(usuario?.nombre || "").trim();
  const dniUsuario = String(usuario?.dni || "").trim();

  return (
    <div className="hoja-a4-reporte" aria-hidden="true">
      <div className="reporte-banner">{formatearTituloMes(mesSeleccionado)}</div>

      <div className="reporte-datos-usuario">
        <div className="reporte-campo-nombre">
          <span>APELLIDOS Y NOMBRES:</span>
          <strong>{nombreUsuario}</strong>
        </div>
        <div className="reporte-campo-dni">
          <span>DNI:</span>
          <strong>{dniUsuario}</strong>
        </div>
      </div>

      <table className="reporte-tabla">
        <thead>
          <tr>
            <th className="col-fecha">FECHA</th>
            <th className="col-zona">ZONA -BASE</th>
            <th className="col-normal">HORARIO NORMAL</th>
            <th className="col-extra">HORARIO EXTRA EN ZONA</th>
            <th className="col-total">TOTAL DE HORAS EXTRAS</th>
            <th className="col-obs">OBSERVACIÓN</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.fechaISO}>
              <td className="col-fecha">{fila.fechaEtiqueta}</td>
              <td className="col-zona">{fila.zona}</td>
              <td className="col-normal">{fila.horarioNormal}</td>
              <td className="col-extra">{fila.horarioExtra}</td>
              <td className="col-total">{fila.totalHorasTexto}</td>
              <td className="col-obs">{fila.observacion}</td>
            </tr>
          ))}
          <tr className="fila-total-reporte">
            <td className="col-fecha">TOTAL</td>
            <td className="col-zona"></td>
            <td className="col-normal"></td>
            <td className="col-extra"></td>
            <td className="col-total">
              {sumaTotalHoras > 0 ? formatearHoras(sumaTotalHoras) : ""}
            </td>
            <td className="col-obs"></td>
          </tr>
        </tbody>
      </table>

      <div className="reporte-firmas">
        <div className="firma-bloque">
          <div className="firma-linea">Vº Bº COORDINADOR</div>
        </div>
        <div className="firma-bloque">
          <div className="firma-linea">PROCURADOR</div>
        </div>
      </div>
    </div>
  );
}