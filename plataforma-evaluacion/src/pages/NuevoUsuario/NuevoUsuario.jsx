import { useState, useEffect } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./NuevoUsuario.css";
import Migas from "../../components/Migas";

const TIPOS_USUARIO = ["Colaborador", "Evaluador", "Administrador"];
import { API_URL } from "../../config/api";

const formVacio = {
  usuario: "",
  contrasena: "",
  nombre: "",
  numeroEmpleado: "",
  puesto: "",
  idDepartamento: "",
  tipo: "",
};

export default function NuevoUsuario() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [form, setForm] = useState(formVacio);
  const [departamentos, setDepartamentos] = useState([]);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    // El número de empleado es el único campo opcional: hay
    // personal de dirección registrado sin él.
    if (
      !form.usuario.trim() ||
      !form.contrasena.trim() ||
      !form.nombre.trim() ||
      !form.puesto.trim() ||
      !form.idDepartamento ||
      !form.tipo
    ) {
      setError(
        "Usuario, contraseña, nombre, puesto, departamento y tipo son obligatorios."
      );
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, solicitante: idSolicitante }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo crear el usuario.");
        return;
      }

      setMensaje("Usuario creado correctamente.");
      setForm(formVacio);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="nuevo-page">
      <Header />

      <main className="nuevo-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
            { label: "Nuevo usuario" },
          ]}
        />
        <h2 className="nuevo-subtitulo">Nuevo usuario</h2>

        <div className="nuevo-card">
          <form onSubmit={handleSubmit}>
            <div className="nuevo-campo">
              <label htmlFor="usuario">Usuario</label>
              <input
                id="usuario"
                name="usuario"
                type="text"
                placeholder="usuarioEjemplo"
                value={form.usuario}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className="nuevo-campo">
              <label htmlFor="contrasena">Contraseña</label>
              <input
                id="contrasena"
                name="contrasena"
                type="password"
                placeholder="contraseña"
                value={form.contrasena}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>

            <div className="nuevo-campo">
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                placeholder="Nombre y apellidos"
                value={form.nombre}
                onChange={handleChange}
              />
            </div>

            <div className="nuevo-campo">
              <label htmlFor="numeroEmpleado">
                No. Empleado <span className="nuevo-opcional">opcional</span>
              </label>
              <input
                id="numeroEmpleado"
                name="numeroEmpleado"
                type="text"
                placeholder="1111"
                value={form.numeroEmpleado}
                onChange={handleChange}
              />
            </div>

            <div className="nuevo-campo">
              <label htmlFor="puesto">Puesto</label>
              <input
                id="puesto"
                name="puesto"
                type="text"
                placeholder="Supervisor de Corte"
                value={form.puesto}
                onChange={handleChange}
              />
            </div>

            <div className="nuevo-campo">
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

            <div className="nuevo-campo">
              <label htmlFor="tipo">Tipo</label>
              <select
                id="tipo"
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
              >
                <option value="">Seleccionar</option>
                {TIPOS_USUARIO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="nuevo-error">{error}</p>}
            {mensaje && <p className="nuevo-exito">{mensaje}</p>}
          </form>
        </div>

        <button
          type="submit"
          className="nuevo-boton"
          disabled={guardando}
          onClick={handleSubmit}
        >
          {guardando ? "Creando..." : "Crear"}
        </button>
      </main>

      <Footer />
    </div>
  );
}
