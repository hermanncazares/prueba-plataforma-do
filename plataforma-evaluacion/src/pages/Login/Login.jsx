import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import "./Login.css";
import Footer from "../../components/Footer";
import { API_URL } from "../../config/api";

export default function Login() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!usuario.trim() || !password.trim()) {
      setError("Usuario y contraseña son obligatorios.");
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudo iniciar sesión.");
        return;
      }

      // Se limpia cualquier sesión anterior para que no queden
      // datos mezclados de dos usuarios distintos.
      localStorage.clear();

      localStorage.setItem("usuario", datos.usuario);
      localStorage.setItem("nombre", datos.nombre);
      localStorage.setItem("rol", datos.rol);
      localStorage.setItem("idPerson", datos.idPerson);
      localStorage.setItem("idUser", datos.idUser);

      navigate("/menu");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <Header />

      <main className="login-main">
        <div className="login-card">
          <h2 className="login-titulo">Iniciar sesión</h2>
          <p className="login-intro">
            Ingrese sus credenciales para continuar
          </p>

          <form onSubmit={handleSubmit}>
            <div className="campo">
              <label htmlFor="usuario">Usuario</label>
              <input
                id="usuario"
                type="text"
                placeholder="Usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="campo">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error && <p className="login-error">{error}</p>}

            <button type="submit" className="login-boton" disabled={cargando}>
              {cargando ? "Validando..." : "Iniciar Sesión"}
            </button>
          </form>

          <p className="login-pie">Alimentos Grole · Recursos Humanos</p>
        </div>
      </main>
     <Footer />
    </div>
  );
}