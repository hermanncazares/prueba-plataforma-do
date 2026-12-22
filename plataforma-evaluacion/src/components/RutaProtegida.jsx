import { Navigate } from "react-router-dom";

export default function RutaProtegida({ roles, children }) {
  const rol = localStorage.getItem("rol");
  const usuario = localStorage.getItem("usuario");

  if (!usuario || !rol) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(rol)) {
    return <Navigate to="/menu" replace />;
  }

  return children;
}

// Para el login: si ya hay sesión, no tiene sentido mostrarlo.
export function RutaPublica({ children }) {
  const usuario = localStorage.getItem("usuario");
  const rol = localStorage.getItem("rol");

  if (usuario && rol) {
    return <Navigate to="/menu" replace />;
  }

  return children;
}