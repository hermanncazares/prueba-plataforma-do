import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./Exportar.css";
import Migas from "../../components/Migas"
import { API_URL } from "../../config/api";

const ESTADOS = ["Todos", "Abierto", "Cerrado"];

const NIVELES = [
  { valor: "Todos", label: "Todos" },
  { valor: "bajo", label: "Bajo desempeño" },
  { valor: "esperado", label: "Desempeño esperado" },
  { valor: "alto", label: "Alto desempeño" },
];

const ETIQUETAS_NIVEL = {
  bajo: "Bajo desempeño",
  esperado: "Desempeño esperado",
  alto: "Alto desempeño",
};

const filtrosVacios = {
  periodo: "Todos",
  colaborador: "Todos",
  evaluador: "Todos",
  departamento: "Todos",
  estado: "Todos",
  nivel: "Todos",
};

// Devuelve el número con dos decimales, o un guion si no hay dato.
const num = (valor) =>
  valor === null || valor === undefined ? "—" : Number(valor).toFixed(2);

// Para el Excel: número de verdad, o celda vacía.
const numExcel = (valor) =>
  valor === null || valor === undefined ? "" : Number(valor);

const formatearFecha = (iso) => {
  if (!iso) return "";
  const fecha = new Date(iso);
  return fecha.toLocaleDateString("es-MX");
};

