function formatearSaludoNombre(userName) {
  const limpio = String(userName ?? "").trim();
  return limpio || "compañero";
}

export function Navbar({
  userName = "compañero",
  theme = "light",
  onPrint,
  onOpenCasos,
  onOpenConfig,
  onToggleTheme,
}) {
  const esOscuro = theme === "dark";
  const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
  const logoSrc = esOscuro
    ? `${base}icons/logo-dark.svg`
    : `${base}icons/logo-light.svg`;
  const nombreVisible = formatearSaludoNombre(userName);

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <img src={logoSrc} alt="XtraSafe" className="navbar-logo" />
      </div>

      <nav className="navbar-actions" aria-label="Acciones principales">
        {typeof onPrint === "function" && (
          <button type="button" onClick={onPrint} className="btn-theme">
            Imprimir / PDF
          </button>
        )}

        {typeof onOpenCasos === "function" && (
          <button type="button" onClick={onOpenCasos} className="btn-casos">
            Casos / Bono →
          </button>
        )}

        {typeof onOpenConfig === "function" && (
          <button type="button" onClick={onOpenConfig} className="btn-theme">
            Configuración
          </button>
        )}

        {typeof onToggleTheme === "function" && (
          <button type="button" onClick={onToggleTheme} className="btn-theme">
            {esOscuro ? "Modo claro" : "Modo oscuro"}
          </button>
        )}

        <span className="navbar-greeting">¡Hola {nombreVisible}!</span>
      </nav>
    </header>
  );
}