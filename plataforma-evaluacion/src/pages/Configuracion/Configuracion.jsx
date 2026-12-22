import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./Configuracion.css";
import Migas from "../../components/Migas"

const OPCIONES = [
  {
    label: "Periodos",
    descripcion:
      "Consultar los ciclos de evaluación y definir cuál es el vigente.",
    ruta: "/configuracion/periodos",
    tono: "normal",
  },
  {
    label: "Departamentos",
    descripcion:
      "Catálogo único de áreas. Crear, renombrar, desactivar o eliminar.",
    ruta: "/configuracion/departamentos",
    tono: "normal",
  },
  {
    label: "Eliminar reportes",
    descripcion:
      "Buscar y eliminar evaluaciones de forma permanente de la base de datos.",
    ruta: "/configuracion/eliminar-reportes",
    tono: "peligro",
  },
];

export default function Configuracion() {
  const navigate = useNavigate();

  return (
    <div className="conf-page">
      <Header />

      <main className="conf-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Configuración"},
          ]}
        />
        <h2 className="conf-subtitulo">Configuración</h2>

        <div className="conf-grid">
          {OPCIONES.map((opcion) => (
            <button
              key={opcion.ruta}
              className={`conf-tarjeta ${opcion.tono === "peligro" ? "conf-tarjeta-peligro" : ""
                }`}
              onClick={() => navigate(opcion.ruta)}
            >
              <span className="conf-tarjeta-titulo">{opcion.label}</span>
              <span className="conf-tarjeta-desc">{opcion.descripcion}</span>
            </button>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}