import "./Footer.css";

export default function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer-contenido">
        <div className="app-footer-bloque">
          <span className="app-footer-titulo">
            Alimentos Grole S.A. de C.V.
          </span>
          <span className="app-footer-dato">
            Plataforma de Evaluación de Desempeño
          </span>
        </div>

        <div className="app-footer-bloque app-footer-bloque-der">
          <span className="app-footer-dato">
            Administrado por Sistemas
          </span>
          <span className="app-footer-dato">
            Soporte: auxsistemas@grole.com.mx
          </span>
        </div>
      </div>

      <div className="app-footer-legal">
        <span>
          © {anio} Alimentos Grole S.A. de C.V. Todos los derechos reservados.
        </span>
        <span className="app-footer-aviso">
          Sistema de uso interno. La información aquí contenida es confidencial
          y de uso exclusivo del personal autorizado.
        </span>
      </div>
    </footer>
  );
}