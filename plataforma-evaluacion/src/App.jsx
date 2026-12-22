import { Routes, Route, Navigate } from "react-router-dom";
import RutaProtegida, { RutaPublica } from "./components/RutaProtegida";
import Login from "./pages/Login/Login";
import Menu from "./pages/Menu/Menu";
import GestionarReportes from "./pages/GestionarReportes/GestionarReportes";
import GestionarUsuarios from "./pages/GestionarUsuarios/GestionarUsuarios";
import EditarUsuario from "./pages/EditarUsuario/EditarUsuario";
import NuevoUsuario from "./pages/NuevoUsuario/NuevoUsuario";
import GestionSupervision from "./pages/GestionSupervision/GestionSupervision";
import Evaluacion from "./pages/Evaluacion/Evaluacion";
import EvaluarColaboradores from "./pages/EvaluarColaboradores/EvaluarColaboradores";
import MiReporte from "./pages/MiReporte/MiReporte";
import Configuracion from "./pages/Configuracion/Configuracion";
import GestionarPeriodos from "./pages/GestionarPeriodos/GestionarPeriodos";
import Exportar from "./pages/Exportar/Exportar";
import EliminarReportes from "./pages/EliminarReportes/EliminarReportes";
import Organigrama from "./pages/Organigrama/Organigrama";
import GestionarDepartamentos from "./pages/GestionarDepartamentos/GestionarDepartamentos";


export default function App() {
  return (
    <Routes>
      {/* ---------- Pública: solo sin sesión ---------- */}
      <Route
        path="/login"
        element={
          <RutaPublica>
            <Login />
          </RutaPublica>
        }
      />

      {/* ---------- Cualquier usuario con sesión ---------- */}
      <Route
        path="/menu"
        element={
          <RutaProtegida>
            <Menu />
          </RutaProtegida>
        }
      />
      <Route
        path="/mi-reporte"
        element={
          <RutaProtegida>
            <MiReporte />
          </RutaProtegida>
        }
      />
      <Route
        path="/evaluacion/:id"
        element={
          <RutaProtegida>
            <Evaluacion />
          </RutaProtegida>
        }
      />

      {/* ---------- Solo evaluadores ---------- */}
      <Route
        path="/evaluar"
        element={
          <RutaProtegida roles={["evaluador"]}>
            <EvaluarColaboradores />
          </RutaProtegida>
        }
      />

      {/* ---------- Solo administradores ---------- */}
      <Route
        path="/gestionar-usuarios"
        element={
          <RutaProtegida roles={["administrador"]}>
            <GestionarUsuarios />
          </RutaProtegida>
        }
      />
      <Route
        path="/usuario/nuevo"
        element={
          <RutaProtegida roles={["administrador"]}>
            <NuevoUsuario />
          </RutaProtegida>
        }
      />
      <Route
        path="/usuario/editar"
        element={
          <RutaProtegida roles={["administrador"]}>
            <EditarUsuario />
          </RutaProtegida>
        }
      />
      <Route
        path="/usuario/supervision"
        element={
          <RutaProtegida roles={["administrador"]}>
            <GestionSupervision />
          </RutaProtegida>
        }
      />

      {/* ---------- Evaluadores y administradores ---------- */}
      <Route
        path="/gestionar-reportes"
        element={
          <RutaProtegida roles={["evaluador", "administrador"]}>
            <GestionarReportes />
          </RutaProtegida>
        }
      />

      <Route
        path="/configuracion"
        element={
          <RutaProtegida roles={["administrador"]}>
            <Configuracion />
          </RutaProtegida>
        }
      />
      <Route
        path="/configuracion/periodos"
        element={
          <RutaProtegida roles={["administrador"]}>
            <GestionarPeriodos />
          </RutaProtegida>
        }
      />
      <Route
        path="/exportar"
        element={
          <RutaProtegida roles={["administrador"]}>
            <Exportar />
          </RutaProtegida>
        }
      />
      <Route
        path="/configuracion/eliminar-reportes"
        element={
          <RutaProtegida roles={["administrador"]}>
            <EliminarReportes />
          </RutaProtegida>
        }
      />

      <Route
        path="/usuario/organigrama"
        element={
          <RutaProtegida roles={["administrador"]}>
            <Organigrama />
          </RutaProtegida>
        }
      />

      <Route
        path="/configuracion/departamentos"
        element={
          <RutaProtegida roles={["administrador"]}>
            <GestionarDepartamentos />
          </RutaProtegida>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}