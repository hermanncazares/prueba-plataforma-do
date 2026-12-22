import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import "./EvaluarColaboradores.css";
import Footer from "../../components/Footer.jsx";
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

export default function EvaluarColaboradores() {
  const navigate = useNavigate();
  const idEvaluador = localStorage.getItem("idPerson");

  const [periodos, setPeriodos] = useState([]);
  const [periodoId, setPeriodoId] = useState("");

  const [colaboradores, setColaboradores] = useState([]);
  const [colaboradorId, setColaboradorId] = useState("");

  const [reportes, setReportes] = useState([]);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [creando, setCreando] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Carga los periodos y preselecciona el vigente.
  useEffect(() => {
    async function cargarPeriodos() {
      try {
        const respuesta = await fetch(`${API_URL}/reportes/periodos`);
        const datos = await respuesta.json();

        if (!respuesta.ok) return;

        setPeriodos(datos);

        const vigente = datos.find((p) => p.vigente);
        if (vigente) setPeriodoId(String(vigente.id));
      } catch {
        setError("No se pudo conectar con el servidor.");
      }
    }
    cargarPeriodos();
  }, []);

  // Recarga colaboradores y reportes cuando cambia el periodo.
  const cargarDatos = async (idPeriodo) => {
    setCargando(true);
    try {
      const [respColaboradores, respReportes] = await Promise.all([
        fetch(
          `${API_URL}/reportes/colaboradores/${idEvaluador}?periodo=${idPeriodo}&solicitante=${idEvaluador}`
        ),
        fetch(
          `${API_URL}/reportes/evaluador/${idEvaluador}?periodo=${idPeriodo}&solicitante=${idEvaluador}`
        ),
      ]);

      const datosColaboradores = await respColaboradores.json();
      const datosReportes = await respReportes.json();

      setColaboradores(respColaboradores.ok ? datosColaboradores : []);
      setReportes(respReportes.ok ? datosReportes : []);

      if (!respColaboradores.ok) {
        setError(datosColaboradores.error || "");
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!periodoId || !idEvaluador) return;
    cargarDatos(periodoId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodoId, idEvaluador]);

  const handleCrear = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!periodoId || !colaboradorId) {
      setError("Seleccione el periodo y el colaborador.");
      return;
    }

    setCreando(true);

    try {
      const respuesta = await fetch(`${API_URL}/reportes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          solicitante: idEvaluador,
          idEvaluador,
          idColaborador: colaboradorId,
          idPeriodo: periodoId,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo crear el reporte.");
        return;
      }

      setMensaje("Reporte creado correctamente.");
      setColaboradorId("");

      // Recarga para que el nuevo reporte aparezca en la lista.
      await cargarDatos(periodoId);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCreando(false);
    }
  };

  // Solo se pueden evaluar los que aún no tienen reporte.
  const disponibles = colaboradores.filter((c) => !c.idReporte);

  const periodoActual = periodos.find((p) => String(p.id) === periodoId);

  return (
    <div className="eval-page">
      <Header />

      <main className="eval-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Evaluar colaboradores"},
          ]}
        />
        <h2 className="eval-subtitulo">Evaluar colaboradores</h2>

        {/* ---------- Formulario de creación ---------- */}
        <div className="eval-card">
          <h3 className="eval-card-titulo">Nuevo reporte</h3>

          <form onSubmit={handleCrear}>
            <div className="eval-campo">
              <label htmlFor="periodo">Periodo</label>
              <select
                id="periodo"
                value={periodoId}
                onChange={(e) => {
                  setPeriodoId(e.target.value);
                  setColaboradorId("");
                  setMensaje("");
                  setError("");
                }}
              >
                <option value="">Seleccionar</option>
                {periodos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                    {p.vigente ? " (vigente)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="eval-campo">
              <label htmlFor="colaborador">Colaborador</label>
              <select
                id="colaborador"
                value={colaboradorId}
                disabled={!periodoId || disponibles.length === 0}
                onChange={(e) => setColaboradorId(e.target.value)}
              >
                <option value="">Seleccionar</option>
                {disponibles.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} — {c.puesto}
                  </option>
                ))}
              </select>

              {periodoId && colaboradores.length === 0 && !cargando && (
                <p className="eval-nota">
                  No tiene colaboradores asignados a su supervisión.
                </p>
              )}

              {periodoId &&
                colaboradores.length > 0 &&
                disponibles.length === 0 && (
                  <p className="eval-nota">
                    Todos sus colaboradores ya tienen reporte en este periodo.
                  </p>
                )}
            </div>

            {error && <p className="eval-error">{error}</p>}
            {mensaje && <p className="eval-exito">{mensaje}</p>}

            <button
              type="submit"
              className="eval-boton"
              disabled={creando || !colaboradorId}
            >
              {creando ? "Creando..." : "Crear reporte"}
            </button>
          </form>
        </div>

        {/* ---------- Reportes existentes ---------- */}
        <section className="eval-lista">
          <h3 className="eval-lista-titulo">
            Reportes del periodo
            {periodoActual && (
              <span className="eval-lista-periodo">{periodoActual.nombre}</span>
            )}
          </h3>

          {cargando && <p className="eval-nota">Cargando...</p>}

          {!cargando && reportes.length === 0 && (
            <p className="eval-nota">
              Aún no hay reportes creados en este periodo.
            </p>
          )}

          {!cargando && reportes.length > 0 && (
            <table className="eval-tabla">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Puesto</th>
                  <th>Estado</th>
                  <th>Calificación</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reportes.map((r) => (
                  <tr key={r.id}>
                    <td className="eval-td-nombre">{r.colaborador}</td>
                    <td>{r.puesto}</td>
                    <td>
                      <span
                        className={`eval-estado ${
                          r.abierto ? "estado-abierto" : "estado-cerrado"
                        }`}
                      >
                        {r.abierto ? "Abierto" : "Cerrado"}
                      </span>
                    </td>
                    <td className="eval-td-calif">
                      {r.calificacion !== null
                        ? `${Number(r.calificacion).toFixed(2)}%`
                        : "—"}
                    </td>
                    <td>
                      <button
                        className="eval-btn-abrir"
                        onClick={() => navigate(`/evaluacion/${r.id}`)}
                      >
                        Abrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}