import { useState, useEffect } from "react";
import Header from "../../components/Header";
import "./GestionarPeriodos.css";
import Footer from "../../components/Footer"
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

// Convierte 2026-01-01 a 01/01/2026 sin depender de la zona horaria.
const formatearFecha = (iso) => {
  if (!iso) return "—";
  const [anio, mes, dia] = iso.substring(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
};

export default function GestionarPeriodos() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [periodos, setPeriodos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Guarda el periodo que se quiere marcar como vigente.
  const [porConfirmar, setPorConfirmar] = useState(null);

  const cargarPeriodos = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/periodos?solicitante=${idSolicitante}`
      );
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudieron cargar los periodos.");
        return;
      }

      setPeriodos(datos);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPeriodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirmar = async () => {
    setGuardando(true);
    setError("");
    setMensaje("");

    try {
      const respuesta = await fetch(
        `${API_URL}/periodos/${porConfirmar.id}/vigente`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ solicitante: idSolicitante }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo cambiar el periodo vigente.");
        return;
      }

      await cargarPeriodos();
      setMensaje(`${porConfirmar.nombre} es ahora el periodo vigente.`);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setPorConfirmar(null);
      setGuardando(false);
    }
  };

  const vigenteActual = periodos.find((p) => p.vigente);

  return (
    <div className="per-page">
      <Header />

      <main className="per-main">
            <Migas
                  ruta={[
                    { label: "Menú", a: "/menu" },
                    { label: "Configuración", a: "/configuracion" },
                    { label: "Periodos de evaluación" },
                  ]}
                />
        <h2 className="per-subtitulo">Periodos de evaluación</h2>

        <p className="per-intro">
          Los periodos están predefinidos y no pueden crearse, editarse ni
          eliminarse. Desde aquí solo se define cuál es el periodo vigente, que
          es el que la plataforma preselecciona al crear reportes.
        </p>

        {vigenteActual && (
          <div className="per-vigente-actual">
            <span className="per-vigente-label">Periodo vigente</span>
            <span className="per-vigente-nombre">{vigenteActual.nombre}</span>
            <span className="per-vigente-fechas">
              {formatearFecha(vigenteActual.openAt)} –{" "}
              {formatearFecha(vigenteActual.closeAt)}
            </span>
          </div>
        )}

        {mensaje && <p className="per-mensaje">{mensaje}</p>}
        {error && <p className="per-error">{error}</p>}

        {cargando && <p className="per-estado">Cargando periodos...</p>}

        {!cargando && periodos.length > 0 && (
          <table className="per-tabla">
            <thead>
              <tr>
                <th>Periodo</th>
                <th>Inicio</th>
                <th>Cierre</th>
                <th>Reportes</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {periodos.map((p) => (
                <tr key={p.id} className={p.vigente ? "per-fila-vigente" : ""}>
                  <td className="per-td-nombre">{p.nombre}</td>
                  <td>{formatearFecha(p.openAt)}</td>
                  <td>{formatearFecha(p.closeAt)}</td>
                  <td className="per-td-reportes">{p.totalReportes ?? 0}</td>
                  <td>
                    {p.vigente ? (
                      <span className="per-badge per-badge-vigente">
                        Vigente
                      </span>
                    ) : (
                      <span className="per-badge per-badge-inactivo">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="per-td-accion">
                    {!p.vigente && (
                      <button
                        className="per-btn-activar"
                        onClick={() => setPorConfirmar(p)}
                      >
                        Marcar vigente
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
      <Footer />
      {porConfirmar && (
        <div className="modal-overlay" onClick={() => setPorConfirmar(null)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
            <p className="modal-texto">
              ¿Marcar <strong>{porConfirmar.nombre}</strong> como periodo
              vigente?
            </p>
            <p className="modal-aviso">
              {vigenteActual
                ? `${vigenteActual.nombre} dejará de ser el vigente. Los reportes existentes no se modifican.`
                : "Será el periodo que la plataforma preseleccione al crear reportes."}
            </p>

            <div className="modal-botones">
              <button
                className="modal-btn-si"
                disabled={guardando}
                onClick={handleConfirmar}
              >
                {guardando ? "Aplicando..." : "Sí"}
              </button>
              <button
                className="modal-btn-no"
                onClick={() => setPorConfirmar(null)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}