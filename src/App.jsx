import { useEffect, useMemo, useState } from "react";
import { FormularioDia } from "./components/FormularioDia";
import { ModalConfiguracion } from "./components/ModalConfiguracion";
import { ReporteImpresion } from "./components/ReporteImpresion";
import { ResumenMes } from "./components/ResumenMes";
import { TablaRegistros } from "./components/TablaRegistros";
import { calcularResumenMensual } from "./utils/calculos";

const STORAGE_KEYS = {
  registros: "xtrasafe_registros_v1",
  theme: "xtrasafe_theme_v1",
  config: "xtrasafe_config_v1",
};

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

function generarOpcionesMeses() {
  const fechaInicio = new Date(2026, 9, 1);
  const hoy = new Date();
  const cursor = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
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
  const [mesSeleccionado, setMesSeleccionado] = useState(
    () => opcionesMeses[0]?.value || "2026-12"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.registros, JSON.stringify(registros));
  }, [registros]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  }, [config]);

  const resumen = useMemo(
    () => calcularResumenMensual(registros, mesSeleccionado, config),
    [registros, mesSeleccionado, config]
  );

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleGuardarDia = (nuevoRegistro) => {
    setRegistros((prev) => {
      const sinRepetirFecha = prev.filter((r) => r.fecha !== nuevoRegistro.fecha);
      return [...sinRepetirFecha, nuevoRegistro];
    });
  };

  const handleEliminarRegistro = (id) => {
    setRegistros((prev) => prev.filter((r) => (r.id ?? r.fecha) !== id));
  };

  const handleImportarCopia = (nuevosRegistros) => {
    setRegistros(nuevosRegistros);
  };

  // CAMBIO: la ruta del logo ahora usa BASE_URL (/XtraSafe-v2.0/)
  const base = import.meta.env.BASE_URL;
  const logoSrc =
    theme === "dark" ? `${base}icons/logo-dark.svg` : `${base}icons/logo-light.svg`;

  return (
    <>
      <header className="navbar">
        <img src={logoSrc} alt="XtraSafe" className="navbar-logo" />

        <div className="navbar-actions">
          <button type="button" className="btn-theme" onClick={() => window.print()}>
            Imprimir / PDF
          </button>
          <button type="button" className="btn-casos">
            Casos / Bono →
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

      <ReporteImpresion
        mesSeleccionado={mesSeleccionado}
        registros={registros}
        usuario={{ nombre: config.nombre, dni: config.dni }}
      />
    </>
  );
}

export default App;