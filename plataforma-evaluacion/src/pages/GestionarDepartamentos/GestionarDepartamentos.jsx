import { useState, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./GestionarDepartamentos.css";
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

export default function GestionarDepartamentos() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [departamentos, setDepartamentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [nuevo, setNuevo] = useState("");
  const [creando, setCreando] = useState(false);

  // id del que se está editando, y el texto en curso
  const [editando, setEditando] = useState(null);
  const [textoEdicion, setTextoEdicion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [porEliminar, setPorEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    try {
      const respuesta = await fetch(
        `${API_URL}/departamentos?solicitante=${idSolicitante}`
      );
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudieron cargar los departamentos.");
        return;
      }

      setDepartamentos(datos);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCrear = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!nuevo.trim()) {
      setError("Escriba el nombre del departamento.");
      return;
    }

    setCreando(true);

    try {
      const respuesta = await fetch(`${API_URL}/departamentos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nuevo,
          solicitante: idSolicitante,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo crear el departamento.");
        return;
      }

      setMensaje(datos.mensaje);
      setNuevo("");
      await cargar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCreando(false);
    }
  };

  const iniciarEdicion = (d) => {
    setEditando(d.id);
    setTextoEdicion(d.nombre);
    setError("");
    setMensaje("");
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setTextoEdicion("");
  };

  const handleRenombrar = async (id) => {
    if (!textoEdicion.trim()) {
      setError("El nombre no puede quedar vacío.");
      return;
    }

    setGuardando(true);
    setError("");

    try {
      const respuesta = await fetch(`${API_URL}/departamentos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: textoEdicion,
          solicitante: idSolicitante,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo actualizar.");
        return;
      }

      setMensaje(datos.mensaje);
      cancelarEdicion();
      await cargar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  const handleEstado = async (d) => {
    setError("");
    setMensaje("");

    try {
      const respuesta = await fetch(
        `${API_URL}/departamentos/${d.id}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activo: !d.activo,
            solicitante: idSolicitante,
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo cambiar el estado.");
        return;
      }

      setMensaje(datos.mensaje);
      await cargar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    }
  };

  const handleEliminar = async () => {
    setEliminando(true);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_URL}/departamentos/${porEliminar.id}?solicitante=${idSolicitante}`,
        { method: "DELETE" }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo eliminar.");
        setPorEliminar(null);
        return;
      }

      setMensaje(datos.mensaje);
      setPorEliminar(null);
      await cargar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setEliminando(false);
    }
  };

  const activos = departamentos.filter((d) => d.activo).length;
  const totalPersonas = departamentos.reduce((a, d) => a + d.personas, 0);

  return (
    <div className="dep-page">
      <Header />

      <main className="dep-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Configuración", a: "/configuracion" },
            { label: "Departamentos" },
          ]}
        />
        <h2 className="dep-subtitulo">Departamentos</h2>

        <p className="dep-intro">
          Catálogo único de departamentos. Al estar centralizado, el mismo
          departamento no puede registrarse con nombres distintos. Renombrar
          uno actualiza a todo el personal que lo tiene asignado.
        </p>

        {/* ---------- Alta ---------- */}
        <form className="dep-alta" onSubmit={handleCrear}>
          <input
            type="text"
            className="dep-alta-input"
            placeholder="Nombre del nuevo departamento"
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
          />
          <button
            type="submit"
            className="dep-btn-crear"
            disabled={creando}
          >
            {creando ? "Creando..." : "Agregar"}
          </button>
        </form>

        {mensaje && <p className="dep-exito">{mensaje}</p>}
        {error && <p className="dep-error">{error}</p>}

        {cargando && <p className="dep-estado">Cargando departamentos...</p>}

        {!cargando && departamentos.length > 0 && (
          <>
            <p className="dep-resumen">
              {departamentos.length} departamentos · {activos} activos ·{" "}
              {totalPersonas} personas asignadas
            </p>

            <table className="dep-tabla">
              <thead>
                <tr>
                  <th>Departamento</th>
                  <th>Personas</th>
                  <th>Estado</th>
                  <th className="dep-th-acciones">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {departamentos.map((d) => (
                  <tr key={d.id} className={!d.activo ? "dep-fila-off" : ""}>
                    <td className="dep-td-nombre">
                      {editando === d.id ? (
                        <input
                          type="text"
                          className="dep-input-edicion"
                          value={textoEdicion}
                          autoFocus
                          onChange={(e) => setTextoEdicion(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRenombrar(d.id);
                            if (e.key === "Escape") cancelarEdicion();
                          }}
                        />
                      ) : (
                        d.nombre
                      )}
                    </td>

                    <td className="dep-td-personas">
                      {d.personas > 0 ? (
                        <span className="dep-conteo">{d.personas}</span>
                      ) : (
                        <span className="dep-conteo-vacio">vacío</span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`dep-badge ${d.activo ? "dep-badge-activo" : "dep-badge-inactivo"
                          }`}
                      >
                        {d.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    <td className="dep-td-acciones">
                      {editando === d.id ? (
                        <>
                          <button
                            className="dep-btn-guardar"
                            disabled={guardando}
                            onClick={() => handleRenombrar(d.id)}
                          >
                            {guardando ? "..." : "Guardar"}
                          </button>
                          <button
                            className="dep-btn-secundario"
                            onClick={cancelarEdicion}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="dep-btn-secundario"
                            onClick={() => iniciarEdicion(d)}
                          >
                            Renombrar
                          </button>
                          <button
                            className="dep-btn-secundario"
                            onClick={() => handleEstado(d)}
                          >
                            {d.activo ? "Desactivar" : "Activar"}
                          </button>
                          <button
                            className="dep-btn-eliminar"
                            disabled={d.personas > 0}
                            title={
                              d.personas > 0
                                ? "Tiene personal asignado"
                                : "Eliminar definitivamente"
                            }
                            onClick={() => setPorEliminar(d)}
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>

      <Footer />

      {/* ---------- Confirmación de borrado ---------- */}
      {porEliminar && (
        <div className="modal-overlay" onClick={() => setPorEliminar(null)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
            <p className="modal-texto">
              ¿Eliminar el departamento{" "}
              <strong>{porEliminar.nombre}</strong>?
            </p>
            <p className="modal-aviso">
              No tiene personal asignado, así que puede borrarse sin afectar
              registros existentes.
            </p>

            <div className="modal-botones">
              <button
                className="modal-btn-si"
                disabled={eliminando}
                onClick={handleEliminar}
              >
                {eliminando ? "Eliminando..." : "Sí"}
              </button>
              <button
                className="modal-btn-no"
                onClick={() => setPorEliminar(null)}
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