export default function Exportar() {
  const idSolicitante = localStorage.getItem("idPerson");

  const [catalogos, setCatalogos] = useState(null);
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [reportes, setReportes] = useState([]);

  const [yaConsulto, setYaConsulto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/exportar/catalogos?solicitante=${idSolicitante}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setError(datos.error || "No se pudieron cargar los filtros.");
          return;
        }

        setCatalogos(datos);
      } catch {
        setError("No se pudo conectar con el servidor.");
      }
    }
    cargar();
  }, [idSolicitante]);

  const handleCambio = (campo, valor) => {
    setFiltros((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleConsultar = async () => {
    setCargando(true);
    setError("");
    setYaConsulto(true);

    const params = new URLSearchParams({
      solicitante: idSolicitante,
      ...filtros,
    });

    try {
      const respuesta = await fetch(`${API_URL}/exportar?${params}`);
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "No se pudieron cargar los reportes.");
        setReportes([]);
        return;
      }

      setReportes(datos);
    } catch {
      setError("No se pudo conectar con el servidor.");
      setReportes([]);
    } finally {
      setCargando(false);
    }
  };

  const handleLimpiar = () => {
    setFiltros(filtrosVacios);
  };

  const handleExportar = () => {
    // Los datos se convierten a objetos planos: cada clave
    // se vuelve el encabezado de una columna en Excel.
    const datos = reportes.map((r) => ({
      Periodo: r.periodo,
      "No. Empleado": r.numeroEmpleado || "",
      Colaborador: r.colaborador,
      Puesto: r.puesto,
      Departamento: r.departamento || "",
      Evaluador: r.evaluador,
      Estado: r.abierto ? "Abierto" : "Cerrado",
      KPI: r.nombreKpi || "",
      "Aplica KPI": r.aplicaKpi ? "Sí" : "No",
      "Peso KPI (%)": numExcel(r.pesoKpi),
      "Calif. KPI (%)": numExcel(r.califKpi),
      "Aplica Objetivos": r.aplicaObjetivos ? "Sí" : "No",
      "Calif. Objetivos (%)": numExcel(r.califObjetivos),
      "Ponderado Objetivos (%)": numExcel(r.pondObjetivos),
      "Calif. Competencias (%)": numExcel(r.califCompetencias),
      "Ponderado Competencias (%)": numExcel(r.pondCompetencias),
      "Calificación final (%)": numExcel(r.calificacionFinal),
      Nivel: ETIQUETAS_NIVEL[r.nivel] || "",
      "Última actualización": formatearFecha(r.updatedAt),
      "Fecha de cierre": formatearFecha(r.closedAt),
    }));

    const hoja = XLSX.utils.json_to_sheet(datos);

    // Ancho de cada columna, en caracteres. Debe haber una
    // entrada por cada clave del objeto de arriba.
    hoja["!cols"] = [
      { wch: 22 }, // Periodo
      { wch: 13 }, // No. Empleado
      { wch: 32 }, // Colaborador
      { wch: 28 }, // Puesto
      { wch: 24 }, // Departamento
      { wch: 28 }, // Evaluador
      { wch: 10 }, // Estado
      { wch: 24 }, // KPI
      { wch: 11 }, // Aplica KPI
      { wch: 12 }, // Peso KPI
      { wch: 13 }, // Calif. KPI
      { wch: 16 }, // Aplica Objetivos
      { wch: 18 }, // Calif. Objetivos
      { wch: 20 }, // Ponderado Objetivos
      { wch: 20 }, // Calif. Competencias
      { wch: 22 }, // Ponderado Competencias
      { wch: 19 }, // Calificación final
      { wch: 20 }, // Nivel
      { wch: 18 }, // Última actualización
      { wch: 16 }, // Fecha de cierre
    ];

    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Evaluaciones");

    const fecha = new Date().toISOString().substring(0, 10);
    XLSX.writeFile(libro, `evaluaciones_${fecha}.xlsx`);
  };

  return (
    <div className="exp-page">
      <Header />

      <main className="exp-main">
            <Migas
                  ruta={[
                    { label: "Menú", a: "/menu" },
                    { label: "Exportar", a: "/exportar" },
                  ]}
                />
        <h2 className="exp-subtitulo">Exportar evaluaciones</h2>

        {/* ---------- Filtros ---------- */}
        {catalogos && (
          <div className="exp-filtros">
            <div className="exp-filtros-grid">
              <div className="exp-campo">
                <label htmlFor="f-periodo">Periodo</label>
                <select
                  id="f-periodo"
                  value={filtros.periodo}
                  onChange={(e) => handleCambio("periodo", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.periodos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exp-campo">
                <label htmlFor="f-colaborador">Colaborador</label>
                <select
                  id="f-colaborador"
                  value={filtros.colaborador}
                  onChange={(e) => handleCambio("colaborador", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.colaboradores.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exp-campo">
                <label htmlFor="f-evaluador">Evaluador</label>
                <select
                  id="f-evaluador"
                  value={filtros.evaluador}
                  onChange={(e) => handleCambio("evaluador", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.evaluadores.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exp-campo">
                <label htmlFor="f-departamento">Departamento</label>
                <select
                  id="f-departamento"
                  value={filtros.departamento}
                  onChange={(e) => handleCambio("departamento", e.target.value)}
                >
                  <option value="Todos">Todos</option>
                  {catalogos.departamentos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exp-campo">
                <label htmlFor="f-estado">Estado</label>
                <select
                  id="f-estado"
                  value={filtros.estado}
                  onChange={(e) => handleCambio("estado", e.target.value)}
                >
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exp-campo">
                <label htmlFor="f-nivel">Nivel de desempeño</label>
                <select
                  id="f-nivel"
                  value={filtros.nivel}
                  onChange={(e) => handleCambio("nivel", e.target.value)}
                >
                  {NIVELES.map((n) => (
                    <option key={n.valor} value={n.valor}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="exp-filtros-acciones">
              <button className="exp-btn-limpiar" onClick={handleLimpiar}>
                Limpiar
              </button>
              <button
                className="exp-btn-consultar"
                disabled={cargando}
                onClick={handleConsultar}
              >
                {cargando ? "Consultando..." : "Consultar"}
              </button>
            </div>
          </div>
        )}

        {error && <p className="exp-error">{error}</p>}

        {/* ---------- Barra de resultados ---------- */}
        {yaConsulto && !cargando && reportes.length > 0 && (
          <div className="exp-barra">
            <span className="exp-total">
              {reportes.length}{" "}
              {reportes.length === 1 ? "reporte" : "reportes"} encontrados
            </span>
            <button className="exp-btn-exportar" onClick={handleExportar}>
              Exportar a Excel
            </button>
          </div>
        )}

        {/* ---------- Estados vacíos ---------- */}
        {!yaConsulto && !error && (
          <div className="exp-vacio">
            <p className="exp-vacio-titulo">Configure la consulta</p>
            <p className="exp-vacio-texto">
              Seleccione los filtros y presione Consultar para ver los reportes
              que desea exportar.
            </p>
          </div>
        )}

        {cargando && <p className="exp-estado">Consultando reportes...</p>}

        {yaConsulto && !cargando && reportes.length === 0 && !error && (
          <div className="exp-vacio">
            <p className="exp-vacio-titulo">Sin resultados</p>
            <p className="exp-vacio-texto">
              No se encontraron reportes con los filtros seleccionados.
            </p>
          </div>
        )}

        {/* ---------- Tabla ---------- */}
        {yaConsulto && !cargando && reportes.length > 0 && (
          <div className="exp-tabla-scroll">
            <table className="exp-tabla">
              <thead>
                <tr>
                  <th>Periodo</th>
                  <th>No. Emp.</th>
                  <th>Colaborador</th>
                  <th>Puesto</th>
                  <th>Departamento</th>
                  <th>Evaluador</th>
                  <th>Estado</th>
                  <th>Peso KPI</th>
                  <th>Calif. KPI</th>
                  <th>Calif. Obj.</th>
                  <th>Pond. Obj.</th>
                  <th>Calif. Comp.</th>
                  <th>Pond. Comp.</th>
                  <th>Final</th>
                  <th>Nivel</th>
                </tr>
              </thead>
              <tbody>
                {reportes.map((r) => (
                  <tr key={r.id}>
                    <td>{r.periodo}</td>
                    <td>{r.numeroEmpleado || "—"}</td>
                    <td className="exp-td-nombre">{r.colaborador}</td>
                    <td>{r.puesto}</td>
                    <td>{r.departamento || "—"}</td>
                    <td>{r.evaluador}</td>
                    <td>
                      <span
                        className={`exp-estado-badge ${
                          r.abierto ? "estado-abierto" : "estado-cerrado"
                        }`}
                      >
                        {r.abierto ? "Abierto" : "Cerrado"}
                      </span>
                    </td>
                    <td className="exp-td-num">
                      {r.aplicaKpi ? num(r.pesoKpi) : "N/A"}
                    </td>
                    <td className="exp-td-num">
                      {r.aplicaKpi ? num(r.califKpi) : "N/A"}
                    </td>
                    <td className="exp-td-num">
                      {r.aplicaObjetivos ? num(r.califObjetivos) : "N/A"}
                    </td>
                    <td className="exp-td-num">
                      {r.aplicaObjetivos ? num(r.pondObjetivos) : "N/A"}
                    </td>
                    <td className="exp-td-num">{num(r.califCompetencias)}</td>
                    <td className="exp-td-num">{num(r.pondCompetencias)}</td>
                    <td className="exp-td-final">
                      {num(r.calificacionFinal)}
                    </td>
                    <td>
                      {r.nivel && (
                        <span className={`exp-nivel nivel-${r.nivel}`}>
                          {ETIQUETAS_NIVEL[r.nivel]}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
