import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import miniReport from "../../assets/miniReport.png";
import "./GestionarReportes.css";
import Footer from "../../components/Footer"
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

const ESTADOS = ["Todos", "Abierto", "Cerrado"];

const NIVELES = [
  { valor: "Todos", label: "Todos" },
  { valor: "bajo", label: "Bajo desempeño" },
  { valor: "esperado", label: "Desempeño esperado" },
  { valor: "alto", label: "Alto desempeño" },
];

const filtrosVacios = {
  periodo: "Todos",
  colaborador: "Todos",
  evaluador: "Todos",
  departamento: "Todos",
  estado: "Todos",
  nivel: "Todos",
};

export default function GestionarReportes() {
  const navigate = useNavigate();
  const idSolicitante = localStorage.getItem("idPerson");

  const [panelAbierto, setPanelAbierto] = useState(false);
  // La preferencia de vista se recuerda entre visitas.
  const [vista, setVista] = useState(
    () => localStorage.getItem("vistaReportes") || "tarjetas"
  );

  const cambiarVista = (modo) => {
    setVista(modo);
    localStorage.setItem("vistaReportes", modo);
  };
  const [catalogos, setCatalogos] = useState(null);

  const [filtrosTemp, setFiltrosTemp] = useState(filtrosVacios);
  const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosVacios);

  const [reportes, setReportes] = useState([]);
  const [yaFiltro, setYaFiltro] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  // Catálogos de los filtros: una sola vez.
  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/gestion-reportes/catalogos?solicitante=${idSolicitante}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setError(datos.error || "No se pudieron cargar los filtros.");
          return;
        }

        setCatalogos(datos);
      } catch {
        setError("No se pudo conectar con el servidor.");
      }
    }
    cargar();
  }, [idSolicitante]);

  const handleCambioFiltro = (campo, valor) => {
    setFiltrosTemp((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleAceptar = async () => {
    setFiltrosAplicados(filtrosTemp);
    setPanelAbierto(false);
    setYaFiltro(true);
    setCargando(true);
    setError("");

    const params = new URLSearchParams({
      solicitante: idSolicitante,
      ...filtrosTemp,
    });

    try {
      const respuesta = await fetch(`${API_URL}/gestion-reportes?${params}`);
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudieron cargar los reportes.");
        setReportes([]);
        return;
      }

      setReportes(datos);
    } catch {
      setError("No se pudo conectar con el servidor.");
      setReportes([]);
    } finally {
      setCargando(false);
    }
  };

  const handleLimpiar = () => {
    setFiltrosTemp(filtrosVacios);
  };

  // Agrupa por periodo para mostrar una sección por cada uno.
  const porPeriodo = reportes.reduce((acc, r) => {
    (acc[r.periodo] = acc[r.periodo] || []).push(r);
    return acc;
  }, {});

  // Cuenta los filtros activos, para el contador del botón.
  const filtrosActivos = Object.values(filtrosAplicados).filter(
    (v) => v !== "Todos"
  ).length;

  const esAdmin = catalogos?.rol === "administrador";

  return (
    <div className="reportes-page">
      <Header />

      <main className="reportes-main">
            <Migas
                  ruta={[
                    { label: "Menú", a: "/menu" },
                    { label: "Gestionar reportes", a: "/Gestionar reportes" },
                  ]}
                />
        <h2 className="reportes-subtitulo">Gestionar reportes</h2>

        <div className="reportes-barra">
          <button
            className={`reportes-btn-filtros ${panelAbierto ? "activo" : ""}`}
            onClick={() => setPanelAbierto(!panelAbierto)}
          >
            Filtros
            {filtrosActivos > 0 && (
              <span className="reportes-contador">{filtrosActivos}</span>
            )}
          </button>

          {yaFiltro && !cargando && (
            <span className="reportes-total">
              {reportes.length} {reportes.length === 1 ? "reporte" : "reportes"}
            </span>
          )}

          {yaFiltro && !cargando && reportes.length > 0 && (
            <div className="reportes-vista">
              <button
                className={`reportes-vista-btn ${vista === "tarjetas" ? "activo" : ""
                  }`}
                title="Ver como miniaturas"
                onClick={() => cambiarVista("tarjetas")}
              >
                ▦ Miniaturas
              </button>
              <button
                className={`reportes-vista-btn ${vista === "lista" ? "activo" : ""}`}
                title="Ver como lista"
                onClick={() => cambiarVista("lista")}
              >
                ☰ Lista
              </button>
            </div>
          )}
        </div>

        {panelAbierto && catalogos && (
          <div className="filtros-panel">
            <div className="filtros-grid">
              <div className="filtro-campo">
                <label htmlFor="f-periodo">Periodo</label>
                <select
                  id="f-periodo"
                  value={filtrosTemp.periodo}
                  onChange={(e) => handleCambioFiltro("periodo", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.periodos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-campo">
                <label htmlFor="f-colaborador">Colaborador</label>
                <select
                  id="f-colaborador"
                  value={filtrosTemp.colaborador}
                  onChange={(e) =>
                    handleCambioFiltro("colaborador", e.target.value)
                  }
                >
                  <option value="Todos">Todos</option>
                  {catalogos.colaboradores.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {esAdmin && (
                <div className="filtro-campo">
                  <label htmlFor="f-evaluador">Evaluador</label>
                  <select
                    id="f-evaluador"
                    value={filtrosTemp.evaluador}
                    onChange={(e) =>
                      handleCambioFiltro("evaluador", e.target.value)
                    }
                  >
                    <option value="Todos">Todos</option>
                    {catalogos.evaluadores.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="filtro-campo">
                <label htmlFor="f-departamento">Departamento</label>
                <select
                  id="f-departamento"
                  value={filtrosTemp.departamento}
                  onChange={(e) =>
                    handleCambioFiltro("departamento", e.target.value)
                  }
                >
                  <option value="Todos">Todos</option>
                  {catalogos.departamentos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-campo">
                <label htmlFor="f-estado">Estado</label>
                <select
                  id="f-estado"
                  value={filtrosTemp.estado}
                  onChange={(e) => handleCambioFiltro("estado", e.target.value)}
                >
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-campo">
                <label htmlFor="f-nivel">Nivel de desempeño</label>
                <select
                  id="f-nivel"
                  value={filtrosTemp.nivel}
                  onChange={(e) => handleCambioFiltro("nivel", e.target.value)}
                >
                  {NIVELES.map((n) => (
                    <option key={n.valor} value={n.valor}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filtros-acciones">
              <button className="filtros-limpiar" onClick={handleLimpiar}>
                Limpiar
              </button>
              <button className="filtros-aceptar" onClick={handleAceptar}>
                Aplicar filtros
              </button>
            </div>
          </div>
        )}

        {error && <p className="reportes-error">{error}</p>}

        {!yaFiltro && !error && (
          <div className="reportes-vacio">
            <p className="reportes-vacio-titulo">Seleccione los filtros</p>
            <p className="reportes-vacio-texto">
              Abra el panel de filtros y aplique los criterios para ver los
              reportes.
            </p>
          </div>
        )}

        {cargando && <p className="reportes-mensaje">Cargando reportes...</p>}

        {yaFiltro && !cargando && reportes.length === 0 && !error && (
          <div className="reportes-vacio">
            <p className="reportes-vacio-titulo">Sin resultados</p>
            <p className="reportes-vacio-texto">
              No se encontraron reportes con los filtros seleccionados.
            </p>
          </div>
        )}

        {yaFiltro &&
          !cargando &&
          Object.entries(porPeriodo).map(([periodo, lista]) => (
            <section key={periodo} className="reportes-grupo">
              <h3 className="reportes-anio">
                {periodo}
                <span className="reportes-anio-conteo">{lista.length}</span>
              </h3>

              {/* ---------- Vista de miniaturas ---------- */}
              {vista === "tarjetas" && (
                <div className="reportes-grid">
                  {lista.map((r) => (
                    <article
                      key={r.id}
                      className="reporte-card"
                      onClick={() => navigate(`/evaluacion/${r.id}`)}
                    >
                      <div className="reporte-preview-wrap">
                        <img
                          src={miniReport}
                          alt="Vista previa del reporte"
                          className="reporte-preview"
                        />
                        <span
                          className={`reporte-estado ${r.abierto ? "estado-abierto" : "estado-cerrado"
                            }`}
                        >
                          {r.abierto ? "Abierto" : "Cerrado"}
                        </span>

                        <button
                          className="reporte-btn-pdf"
                          title="Descargar como PDF"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(
                              `/evaluacion/${r.id}?imprimir=1`,
                              "_blank",
                              "noopener"
                            );
                          }}
                        >
                          PDF
                          <span className="reporte-pdf-flecha">↓</span>
                        </button>
                      </div>

                      <p className="reporte-nombre">{r.colaborador}</p>
                      <p className="reporte-dato">{r.puesto}</p>

                      {r.calificacion !== null && (
                        <p className={`reporte-calif nivel-${r.nivel || "bajo"}`}>
                          {Number(r.calificacion).toFixed(2)}%
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {/* ---------- Vista de lista ---------- */}
              {vista === "lista" && (
                <div className="reportes-tabla-scroll">
                  <table className="reportes-tabla">
                    <thead>
                      <tr>
                        <th>Colaborador</th>
                        <th>Departamento</th>
                        <th>Estado</th>
                        <th>Calificación</th>
                        <th className="reportes-th-acciones">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.map((r) => (
                        <tr key={r.id}>
                          <td className="reportes-td-nombre">
                            {r.colaborador}
                            <span className="reportes-td-puesto">{r.puesto}</span>
                          </td>
                          <td>{r.departamento || "—"}</td>
                          <td>
                            <span
                              className={`reportes-badge ${r.abierto ? "estado-abierto" : "estado-cerrado"
                                }`}
                            >
                              {r.abierto ? "Abierto" : "Cerrado"}
                            </span>
                          </td>
                          <td>
                            {r.calificacion !== null ? (
                              <span
                                className={`reportes-calif-pill nivel-${r.nivel || "bajo"
                                  }`}
                              >
                                {Number(r.calificacion).toFixed(2)}%
                              </span>
                            ) : (
                              <span className="reportes-sin-calif">—</span>
                            )}
                          </td>
                          <td className="reportes-td-acciones">
                            <button
                              className="reportes-btn-abrir"
                              onClick={() => navigate(`/evaluacion/${r.id}`)}
                            >
                              Abrir
                            </button>
                            <button
                              className="reportes-btn-pdf-lista"
                              title="Descargar como PDF"
                              onClick={() =>
                                window.open(
                                  `/evaluacion/${r.id}?imprimir=1`,
                                  "_blank",
                                  "noopener"
                                )
                              }
                            >
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
      </main>
      <Footer />
    </div>
  );
}