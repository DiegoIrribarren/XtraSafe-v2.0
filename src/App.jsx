import { useEffect, useMemo, useState } from "react";
import { FormularioCaso } from "./components/FormularioCaso";
import { FormularioDia } from "./components/FormularioDia";
import { ModalConfiguracion } from "./components/ModalConfiguracion";
import { ReporteBonoImpresion } from "./components/ReporteBonoImpresion";
import { ReporteImpresion } from "./components/ReporteImpresion";
import { ResumenBono } from "./components/ResumenBono";
import { ResumenMes } from "./components/ResumenMes";
import { TablaCasos } from "./components/TablaCasos";
import { TablaRegistros } from "./components/TablaRegistros";
import { calcularResumenMensual } from "./utils/calculos";

const STORAGE_KEYS = {
  registros: "xtrasafe_registros_v1",
  theme: "xtrasafe_theme_v1",
  config: "xtrasafe_config_v1",
  casos: "xtrasafe_casos_v1",
};

const MONTO_POR_CASO_DEFAULT = 7;

const NOMBRES_CORTOS_MES = {
  1: "Ene",
  2: "Feb",
  3: "Mar",
  4: "Abr",
  5: "May",
  6: "Jun",
  7: "Jul",
  8: "Ago",
  9: "Set",
  10: "Oct",
  11: "Nov",
  12: "Dic",
};

const PERIODOS_BONO = [
  {
    value: "ene-mar",
    mesesIdx: [1, 2, 3],
    rangoMeses: "Enero, Febrero y Marzo",
    mesCierre: "marzo",
    pagoEstimado: "fines de abril",
  },
  {
    value: "abr-jun",
    mesesIdx: [4, 5, 6],
    rangoMeses: "Abril, Mayo y Junio",
    mesCierre: "junio",
    pagoEstimado: "fines de julio",
  },
  {
    value: "jul-set",
    mesesIdx: [7, 8, 9],
    rangoMeses: "Julio, Agosto y Setiembre",
    mesCierre: "setiembre",
    pagoEstimado: "fines de octubre",
  },
  {
    value: "oct-dic",
    mesesIdx: [10, 11, 12],
    rangoMeses: "Octubre, Noviembre y Diciembre",
    mesCierre: "diciembre",
    pagoEstimado: "fines de enero",
  },
];

const CONFIG_VACIA = {
  nombre: "",
  dni: "",
  basico: "",
  asignacion: "no",
  montoAsignacion: 102.5,
  multiplicador: 2,
};

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre",
];

