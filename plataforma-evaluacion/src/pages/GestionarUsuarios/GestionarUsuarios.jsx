import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./GestionarUsuarios.css";
import Migas from "../../components/Migas";

const OPCIONES = [
  { label: "Nuevo usuario", ruta: "/usuario/nuevo" },
  { label: "Editar usuario", ruta: "/usuario/editar" },
  { label: "Gestionar supervisión", ruta: "/usuario/supervision" },
  { label: "Organigrama", ruta: "/usuario/organigrama" },
];

export default function GestionarUsuarios() {
  const navigate = useNavigate();

  return (
    <div className="usuarios-page">
      <Header />

      <main className="usuarios-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Gestionar usuarios" },
          ]}
        />
        <h2 className="usuarios-subtitulo">Gestionar usuarios</h2>

        <div className="usuarios-grid">
          {OPCIONES.map((opcion) => (
            <button
              key={opcion.ruta}
              className="usuarios-boton"
              onClick={() => navigate(opcion.ruta)}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      </main>


      <Footer />
    </div>
  );
}