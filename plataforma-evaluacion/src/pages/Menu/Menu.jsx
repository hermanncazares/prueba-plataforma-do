import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { OPCIONES_POR_ROL } from "../../config/menuOptions";
import "./Menu.css";
import Footer from "../../components/Footer";
import { useState } from "react";
import { FRASES_DESEMPENIO } from "../../config/frases";

export default function Menu() {
  const navigate = useNavigate();
  const rol = localStorage.getItem("rol") || "colaborador";
  const usuario = localStorage.getItem("nombre") || "nombre";
  const opciones = OPCIONES_POR_ROL[rol] || [];
  const columnas = opciones.length > 3 ? 2 : 1;
  const [frase] = useState(
    () => FRASES_DESEMPENIO[Math.floor(Math.random() * FRASES_DESEMPENIO.length)]
  );
  return (
    <div className="menu-page">
      <Header />
      <main className="menu-main">
        <p className="menu-frase">{frase}</p>
        <p className="menu-bienvenida">Bienvenido {usuario}</p>
        <br></br><br></br>
        <h2 className="menu-subtitulo">Menú de opciones</h2>
        <div
          className="menu-grid"
          style={{ gridTemplateColumns: `repeat(${columnas}, 160px)` }}
        >
          {opciones.map((opcion) => (
            <button
              key={opcion.ruta}
              className="menu-boton"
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