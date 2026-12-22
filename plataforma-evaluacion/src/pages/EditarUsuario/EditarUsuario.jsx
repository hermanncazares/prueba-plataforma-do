import { useState, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer.jsx";
import "./EditarUsuario.css";
import Migas from "../../components/Migas";


const TIPOS_USUARIO = ["Colaborador", "Evaluador", "Administrador"];

import { API_URL } from "../../config/api";

// Convierte el rol de la base ("colaborador") al texto del select.
const rolATipo = (rol) => rol.charAt(0).toUpperCase() + rol.slice(1);

export default function EditarUsuario() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [departamentos, setDepartamentos] = useState([]);

  // El catálogo se carga una sola vez al abrir la pantalla.
  useEffect(() => {
    async function cargarDepartamentos() {
      try {
        const respuesta = await fetch(
          `${API_URL}/usuarios/departamentos?solicitante=${idSolicitante}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setError(datos.error || "No se pudo cargar el catálogo.");
          return;
        }

        setDepartamentos(datos);
      } catch {
        setError("No se pudo conectar con el servidor.");
      }
    }

    cargarDepartamentos();
  }, [idSolicitante]);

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
        `${API_URL}/usuarios/buscar?q=${encodeURIComponent(
          texto
        )}&solicitante=${idSolicitante}`
      );
      const datos = await respuesta.json();
      setResultados(respuesta.ok ? datos : []);
    } catch {
      setResultados([]);
      setError("No se pudo conectar con el servidor.");
    }
  };

  const handleSeleccionar = (usuario) => {
    setForm({
      id: usuario.id,
      usuario: usuario.usuario,
      contrasena: "", // vacío: solo se cambia si se escribe algo
      nombre: usuario.nombre,
      // Puede venir null: quienes no tienen número de empleado.
      numeroEmpleado: usuario.numeroEmpleado || "",
      puesto: usuario.puesto,
      // El select trabaja con el id, no con el nombre.
      idDepartamento: usuario.idDepartamento || "",
      tipo: rolATipo(usuario.rol),
    });
    setResultados([]);
    setBusqueda(usuario.nombre);
    setError("");
    setMensaje("");
    setConfirmando(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    // La contraseña y el número de empleado pueden ir vacíos:
    // hay personal de dirección registrado sin número.
    if (
      !form.usuario.trim() ||
      !form.nombre.trim() ||
      !form.puesto.trim() ||
      !form.idDepartamento ||
      !form.tipo
    ) {
      setError(
        "Usuario, nombre, puesto, departamento y tipo son obligatorios."
      );
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/usuarios/${form.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, solicitante: idSolicitante }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo actualizar el usuario.");
        return;
      }

      setMensaje("Usuario actualizado correctamente.");
      setForm((prev) => ({ ...prev, contrasena: "" }));
      setBusqueda(form.nombre);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = () => {
    setError("");
    setMensaje("");
    setConfirmando(true);
  };

  const handleConfirmarEliminar = async () => {
    setGuardando(true);

    try {
      // El DELETE no lleva cuerpo, así que el solicitante
      // viaja como parámetro en la URL.
      const respuesta = await fetch(
        `${API_URL}/usuarios/${form.id}?solicitante=${idSolicitante}`,
        { method: "DELETE" }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo eliminar el usuario.");
        return;
      }

      setConfirmando(false);
      setForm(null);
      setBusqueda("");
      setResultados([]);
      setMensaje("Usuario eliminado correctamente.");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="editar-page">
      <Header />

      <main className="editar-main">
        <Migas
                  ruta={[
                    { label: "Menú", a: "/menu" },
                    { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
                    { label: "Editar usuarios" },
                  ]}
                />
        <h2 className="editar-subtitulo">Editar usuario</h2>

        <div className="editar-buscador-wrap">
          <div className="editar-buscador">
            <input
              type="text"
              placeholder="Buscar por nombre, usuario o no. empleado"
              value={busqueda}
              onChange={handleBuscar}
              autoComplete="off"
            />
            <span className="editar-lupa">⌕</span>
          </div>

          {resultados.length > 0 && (
            <ul className="editar-sugerencias">
              {resultados.map((u) => (
                <li key={u.id} onClick={() => handleSeleccionar(u)}>
                  {u.nombre}
                  <span className="editar-sugerencia-dato">
                    {u.usuario}
                    {u.numeroEmpleado ? ` · ${u.numeroEmpleado}` : ""}
                    {u.departamento ? ` · ${u.departamento}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {mensaje && <p className="editar-exito">{mensaje}</p>}

        {form && (
          <>
            <div className="editar-card">
              <form onSubmit={handleSubmit}>
                <div className="editar-campo">
                  <label htmlFor="usuario">Usuario</label>
                  <input
                    id="usuario"
                    name="usuario"
                    type="text"
                    value={form.usuario}
                    onChange={handleChange}
                    autoComplete="off"
                  />
                </div>

                <div className="editar-campo">
                  <label htmlFor="contrasena">Contraseña</label>
                  <input
                    id="contrasena"
                    name="contrasena"
                    type="password"
                    placeholder="Dejar vacío para no cambiarla"
                    value={form.contrasena}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                </div>

                <div className="editar-campo">
                  <label htmlFor="nombre">Nombre</label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    value={form.nombre}
                    onChange={handleChange}
                  />
                </div>

                <div className="editar-campo">
                  <label htmlFor="numeroEmpleado">
                    No. Empleado <span className="editar-opcional">opcional</span>
                  </label>
                  <input
                    id="numeroEmpleado"
                    name="numeroEmpleado"
                    type="text"
                    value={form.numeroEmpleado}
                    onChange={handleChange}
                  />
                </div>

                <div className="editar-campo">
                  <label htmlFor="puesto">Puesto</label>
                  <input
                    id="puesto"
                    name="puesto"
                    type="text"
                    value={form.puesto}
                    onChange={handleChange}
                  />
                </div>

                <div className="editar-campo">
                  <label htmlFor="idDepartamento">Departamento</label>
                  <select
                    id="idDepartamento"
                    name="idDepartamento"
                    value={form.idDepartamento}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar</option>
                    {departamentos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="editar-campo">
                  <label htmlFor="tipo">Tipo</label>
                  <select
                    id="tipo"
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                  >
                    {TIPOS_USUARIO.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {error && <p className="editar-error">{error}</p>}
              </form>
            </div>

            <div className="editar-acciones">
              <button
                className="editar-boton"
                disabled={guardando}
                onClick={handleSubmit}
              >
                {guardando ? "Guardando..." : "Editar"}
              </button>
              <button
                className="editar-boton-eliminar"
                disabled={guardando}
                onClick={handleEliminar}
              >
                Eliminar
              </button>
            </div>
          </>
        )}

        {confirmando && (
          <div className="modal-overlay" onClick={() => setConfirmando(false)}>
            <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
              <p className="modal-texto">
                ¿Desea eliminar a <strong>{form.nombre}</strong>?
              </p>
              <p className="modal-aviso">
                El usuario quedará inactivo y no podrá iniciar sesión.
              </p>

              <div className="modal-botones">
                <button
                  className="modal-btn-si"
                  disabled={guardando}
                  onClick={handleConfirmarEliminar}
                >
                  {guardando ? "Eliminando..." : "Sí"}
                </button>
                <button
                  className="modal-btn-no"
                  onClick={() => setConfirmando(false)}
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
