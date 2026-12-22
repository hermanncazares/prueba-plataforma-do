import { useNavigate } from "react-router-dom";
import "./Migas.css";

// Recibe los niveles que llevan hasta la pantalla actual.
// El último es el actual y no se puede pulsar.
//
//   <Migas ruta={[
//     { label: "Menú", a: "/menu" },
//     { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
//     { label: "Nuevo usuario" },
//   ]} />
export default function Migas({ ruta = [] }) {
  const navigate = useNavigate();

  if (ruta.length === 0) return null;

  // El nivel anterior al actual: a donde lleva el botón Volver.
  const anterior = ruta[ruta.length - 2];

  return (
    <nav className="migas" aria-label="Ruta de navegación">
      {anterior && (
        <button
          className="migas-volver"
          title={`Volver a ${anterior.label}`}
          onClick={() => navigate(anterior.a)}
        >
          ← Volver
        </button>
      )}

      <ol className="migas-lista">
        {ruta.map((nivel, i) => {
          const esActual = i === ruta.length - 1;

          return (
            <li key={nivel.label} className="migas-item">
              {esActual ? (
                <span className="migas-actual">{nivel.label}</span>
              ) : (
                <button
                  className="migas-enlace"
                  onClick={() => navigate(nivel.a)}
                >
                  {nivel.label}
                </button>
              )}

              {!esActual && <span className="migas-separador">›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}