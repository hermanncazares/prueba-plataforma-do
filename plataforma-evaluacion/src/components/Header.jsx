import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo2.png";
import "./Header.css";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const nombre = localStorage.getItem("nombre");
  const usuario = localStorage.getItem("usuario");

  const enLogin = location.pathname === "/login";
  const haySesion = Boolean(usuario) && !enLogin;

  const handleCerrarSesion = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <div className="app-header-centro">
        <img
          src={logo}
          alt="Grole"
          className={`app-logo ${haySesion ? "app-logo-clickable" : ""}`}
          title={haySesion ? "Ir al menú" : ""}
          onClick={haySesion ? () => navigate("/menu") : undefined}
        />

        <h1 className="app-header-titulo">
          Plataforma Evaluación de Desempeño V1.0
        </h1>
      </div>

      {haySesion && (
        <div className="app-header-sesion">
          <span className="app-header-nombre">{nombre}</span>
          <span className="app-header-usuario">{usuario}</span>
          <button className="app-header-salir" onClick={handleCerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      )}
    </header>
  );
}