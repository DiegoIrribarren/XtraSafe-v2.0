import { useState } from "react";

export function FormularioCaso({ onAgregarCaso }) {
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [tipo, setTipo] = useState("Choque");
  const [numCaso, setNumCaso] = useState("");
  const [autorizado, setAutorizado] = useState("si");

  const handleSubmit = (e) => {
    e.preventDefault();
    const limpio = numCaso.trim();
    if (!fecha || !limpio) return;

    onAgregarCaso?.({
      id: `${Date.now()}-${limpio}`,
      fecha,
      tipo,
      numCaso: limpio.startsWith("#") ? limpio : `#${limpio}`,
      autorizado,
    });

    setNumCaso("");
  };

  return (
    <section>
      <h2>Registrar caso para bono</h2>
      <form onSubmit={handleSubmit}>
        <div className="fila-horarios">
          <div>
            <label htmlFor="inputFechaCaso">Fecha</label>
            <input
              type="date"
              id="inputFechaCaso"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="selectTipoCaso">Tipo</label>
            <select
              id="selectTipoCaso"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
            >
              <option value="Choque">Choque</option>
              <option value="Robo">Robo</option>
              <option value="Desistimiento">Desistimiento</option>
            </select>
          </div>
        </div>

        <div className="fila-horarios">
          <div>
            <label htmlFor="inputNumCaso">Número de caso / Asistencia</label>
            <input
              type="text"
              id="inputNumCaso"
              placeholder="Ej. 89678888"
              value={numCaso}
              onChange={(e) => setNumCaso(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="selectAutorizado">¿Autorizado?</label>
            <select
              id="selectAutorizado"
              value={autorizado}
              onChange={(e) => setAutorizado(e.target.value)}
            >
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>

        <button type="submit">Guardar caso</button>
      </form>
    </section>
  );
}