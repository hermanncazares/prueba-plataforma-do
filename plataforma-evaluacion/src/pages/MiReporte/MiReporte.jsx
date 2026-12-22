import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./MiReporte.css";
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

const ETIQUETAS_NIVEL = {
  bajo: "Bajo desempeño",
  esperado: "Desempeño esperado",
  alto: "Alto desempeño",
};

const formatearFecha = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function MiReporte() {
  const navigate = useNavigate();
  const idPersona = localStorage.getItem("idPerson");

  const [reportes, setReportes] = useState([]);
  const [periodoVigente, setPeriodoVigente] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!idPersona) {
      setCargando(false);
      setError("No se pudo identificar su sesión. Vuelva a iniciar sesión.");
      return;
    }

    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/reportes/colaborador/${idPersona}?solicitante=${idPersona}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setError(datos.error || "No se pudieron cargar sus reportes.");
          return;
        }

        setReportes(datos.reportes || []);
        setPeriodoVigente(datos.periodoVigente || null);
      } catch {
        setError("No se pudo conectar con el servidor.");
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, [idPersona]);

  // El reporte del periodo vigente, si existe.
  const reporteVigente = reportes.find((r) => r.periodoVigente);

  // El resto: periodos anteriores, abiertos o cerrados.
  const anteriores = reportes.filter((r) => !r.periodoVigente);

  // Los que siguen abiertos aunque su periodo ya no sea el vigente.
  const abiertosAnteriores = anteriores.filter((r) => r.abierto);

  return (
    <div className="mir-page">
      <Header />

      <main className="mir-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Mi evaluación"},
          ]}
        />
        <h2 className="mir-subtitulo">Mi evaluación de desempeño</h2>

        {error && <p className="mir-error">{error}</p>}

        {/* ========== PERIODO VIGENTE ========== */}
        {!error && (
          <section className="mir-seccion">
            <h3 className="mir-seccion-titulo">Periodo actual</h3>

            {/* Caso 1: hay reporte abierto */}
            {reporteVigente && reporteVigente.abierto && (
              <article className="mir-destacado mir-destacado-abierto">
                <div className="mir-destacado-info">
                  <span className="mir-badge mir-badge-abierto">
                    Evaluación abierta
                  </span>
                  <p className="mir-destacado-periodo">
                    {reporteVigente.periodo}
                  </p>
                  <p className="mir-destacado-dato">
                    Evaluador: {reporteVigente.evaluador}
                  </p>
                  <p className="mir-destacado-nota">
                    Su evaluación está en curso. Puede consultarla y registrar
                    sus comentarios.
                  </p>
                </div>

                <button
                  className="mir-btn-principal"
                  onClick={() => navigate(`/evaluacion/${reporteVigente.id}`)}
                >
                  Abrir evaluación
                </button>
              </article>
            )}

            {/* Caso 2: hay reporte, pero cerrado */}
            {reporteVigente && !reporteVigente.abierto && (
              <article className="mir-destacado mir-destacado-cerrado">
                <div className="mir-destacado-info">
                  <span className="mir-badge mir-badge-cerrado">
                    Evaluación cerrada
                  </span>
                  <p className="mir-destacado-periodo">
                    {reporteVigente.periodo}
                  </p>
                  <p className="mir-destacado-dato">
                    Evaluador: {reporteVigente.evaluador}
                    {reporteVigente.closedAt &&
                      ` · Cerrada el ${formatearFecha(
                        reporteVigente.closedAt
                      )}`}
                  </p>
                  <p className="mir-destacado-nota">
                    Su evaluación de este periodo ya fue finalizada. Puede
                    consultarla pero no modificarla.
                  </p>
                </div>

                <div className="mir-destacado-resultado">
                  {reporteVigente.calificacion !== null && (
                    <>
                      <span className="mir-resultado-valor">
                        {Number(reporteVigente.calificacion).toFixed(2)}%
                      </span>
                      {reporteVigente.nivel && (
                        <span
                          className={`mir-nivel nivel-${reporteVigente.nivel}`}
                        >
                          {ETIQUETAS_NIVEL[reporteVigente.nivel]}
                        </span>
                      )}
                    </>
                  )}
                  <button
                    className="mir-btn-consultar"
                    onClick={() => navigate(`/evaluacion/${reporteVigente.id}`)}
                  >
                    Consultar
                  </button>
                </div>
              </article>
            )}

            {/* Caso 3: no hay reporte en el periodo vigente */}
            {!reporteVigente && (
              <article className="mir-destacado mir-destacado-vacio">
                <div className="mir-destacado-info">
                  <span className="mir-badge mir-badge-pendiente">
                    Sin evaluación
                  </span>
                  <p className="mir-destacado-periodo">
                    {periodoVigente
                      ? periodoVigente.nombre
                      : "Periodo no definido"}
                  </p>
                  <p className="mir-destacado-nota">
                    Su jefe directo aún no ha abierto su evaluación para este
                    periodo. Cuando lo haga, aparecerá aquí.
                  </p>
                </div>
              </article>
            )}
          </section>
        )}

        {/* ========== AVISO DE PENDIENTES ========== */}
        {abiertosAnteriores.length > 0 && (
          <p className="mir-aviso-pendientes">
            Tiene {abiertosAnteriores.length}{" "}
            {abiertosAnteriores.length === 1
              ? "evaluación abierta de un periodo anterior"
              : "evaluaciones abiertas de periodos anteriores"}
            . Puede revisarlas en la tabla de abajo.
          </p>
        )}

        {/* ========== PERIODOS ANTERIORES ========== */}
        {anteriores.length > 0 && (
          <section className="mir-seccion">
            <h3 className="mir-seccion-titulo">Periodos anteriores</h3>

            <table className="mir-tabla">
              <thead>
                <tr>
                  <th>Periodo</th>
                  <th>Evaluador</th>
                  <th>Estado</th>
                  <th>Calificación</th>
                  <th>Nivel</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {anteriores.map((r) => (
                  <tr key={r.id} className={r.abierto ? "mir-fila-abierta" : ""}>
                    <td className="mir-td-periodo">{r.periodo}</td>
                    <td>{r.evaluador}</td>
                    <td>
                      <span
                        className={`mir-badge-tabla ${
                          r.abierto ? "estado-abierto" : "estado-cerrado"
                        }`}
                      >
                        {r.abierto ? "Abierta" : "Cerrada"}
                      </span>
                    </td>
                    <td className="mir-td-calif">
                      {r.calificacion !== null
                        ? `${Number(r.calificacion).toFixed(2)}%`
                        : "—"}
                    </td>
                    <td>
                      {r.nivel && (
                        <span className={`mir-nivel nivel-${r.nivel}`}>
                          {ETIQUETAS_NIVEL[r.nivel]}
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        className="mir-btn-ver"
                        onClick={() => navigate(`/evaluacion/${r.id}`)}
                      >
                        {r.abierto ? "Abrir" : "Consultar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Sin ningún reporte en todo el historial */}
        {!error && reportes.length === 0 && (
          <p className="mir-sin-historial">
            Todavía no tiene evaluaciones registradas en la plataforma.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
}