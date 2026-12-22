import { useState, useEffect } from "react";
import Header from "../../components/Header";
import "./GestionSupervision.css";
import Footer from "../../components/Footer"
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

export default function GestionSupervision() {
  const [jefes, setJefes] = useState([]);
  const [jefeId, setJefeId] = useState("");
  const [supervisados, setSupervisados] = useState([]);

  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState([]);

  // Guarda qué acción se está confirmando: { tipo, persona }
  const [confirmacion, setConfirmacion] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Carga el catálogo de jefes una sola vez.
  useEffect(() => {
    async function cargarJefes() {
      try {
        const respuesta = await fetch(`${API_URL}/supervision/jefes`);
        const datos = await respuesta.json();
        setJefes(respuesta.ok ? datos : []);
      } catch {
        setError("No se pudo conectar con el servidor.");
      }
    }
    cargarJefes();
  }, []);

  // Recarga la lista de supervisados desde el servidor.
  const cargarSupervisados = async (id) => {
    setCargando(true);
    try {
      const respuesta = await fetch(`${API_URL}/supervision/${id}`);
      const datos = await respuesta.json();
      setSupervisados(respuesta.ok ? datos : []);
    } catch {
      setError("No se pudo conectar con el servidor.");
      setSupervisados([]);
    } finally {
      setCargando(false);
    }
  };

  const handleCambioJefe = async (e) => {
    const id = e.target.value;
    setJefeId(id);
    setBusqueda("");
    setResultados([]);
    setMensaje("");
    setError("");

    if (!id) {
      setSupervisados([]);
      return;
    }

    await cargarSupervisados(id);
  };

  const handleBuscar = async (e) => {
    const texto = e.target.value;
    setBusqueda(texto);
    setMensaje("");

    if (!texto.trim()) {
      setResultados([]);
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/supervision/${jefeId}/buscar?q=${encodeURIComponent(texto)}`
      );
      const datos = await respuesta.json();
      setResultados(respuesta.ok ? datos : []);
    } catch {
      setResultados([]);
      setError("No se pudo conectar con el servidor.");
    }
  };

  const handleConfirmar = async () => {
    const { tipo, persona } = confirmacion;
    const accion = tipo === "eliminar" ? "retirar" : "asignar";

    setCargando(true);
    setError("");

    try {
      const respuesta = await fetch(
        `${API_URL}/supervision/${jefeId}/${accion}/${persona.id}`,
        { method: "PUT" }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo completar la acción.");
        return;
      }

      // Se recarga desde el servidor: así la pantalla refleja
      // el estado real de la base, no una suposición local.
      await cargarSupervisados(jefeId);

      setMensaje(
        tipo === "eliminar"
          ? `${persona.nombre} fue retirado de la supervisión.`
          : `${persona.nombre} fue agregado a la supervisión.`
      );

      setBusqueda("");
      setResultados([]);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setConfirmacion(null);
      setCargando(false);
    }
  };

  const jefeSeleccionado = jefes.find((j) => String(j.id) === String(jefeId));

  return (
    <div className="sup-page">
      <Header />

      <main className="sup-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
            { label: "Gestionar supervisión" },
          ]}
        />
        <h2 className="sup-subtitulo">Gestión de supervisión</h2>

        <div className="sup-contenido">
          <div className="sup-columna-jefe">
            <label htmlFor="jefe" className="sup-label">
              Jefe directo
            </label>
            <select id="jefe" value={jefeId} onChange={handleCambioJefe}>
              <option value="">Seleccionar</option>
              {jefes.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nombre}
                </option>
              ))}
            </select>

            {jefes.length === 0 && (
              <p className="sup-sin-jefes">
                No hay usuarios con rol evaluador o administrador.
              </p>
            )}
          </div>

          {jefeId && (
            <div className="sup-columna-tabla">
              <div className="sup-tabla">
                <div className="sup-tabla-header">
                  Colaboradores
                  <span className="sup-tabla-conteo">
                    {supervisados.length}
                  </span>
                </div>

                {cargando && (
                  <div className="sup-tabla-vacia">Cargando...</div>
                )}

                {!cargando && supervisados.length === 0 && (
                  <div className="sup-tabla-vacia">
                    Sin colaboradores asignados.
                  </div>
                )}

                {!cargando &&
                  supervisados.map((persona) => (
                    <div key={persona.id} className="sup-fila">
                      <span className="sup-nombre">{persona.nombre}</span>
                      <button
                        className="sup-btn-quitar"
                        title="Quitar de la supervisión"
                        onClick={() =>
                          setConfirmacion({ tipo: "eliminar", persona })
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
              </div>

              <div className="sup-buscador-wrap">
                <div className="sup-buscador">
                  <input
                    type="text"
                    placeholder="Buscar colaborador"
                    value={busqueda}
                    onChange={handleBuscar}
                    autoComplete="off"
                  />
                  <span className="sup-lupa">⌕</span>
                </div>

                {busqueda.trim() && (
                  <div className="sup-resultados">
                    <p className="sup-resultados-titulo">Resultados</p>

                    {resultados.length === 0 && (
                      <p className="sup-resultados-vacio">Sin coincidencias.</p>
                    )}

                    {resultados.map((persona) => (
                      <div
                        key={persona.id}
                        className="sup-resultado-item"
                        onClick={() =>
                          setConfirmacion({ tipo: "agregar", persona })
                        }
                      >
                        <span>{persona.nombre}</span>
                        {persona.nombreJefeActual && (
                          <span className="sup-resultado-jefe">
                            Actualmente con {persona.nombreJefeActual}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {mensaje && <p className="sup-mensaje">{mensaje}</p>}
        {error && <p className="sup-error">{error}</p>}

        {confirmacion && (
          <div className="modal-overlay" onClick={() => setConfirmacion(null)}>
            <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
              <p className="modal-texto">
                {confirmacion.tipo === "eliminar" ? (
                  <>
                    ¿Retirar a <strong>{confirmacion.persona.nombre}</strong> de
                    la supervisión?
                  </>
                ) : (
                  <>
                    ¿Asignar a <strong>{confirmacion.persona.nombre}</strong> a
                    la supervisión de{" "}
                    <strong>{jefeSeleccionado?.nombre}</strong>?
                  </>
                )}
              </p>

              {confirmacion.tipo === "agregar" &&
                confirmacion.persona.nombreJefeActual && (
                  <p className="modal-aviso">
                    Dejará de reportar a{" "}
                    {confirmacion.persona.nombreJefeActual}.
                  </p>
                )}

              <div className="modal-botones">
                <button
                  className="modal-btn-si"
                  disabled={cargando}
                  onClick={handleConfirmar}
                >
                  {cargando ? "Guardando..." : "Sí"}
                </button>
                <button
                  className="modal-btn-no"
                  onClick={() => setConfirmacion(null)}
                >
                  No
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}