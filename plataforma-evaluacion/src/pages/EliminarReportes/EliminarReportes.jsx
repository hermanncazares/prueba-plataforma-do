import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./EliminarReportes.css";
import Migas from "../../components/Migas"

import { API_URL } from "../../config/api";

const ESTADOS = ["Todos", "Abierto", "Cerrado"];

const filtrosVacios = {
  periodo: "Todos",
  colaborador: "Todos",
  evaluador: "Todos",
  departamento: "Todos",
  estado: "Todos",
};

const formatearFecha = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-MX");
};

export default function EliminarReportes() {
  const navigate = useNavigate();
  const idSolicitante = localStorage.getItem("idPerson");

  const [catalogos, setCatalogos] = useState(null);
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [reportes, setReportes] = useState([]);

  const [yaConsulto, setYaConsulto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Flujo de borrado: null → "aviso" → "confirmar"
  const [porEliminar, setPorEliminar] = useState(null);
  const [pasoBorrado, setPasoBorrado] = useState(null);
  const [textoConfirmacion, setTextoConfirmacion] = useState("");
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/admin-reportes/catalogos?solicitante=${idSolicitante}`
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

  const handleCambio = (campo, valor) => {
    setFiltros((prev) => ({ ...prev, [campo]: valor }));
  };

  const consultar = async () => {
    setCargando(true);
    setError("");
    setMensaje("");
    setYaConsulto(true);

    const params = new URLSearchParams({
      solicitante: idSolicitante,
      ...filtros,
    });

    try {
      const respuesta = await fetch(`${API_URL}/admin-reportes?${params}`);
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

  const pedirBorrado = (reporte) => {
    setPorEliminar(reporte);
    setPasoBorrado("aviso");
    setTextoConfirmacion("");
    setError("");
  };

  const cancelarBorrado = () => {
    setPorEliminar(null);
    setPasoBorrado(null);
    setTextoConfirmacion("");
  };

  const handleEliminar = async () => {
    setEliminando(true);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_URL}/admin-reportes/${porEliminar.id}?solicitante=${idSolicitante}`,
        { method: "DELETE" }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo eliminar el reporte.");
        return;
      }

      setMensaje(datos.mensaje);
      cancelarBorrado();
      await consultar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="elim-page">
      <Header />

      <main className="elim-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Configuración", a: "/configuracion" },
            { label: "Eliminar reportes" },
          ]}
        />
        <h2 className="elim-subtitulo">Eliminar reportes</h2>

        <p className="elim-advertencia">
          Los reportes eliminados desde esta pantalla se borran de forma
          permanente de la base de datos, junto con sus objetivos,
          calificaciones y comentarios. Esta acción no se puede deshacer.
        </p>

        {/* ---------- Filtros ---------- */}
        {catalogos && (
          <div className="elim-filtros">
            <div className="elim-filtros-grid">
              <div className="elim-campo">
                <label htmlFor="f-periodo">Periodo</label>
                <select
                  id="f-periodo"
                  value={filtros.periodo}
                  onChange={(e) => handleCambio("periodo", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.periodos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="elim-campo">
                <label htmlFor="f-colaborador">Colaborador</label>
                <select
                  id="f-colaborador"
                  value={filtros.colaborador}
                  onChange={(e) => handleCambio("colaborador", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.colaboradores.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="elim-campo">
                <label htmlFor="f-evaluador">Evaluador</label>
                <select
                  id="f-evaluador"
                  value={filtros.evaluador}
                  onChange={(e) => handleCambio("evaluador", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.evaluadores.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="elim-campo">
                <label htmlFor="f-departamento">Departamento</label>
                <select
                  id="f-departamento"
                  value={filtros.departamento}
                  onChange={(e) => handleCambio("departamento", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.departamentos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="elim-campo">
                <label htmlFor="f-estado">Estado</label>
                <select
                  id="f-estado"
                  value={filtros.estado}
                  onChange={(e) => handleCambio("estado", e.target.value)}
                >
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="elim-filtros-acciones">
              <button
                className="elim-btn-limpiar"
                onClick={() => setFiltros(filtrosVacios)}
              >
                Limpiar
              </button>
              <button
                className="elim-btn-consultar"
                disabled={cargando}
                onClick={consultar}
              >
                {cargando ? "Consultando..." : "Consultar"}
              </button>
            </div>
          </div>
        )}

        {mensaje && <p className="elim-exito">{mensaje}</p>}
        {error && <p className="elim-error">{error}</p>}

        {cargando && <p className="elim-estado">Consultando reportes...</p>}

        {!yaConsulto && !error && !cargando && (
          <div className="elim-vacio">
            <p className="elim-vacio-titulo">Configure la consulta</p>
            <p className="elim-vacio-texto">
              Seleccione los filtros y presione Consultar para ver los reportes.
            </p>
          </div>
        )}

        {yaConsulto && !cargando && reportes.length === 0 && !error && (
          <div className="elim-vacio">
            <p className="elim-vacio-titulo">Sin resultados</p>
            <p className="elim-vacio-texto">
              No se encontraron reportes con los filtros seleccionados.
            </p>
          </div>
        )}

        {yaConsulto && !cargando && reportes.length > 0 && (
          <>
            <p className="elim-total">
              {reportes.length}{" "}
              {reportes.length === 1 ? "reporte" : "reportes"}
            </p>

            <div className="elim-tabla-scroll">
              <table className="elim-tabla">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Periodo</th>
                    <th>Colaborador</th>
                    <th>No. Emp.</th>
                    <th>Departamento</th>
                    <th>Evaluador</th>
                    <th>Estado</th>
                    <th>Calif.</th>
                    <th>Creado</th>
                    <th></th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {reportes.map((r) => (
                    <tr key={r.id}>
                      <td className="elim-td-id">#{r.id}</td>
                      <td>{r.periodo}</td>
                      <td className="elim-td-nombre">{r.colaborador}</td>
                      <td>{r.numeroEmpleado || "—"}</td>
                      <td>{r.departamento || "—"}</td>
                      <td>{r.evaluador}</td>
                      <td>
                        <span
                          className={`elim-badge ${r.abierto ? "estado-abierto" : "estado-cerrado"
                            }`}
                        >
                          {r.abierto ? "Abierto" : "Cerrado"}
                        </span>
                      </td>
                      <td className="elim-td-calif">
                        {r.calificacion !== null
                          ? `${Number(r.calificacion).toFixed(2)}%`
                          : "—"}
                      </td>
                      <td className="elim-td-fecha">
                        {formatearFecha(r.createdAt)}
                      </td>
                      <td>
                        <button
                          className="elim-btn-abrir"
                          onClick={() => navigate(`/evaluacion/${r.id}`)}
                        >
                          Abrir
                        </button>
                      </td>
                      <td>
                        <button
                          className="elim-btn-eliminar"
                          onClick={() => pedirBorrado(r)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      <Footer />

      {/* ---------- Paso 1: aviso ---------- */}
      {pasoBorrado === "aviso" && porEliminar && (
        <div className="modal-overlay" onClick={cancelarBorrado}>
          <div
            className="modal-caja modal-caja-ancha"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="modal-titulo-alerta">Eliminar reporte</p>

            <p className="modal-texto">
              Se va a eliminar permanentemente la evaluación de{" "}
              <strong>{porEliminar.colaborador}</strong> del periodo{" "}
              <strong>{porEliminar.periodo}</strong>.
            </p>
            <p className="modal-aviso">
              Se borrarán también sus objetivos, calificaciones de competencias
              y comentarios. Esta acción no se puede deshacer ni recuperar.
            </p>

            <div className="modal-botones">
              <button
                className="modal-btn-si"
                onClick={() => setPasoBorrado("confirmar")}
              >
                Aceptar
              </button>
              <button className="modal-btn-no" onClick={cancelarBorrado}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Paso 2: confirmación escrita ---------- */}
      {pasoBorrado === "confirmar" && porEliminar && (
        <div className="modal-overlay" onClick={cancelarBorrado}>
          <div
            className="modal-caja modal-caja-ancha"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="modal-titulo-alerta">Confirmación requerida</p>

            <p className="modal-texto">
              Para eliminar el reporte <strong>#{porEliminar.id}</strong>,
              escriba <strong>eliminar</strong> en el campo de abajo.
            </p>

            <input
              type="text"
              className="modal-input"
              placeholder="Escriba: eliminar"
              value={textoConfirmacion}
              autoFocus
              onChange={(e) => setTextoConfirmacion(e.target.value)}
            />

            {error && <p className="modal-error">{error}</p>}

            <div className="modal-botones">
              <button
                className="modal-btn-si"
                disabled={
                  eliminando ||
                  textoConfirmacion.trim().toLowerCase() !== "eliminar"
                }
                onClick={handleEliminar}
              >
                {eliminando ? "Eliminando..." : "Eliminar definitivamente"}
              </button>
              <button className="modal-btn-no" onClick={cancelarBorrado}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
