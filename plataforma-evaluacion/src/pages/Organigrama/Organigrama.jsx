import { useState, useEffect, useMemo, useRef } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Migas from "../../components/Migas";
import "./Organigrama.css";

import { API_URL } from "../../config/api";

const ETIQUETAS_ROL = {
  administrador: "Administrador",
  evaluador: "Evaluador",
  colaborador: "Colaborador",
};

// Quita acentos para que la búsqueda no dependa de ellos.
const normalizar = (texto) =>
  (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function Organigrama() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [zoom, setZoom] = useState(100);

  // Barra de desplazamiento superior: un contenedor vacío del
  // mismo ancho que el diagrama, sincronizado con el lienzo.
  const barraRef = useRef(null);
  const lienzoRef = useRef(null);
  const sincronizando = useRef(false);
  const [anchoDiagrama, setAnchoDiagrama] = useState(0);

  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/organigrama?solicitante=${idSolicitante}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setError(datos.error || "No se pudo cargar el organigrama.");
          return;
        }

        setPersonas(datos);
      } catch {
        setError("No se pudo conectar con el servidor.");
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, [idSolicitante]);

  // Se mide el contenido para darle ese ancho a la barra falsa.
  // Depende del zoom porque al acercar el diagrama se ensancha.
  useEffect(() => {
    const medir = () => {
      if (lienzoRef.current) {
        setAnchoDiagrama(lienzoRef.current.scrollWidth);
      }
    };

    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [personas, zoom, cargando]);

  // Cada barra mueve a la otra. La bandera evita que se
  // respondan entre sí en bucle.
  const alDesplazarBarra = () => {
    if (sincronizando.current) return;
    sincronizando.current = true;
    if (lienzoRef.current && barraRef.current) {
      lienzoRef.current.scrollLeft = barraRef.current.scrollLeft;
    }
    sincronizando.current = false;
  };

  const alDesplazarLienzo = () => {
    if (sincronizando.current) return;
    sincronizando.current = true;
    if (lienzoRef.current && barraRef.current) {
      barraRef.current.scrollLeft = lienzoRef.current.scrollLeft;
    }
    sincronizando.current = false;
  };

  const { raiz, porJefe, huerfanos, sinJefe } = useMemo(() => {
    const porJefe = {};
    const ids = new Set(personas.map((p) => p.id));

    personas.forEach((p) => {
      const clave = p.idJefe ?? "raiz";
      (porJefe[clave] = porJefe[clave] || []).push(p);
    });

    const sinJefe = porJefe.raiz || [];

    // Apuntan a un jefe que ya no existe: quedarían invisibles.
    const huerfanos = personas.filter((p) => p.idJefe && !ids.has(p.idJefe));

    return { raiz: sinJefe[0] || null, porJefe, huerfanos, sinJefe };
  }, [personas]);

  const coincide = (persona) => {
    if (!busqueda.trim()) return false;
    const texto = normalizar(busqueda);
    return (
      normalizar(persona.nombre).includes(texto) ||
      normalizar(persona.puesto).includes(texto) ||
      normalizar(persona.departamento).includes(texto) ||
      (persona.numeroEmpleado || "").includes(texto)
    );
  };

  // ---------- Tarjeta ----------
  const Caja = ({ persona, tipo }) => (
    <div
      className={`org-caja org-caja-${tipo} ${
        coincide(persona) ? "org-resaltada" : ""
      }`}
      title={`${persona.puesto}${
        persona.departamento ? ` · ${persona.departamento}` : ""
      }`}
    >
      <p className="org-nombre">{persona.nombre}</p>
      <p className="org-puesto">{persona.puesto}</p>
      {persona.rol && tipo !== "apilada" && (
        <span className={`org-rol rol-${persona.rol}`}>
          {ETIQUETAS_ROL[persona.rol]}
        </span>
      )}
    </div>
  );

  // ---------- Rama apilada ----------
  // Dentro de una columna, cada persona va en su propia línea
  // y su gente queda indentada debajo. Así se ve quién depende
  // de quién sin ensanchar el diagrama. Es recursivo: funciona
  // a cualquier profundidad.
  const Apilado = ({ persona, profundidad }) => {
    const hijos = porJefe[persona.id] || [];

    return (
      <div className="org-apilado">
        <div
          className={`org-apilado-caja ${
            profundidad > 0 ? "org-apilado-hijo" : ""
          }`}
        >
          <Caja persona={persona} tipo="apilada" />
        </div>

        {hijos.length > 0 && (
          <div className="org-sub-pila">
            {hijos.map((h) => (
              <Apilado key={h.id} persona={h} profundidad={profundidad + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // ---------- Columna de un responsable ----------
  const Columna = ({ persona }) => {
    const hijos = porJefe[persona.id] || [];

    return (
      <div className="org-columna">
        <div className="org-columna-cabeza">
          <Caja persona={persona} tipo="responsable" />
        </div>

        {hijos.length > 0 && (
          <div className="org-pila">
            {hijos.map((h) => (
              <Apilado key={h.id} persona={h} profundidad={0} />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (cargando) {
    return (
      <div className="org-page">
        <Header />
        <p className="org-estado">Cargando organigrama...</p>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="org-page">
        <Header />
        <main className="org-main">
          <Migas
            ruta={[
              { label: "Menú", a: "/menu" },
              { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
              { label: "Organigrama" },
            ]}
          />
          <h2 className="org-subtitulo">Organigrama</h2>
          <p className="org-error">{error}</p>
        </main>
        <Footer />
      </div>
    );
  }

  // Nivel 2: quienes reportan a la dirección.
  const segundoNivel = raiz ? porJefe[raiz.id] || [] : [];

  return (
    <div className="org-page">
      <Header />

      <main className="org-main">
        <Migas
          ruta={[
            { label: "Menú", a: "/menu" },
            { label: "Gestionar usuarios", a: "/gestionar-usuarios" },
            { label: "Organigrama" },
          ]}
        />

        <h2 className="org-subtitulo">Organigrama</h2>

        <p className="org-intro">
          Estructura construida a partir de las relaciones de supervisión
          registradas. Para modificarla, use Gestionar supervisión.
        </p>

        {/* ---------- Barra de herramientas ---------- */}
        <div className="org-barra">
          <div className="org-buscador">
            <span className="org-lupa">⌕</span>
            <input
              type="text"
              placeholder="Buscar por nombre, puesto o departamento"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button className="org-limpiar" onClick={() => setBusqueda("")}>
                ×
              </button>
            )}
          </div>

          <div className="org-zoom">
            <button
              className="org-btn-accion"
              title="Alejar"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
            >
              −
            </button>
            <span className="org-zoom-valor">{zoom}%</span>
            <button
              className="org-btn-accion"
              title="Acercar"
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
            >
              +
            </button>
            <button className="org-btn-accion" onClick={() => setZoom(100)}>
              Ajustar
            </button>
          </div>

          <button className="org-btn-imprimir" onClick={() => window.print()}>
            Imprimir
          </button>

          <span className="org-total">{personas.length} personas</span>
        </div>

        {/* ---------- Avisos ---------- */}
        {huerfanos.length > 0 && (
          <p className="org-aviso">
            {huerfanos.length}{" "}
            {huerfanos.length === 1 ? "persona apunta" : "personas apuntan"} a
            un jefe que ya no existe y no aparecen en el diagrama. Revise su
            supervisión.
          </p>
        )}

        {sinJefe.length > 1 && (
          <p className="org-aviso">
            Hay {sinJefe.length} personas sin jefe directo:{" "}
            {sinJefe.map((p) => p.nombre).join(", ")}. Solo se dibuja la rama de{" "}
            {raiz?.nombre}.
          </p>
        )}

        {/* ---------- Diagrama ---------- */}
        {raiz && (
          <>
            {/* Barra de desplazamiento superior */}
            <div
              className="org-barra-scroll"
              ref={barraRef}
              onScroll={alDesplazarBarra}
            >
              <div style={{ width: anchoDiagrama, height: 1 }}></div>
            </div>

            <div
              className="org-lienzo"
              ref={lienzoRef}
              onScroll={alDesplazarLienzo}
            >
              <div className="org-diagrama" style={{ zoom: `${zoom}%` }}>
                {/* Nivel 1 */}
                <div className="org-nivel-raiz">
                  <Caja persona={raiz} tipo="direccion" />
                </div>

                <div className="org-conector-baja"></div>

                {/* Nivel 2 en adelante */}
                <div className="org-ramas">
                  {segundoNivel.map((persona) => {
                    const hijos = porJefe[persona.id] || [];

                    // Un gerente: se abre en columnas por cada
                    // coordinador que tiene a su cargo.
                    if (hijos.length > 0) {
                      return (
                        <div key={persona.id} className="org-rama">
                          <div className="org-rama-cabeza">
                            <Caja persona={persona} tipo="gerencia" />
                          </div>

                          <div className="org-conector-baja"></div>

                          <div className="org-columnas">
                            {hijos.map((h) => (
                              <Columna key={h.id} persona={h} />
                            ))}
                          </div>
                        </div>
                      );
                    }

                    // Reporta directo a dirección y no tiene gente.
                    return (
                      <div key={persona.id} className="org-rama">
                        <div className="org-rama-cabeza">
                          <Caja persona={persona} tipo="gerencia" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ---------- Leyenda ---------- */}
        <div className="org-leyenda">
          <span className="org-leyenda-item">
            <span className="org-muestra org-muestra-direccion"></span>
            Dirección
          </span>
          <span className="org-leyenda-item">
            <span className="org-muestra org-muestra-gerencia"></span>
            Gerencias y direcciones de área
          </span>
          <span className="org-leyenda-item">
            <span className="org-muestra org-muestra-responsable"></span>
            Coordinaciones
          </span>
          <span className="org-leyenda-item">
            <span className="org-muestra org-muestra-apilada"></span>
            Supervisores y auxiliares
          </span>
        </div>
      </main>

      <Footer />
    </div>
  );
}