function obtenerMesActual() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`;
}
function generarOpcionesMeses() {
  const fechaInicio = new Date(2026, 9, 1);
  const hoy = new Date();
  // CAMBIO: empieza en el mes siguiente, para poder ver registros de fechas futuras
  const cursor = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
  const lista = [];

  while (cursor >= fechaInicio) {
    const anio = cursor.getFullYear();
    const mesIdx = cursor.getMonth();
    lista.push({
      value: `${anio}-${String(mesIdx + 1).padStart(2, "0")}`,
      texto: `${MESES[mesIdx]} ${anio}`,
    });
    cursor.setMonth(cursor.getMonth() - 1);
  }

  return lista;
}

function leerStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function obtenerPrimerNombre(nombreCompleto) {
  const limpio = (nombreCompleto || "").trim();
  if (!limpio) return "compañero";
  const partes = limpio.split(/\s+/);
  const base = partes[0];
  return base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
}

export function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(STORAGE_KEYS.theme) || "light"
  );
  const [registros, setRegistros] = useState(
    () => leerStorage(STORAGE_KEYS.registros, [])
  );
  const [casos, setCasos] = useState(() => leerStorage(STORAGE_KEYS.casos, []));
  const [vistaActiva, setVistaActiva] = useState("inicio");
  const [periodoBono, setPeriodoBono] = useState("oct-dic");
  const [config, setConfig] = useState(() => ({
    ...CONFIG_VACIA,
    ...leerStorage(STORAGE_KEYS.config, {}),
  }));

  const esPrimerIngreso =
    !config.nombre?.trim() ||
    !config.dni?.trim() ||
    Number(config.basico) <= 0;

  const [modalAbierto, setModalAbierto] = useState(esPrimerIngreso);

  const opcionesMeses = useMemo(() => generarOpcionesMeses(), []);
   const [mesSeleccionado, setMesSeleccionado] = useState(() => obtenerMesActual());

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.registros, JSON.stringify(registros));
  }, [registros]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.casos, JSON.stringify(casos));
  }, [casos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  }, [config]);

  const resumen = useMemo(
    () => calcularResumenMensual(registros, mesSeleccionado, config),
    [registros, mesSeleccionado, config]
  );

  const datosBono = useMemo(() => {
    const [anioStr] = (mesSeleccionado || "2026-12").split("-");
    const anioBase = Number(anioStr) || 2026;
    const basePeriodo =
      PERIODOS_BONO.find((p) => p.value === periodoBono) || PERIODOS_BONO[3];

    const anioPeriodo =
      periodoBono === "ene-mar" && mesSeleccionado?.startsWith("2026-")
        ? anioBase + 1
        : anioBase;

    const prefijosMes = basePeriodo.mesesIdx.map(
      (m) => `${anioPeriodo}-${String(m).padStart(2, "0")}`
    );

    const casosPeriodo = casos.filter((c) =>
      prefijosMes.some((prefijo) => (c.fecha || "").startsWith(prefijo))
    );

    const autorizadosCount = casosPeriodo.filter(
      (c) => c.autorizado === "si"
    ).length;
    const noAutorizadosCount = casosPeriodo.length - autorizadosCount;
    const bonoAcumulado = autorizadosCount * MONTO_POR_CASO_DEFAULT;

    const conteoPorMes = basePeriodo.mesesIdx.map((mesNumero) => {
      const prefijo = `${anioPeriodo}-${String(mesNumero).padStart(2, "0")}`;
      const casosMes = casos.filter((c) => (c.fecha || "").startsWith(prefijo));
      const autorizadosMes = casosMes.filter(
        (c) => c.autorizado === "si"
      ).length;
      const montoMes = autorizadosMes * MONTO_POR_CASO_DEFAULT;

      return {
        prefijo,
        nombreCorto: NOMBRES_CORTOS_MES[mesNumero],
        total: casosMes.length,
        autorizados: autorizadosMes,
        monto: montoMes,
      };
    });

    return {
      infoPeriodo: {
        ...basePeriodo,
        anio: anioPeriodo,
        tituloCorto: `${basePeriodo.rangoMeses.toUpperCase()} ${anioPeriodo}`,
      },
      casosPeriodo,
      autorizadosCount,
      noAutorizadosCount,
      bonoAcumulado,
      conteoPorMes,
    };
  }, [casos, mesSeleccionado, periodoBono]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

   const handleGuardarDia = (nuevoRegistro) => {
    const yaExiste = registros.some((r) => r.fecha === nuevoRegistro.fecha);

    if (yaExiste) {
      const fechaLegible = nuevoRegistro.fecha.split("-").reverse().join("/");
      const reemplazar = window.confirm(
        `Ya hay un registro para el ${fechaLegible}. ¿Quieres reemplazarlo?`
      );
      if (!reemplazar) return false;
    }

    setRegistros((prev) => {
      const sinRepetirFecha = prev.filter((r) => r.fecha !== nuevoRegistro.fecha);
      return [...sinRepetirFecha, nuevoRegistro];
    });
    return true;
  };

  const handleEliminarRegistro = (id) => {
    setRegistros((prev) => prev.filter((r) => (r.id ?? r.fecha) !== id));
  };

  const handleImportarCopia = (nuevosRegistros) => {
    setRegistros(nuevosRegistros);
  };

  const handleAgregarCaso = (nuevoCaso) => {
    setCasos((prev) => [nuevoCaso, ...prev]);
  };

  const handleEliminarCaso = (id) => {
    setCasos((prev) => prev.filter((c) => c.id !== id));
  };

  const base = import.meta.env.BASE_URL;
  const logoSrc =
    theme === "dark" ? `${base}icons/logo-dark.svg` : `${base}icons/logo-light.svg`;

  const esVistaBonos = vistaActiva === "bonos";

  return (
    <>
      <header className="navbar">
        <img src={logoSrc} alt="XtraSafe" className="navbar-logo" />

        <div className="navbar-actions">
          <button type="button" className="btn-theme" onClick={() => window.print()}>
            Imprimir / PDF
          </button>
          <button
            type="button"
            className="btn-casos"
            onClick={() =>
              setVistaActiva((prev) => (prev === "bonos" ? "inicio" : "bonos"))
            }
          >
            {esVistaBonos ? "← Inicio" : "Bonos →"}
          </button>
          <button
            type="button"
            className="btn-theme"
            onClick={() => setModalAbierto(true)}
          >
            Configuración
          </button>
          <button type="button" className="btn-theme" onClick={toggleTheme}>
            {theme === "dark" ? "Modo claro" : "Modo oscuro"}
          </button>
          <span className="navbar-greeting">
            ¡Hola {obtenerPrimerNombre(config.nombre)}!
          </span>
        </div>
      </header>

      {!esVistaBonos ? (
        <main className="app-main">
          <ResumenMes
            mesSeleccionado={mesSeleccionado}
            onCambiarMes={setMesSeleccionado}
            opcionesMeses={opcionesMeses}
            resumen={resumen}
          />
          <FormularioDia onGuardarDia={handleGuardarDia} />
          <TablaRegistros
            registros={registros}
            mesSeleccionado={mesSeleccionado}
            config={config}
            onEliminarRegistro={handleEliminarRegistro}
          />
        </main>
      ) : (
        <main className="app-main">
          <ResumenBono
            autorizadosCount={datosBono.autorizadosCount}
            noAutorizadosCount={datosBono.noAutorizadosCount}
            bonoAcumulado={datosBono.bonoAcumulado}
            montoPorCaso={MONTO_POR_CASO_DEFAULT}
            periodoBono={periodoBono}
            onCambiarPeriodoBono={setPeriodoBono}
            infoPeriodo={datosBono.infoPeriodo}
            conteoPorMes={datosBono.conteoPorMes}
            casosPeriodo={datosBono.casosPeriodo}
          />
          <FormularioCaso onAgregarCaso={handleAgregarCaso} />
          <TablaCasos
            casos={datosBono.casosPeriodo}
            onEliminarCaso={handleEliminarCaso}
          />
        </main>
      )}

      <ModalConfiguracion
        key={`${modalAbierto}-${config.dni}-${config.basico}`}
        abierto={modalAbierto || esPrimerIngreso}
        esPrimerIngreso={esPrimerIngreso}
        config={config}
        onGuardarConfig={(nuevaConfig) => {
          setConfig(nuevaConfig);
          setModalAbierto(false);
        }}
        onCerrar={() => setModalAbierto(false)}
        registros={registros}
        onImportarCopia={handleImportarCopia}
      />

      {esVistaBonos ? (
        <ReporteBonoImpresion
          usuario={{ nombre: config.nombre, dni: config.dni }}
          infoPeriodo={datosBono.infoPeriodo}
          autorizadosCount={datosBono.autorizadosCount}
          noAutorizadosCount={datosBono.noAutorizadosCount}
          montoPorCaso={MONTO_POR_CASO_DEFAULT}
          bonoAcumulado={datosBono.bonoAcumulado}
          conteoPorMes={datosBono.conteoPorMes}
          casosPeriodo={datosBono.casosPeriodo}
        />
      ) : (
        <ReporteImpresion
          mesSeleccionado={mesSeleccionado}
          registros={registros}
          usuario={{ nombre: config.nombre, dni: config.dni }}
        />
      )}
    </>
  );
}

export default App;