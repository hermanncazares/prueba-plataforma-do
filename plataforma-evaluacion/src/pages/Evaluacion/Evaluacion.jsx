import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import Header from "../../components/Header";
import "./Evaluacion.css";

import { API_URL } from "../../config/api";

const MAX_OBJETIVOS = 10;
const PESO_TOTAL_RESULTADOS = 80;
const PESO_COMPETENCIAS = 20;

// El 80% de resultados puede llegar hasta 90%: un 10% extra.
// Ese margen se reparte proporcionalmente, así que cada bloque
// hereda el mismo factor sobre su propio peso (peso × 1.125).
const FACTOR_TECHO = 90 / PESO_TOTAL_RESULTADOS;
const TECHO_COMPETENCIAS = 20;
const TECHO_FINAL = 110;

const UNIDADES = ["%", "piezas", "kg", "ton", "$", "horas", "días", "eventos"];

// Texto fijo informativo: no se edita ni se guarda en la base.
const CRITERIOS_SMART = [
  {
    letra: "S",
    titulo: "Específico",
    desc: "Define con claridad qué se va a lograr, sin ambigüedades.",
  },
  {
    letra: "M",
    titulo: "Medible",
    desc: "Tiene una meta numérica que permite verificar su cumplimiento.",
  },
  {
    letra: "A",
    titulo: "Alcanzable",
    desc: "Es realista con los recursos y el tiempo disponibles.",
  },
  {
    letra: "R",
    titulo: "Relevante",
    desc: "Aporta valor al área y a los objetivos de la empresa.",
  },
  {
    letra: "T",
    titulo: "Temporal",
    desc: "Tiene una fecha compromiso definida para su cumplimiento.",
  },
];

// Escala con la que se califica cada competencia.
const ESCALA = [
  {
    valor: 1,
    titulo: "Insuficiente",
    desc: "No cumple con los requisitos mínimos.",
  },
  {
    valor: 2,
    titulo: "Necesita mejora",
    desc: "Cumple parcialmente, requiere apoyo.",
  },
  {
    valor: 3,
    titulo: "Satisfactorio",
    desc: "Cumple con lo esperado.",
  },
  {
    valor: 4,
    titulo: "Bueno",
    desc: "Supera frecuentemente las expectativas.",
  },
  {
    valor: 5,
    titulo: "Excelente",
    desc: "Supera consistentemente, es referente.",
  },
];

const COMPETENCIAS = [
  { id: "trabajo", criterio: "Trabajo en equipo", desc: "Colabora activamente, apoya a compañeros y contribuye al logro grupal.", opcional: false },
  { id: "problemas", criterio: "Resolución de problemas", desc: "Identifica causas, propone soluciones efectivas y actúa con criterio.", opcional: false },
  { id: "resultados", criterio: "Orientación a resultados", desc: "Se enfoca en alcanzar metas con calidad y dentro de los plazos establecidos.", opcional: false },
  { id: "comunicacion", criterio: "Comunicación", desc: "Expresa ideas con claridad, escucha activamente y se comunica de forma asertiva.", opcional: false },
  { id: "liderazgo", criterio: "Liderazgo", desc: "Guía, motiva e influye positivamente en su entorno para lograr objetivos comunes.", opcional: true },
];

const NIVELES = [
  { id: "bajo", label: "Bajo desempeño", rango: "< 85%", min: 0 },
  { id: "esperado", label: "Desempeño esperado", rango: "85% - 99%", min: 85 },
  { id: "alto", label: "Alto desempeño", rango: ">= 100%", min: 100 },
];

const objetivosIniciales = Array.from({ length: 5 }, (_, i) => ({
  id: i + 1,
  nombre: "",
  meta: "",
  unidad: "%",
  resultado: "",
  fechaCompromiso: "",
  peso: 0,
}));

export default function Evaluacion() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const modoImpresion = searchParams.get("imprimir") === "1";
  const idSolicitante = localStorage.getItem("idPerson");

  const [datosReporte, setDatosReporte] = useState(null);
  const [cargandoReporte, setCargandoReporte] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensajeGuardado, setMensajeGuardado] = useState("");

  // Se enciende con cualquier edición y se apaga al guardar.
  const [hayCambios, setHayCambios] = useState(false);
  const [bloquesTocados, setBloquesTocados] = useState({});

  const [permisos, setPermisos] = useState({
    esEvaluador: false,
    esEvaluado: false,
    esAdmin: false,
  });

  const [bloques, setBloques] = useState({
    b1: true,
    bKpi: true,
    b2: true,
    b3: true,
    b4: true,
    b5: true,
  });

  const [aplica, setAplica] = useState({ kpi: true, objetivos: true });

  const [criteriosActivos, setCriteriosActivos] = useState({ liderazgo: true });
  const [kpi, setKpi] = useState({ nombre: "", resultado: "", peso: 0 });
  const [objetivos, setObjetivos] = useState(objetivosIniciales);
  const [competencias, setCompetencias] = useState({});
  const [objetivoAEliminar, setObjetivoAEliminar] = useState(null);

  // Flujo de cierre: null → "aviso" → "confirmar"
  const [pasoCierre, setPasoCierre] = useState(null);
  const [textoConfirmacion, setTextoConfirmacion] = useState("");
  const [cerrando, setCerrando] = useState(false);
  const [errorCierre, setErrorCierre] = useState("");

  const [comentarios, setComentarios] = useState({
    colaborador: "",
    jefe: "",
    plan: "",
  });

  // Marca un bloque como modificado y activa el aviso global.
  const marcarCambio = (bloque) => {
    setHayCambios(true);
    setMensajeGuardado("");
    if (bloque) {
      setBloquesTocados((prev) => ({ ...prev, [bloque]: true }));
    }
  };

  // ---------- Carga del reporte ----------
  useEffect(() => {
    if (!id) {
      setCargandoReporte(false);
      setErrorCarga("No se indicó qué reporte abrir.");
      return;
    }

    if (!idSolicitante) {
      setCargandoReporte(false);
      setErrorCarga("No se pudo identificar su sesión. Vuelva a iniciar sesión.");
      return;
    }

    async function cargar() {
      try {
        const respuesta = await fetch(
          `${API_URL}/reportes/${id}?solicitante=${idSolicitante}`
        );
        const datos = await respuesta.json();

        if (!respuesta.ok) {
          setErrorCarga(datos.error || "No se pudo cargar el reporte.");
          return;
        }

        setDatosReporte(datos.reporte);

        setPermisos({
          esEvaluador: Boolean(datos.esEvaluador),
          esEvaluado: Boolean(datos.esEvaluado),
          esAdmin: Boolean(datos.esAdmin),
        });

        setBloques({
          b1: Boolean(datos.reporte.openBlockGeneral),
          bKpi: Boolean(datos.reporte.openBlockKpi),
          b2: Boolean(datos.reporte.openBlockObjective),
          b3: Boolean(datos.reporte.openBlockCompetency),
          b4: Boolean(datos.reporte.openBlockSummary),
          b5: Boolean(datos.reporte.openBlockComments),
        });

        setAplica({
          kpi: Boolean(datos.reporte.appliesKpi),
          objetivos: Boolean(datos.reporte.appliesObjectives),
        });

        setKpi({
          nombre: datos.reporte.kpi || "",
          resultado: datos.reporte.kpiResult ?? "",
          peso: Number(datos.reporte.weightKpi) || 0,
        });

        setObjetivos(
          datos.objetivos.map((o) => ({
            id: o.idObjective,
            nombre: o.content || "",
            meta: o.establishedGoal ?? "",
            unidad: o.unit || "%",
            resultado: o.realResult ?? "",
            fechaCompromiso: o.commitmentDate
              ? o.commitmentDate.substring(0, 10)
              : "",
            peso: Number(o.weightObjective) || 0,
          }))
        );

        // Las competencias de la base se empatan con COMPETENCIAS
        // por su número de orden.
        const mapaCalificaciones = {};
        const mapaActivos = {};

        datos.competencias.forEach((c) => {
          const criterio = COMPETENCIAS[c.competencyNumber - 1];
          if (!criterio) return;
          mapaCalificaciones[criterio.id] = c.scoreCompetency ?? null;
          if (criterio.opcional) {
            mapaActivos[criterio.id] = Boolean(c.appliesTo);
          }
        });

        setCompetencias(mapaCalificaciones);
        setCriteriosActivos(mapaActivos);

        const mapaComentarios = { colaborador: "", jefe: "", plan: "" };
        datos.comentarios.forEach((c) => {
          mapaComentarios[c.commentType] = c.content || "";
        });
        setComentarios(mapaComentarios);

        // Los cambios de la carga inicial no cuentan.
        setHayCambios(false);
        setBloquesTocados({});
      } catch {
        setErrorCarga("No se pudo conectar con el servidor.");
      } finally {
        setCargandoReporte(false);
      }
    }

    cargar();
  }, [id, idSolicitante]);

  // Avisa si intentan cerrar la pestaña con cambios pendientes.
  useEffect(() => {
    if (!hayCambios) return;

    const avisar = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);

  }, [hayCambios]);
  // Cuando se abre con ?imprimir=1, lanza el diálogo de impresión
  // en cuanto el reporte terminó de cargar.
  useEffect(() => {
    if (!modoImpresion || cargandoReporte || errorCarga) return;

    // Un respiro para que el navegador pinte todo antes de capturar.
    const temporizador = setTimeout(() => window.print(), 600);
    return () => clearTimeout(temporizador);
  }, [modoImpresion, cargandoReporte, errorCarga]);

  // ---------- Acciones ----------

  const toggleBloque = (clave) => {
    setBloques((prev) => ({ ...prev, [clave]: !prev[clave] }));
    marcarCambio(clave);
  };

  const toggleAplica = (clave) => {
    setAplica((prev) => ({ ...prev, [clave]: !prev[clave] }));
    marcarCambio(clave === "kpi" ? "bKpi" : "b2");
  };

  const toggleCriterio = (idCriterio) => {
    setCriteriosActivos((prev) => ({
      ...prev,
      [idCriterio]: !prev[idCriterio],
    }));
    marcarCambio("b3");
  };

  const handleKpi = (campo, valor) => {
    setKpi((prev) => ({ ...prev, [campo]: valor }));
    marcarCambio("bKpi");
  };

  const handlePesoKpi = (valor) => {
    marcarCambio("bKpi");

    if (valor === "") {
      setKpi((prev) => ({ ...prev, peso: 0 }));
      return;
    }
    let n = parseFloat(valor);
    if (isNaN(n)) return;
    n = Math.max(0, Math.min(n, PESO_TOTAL_RESULTADOS));
    setKpi((prev) => ({ ...prev, peso: n }));
  };

  const handleObjetivo = (idObjetivo, campo, valor) => {
    setObjetivos((prev) =>
      prev.map((o) => (o.id === idObjetivo ? { ...o, [campo]: valor } : o))
    );
    marcarCambio("b2");
  };

  const calcularCumplimiento = (meta, resultado) => {
    const m = parseFloat(meta);
    const r = parseFloat(resultado);
    if (isNaN(m) || isNaN(r) || m === 0) return null;
    return (r / m) * 100;
  };

  const seleccionarCalificacion = (idCompetencia, valor) => {
    setCompetencias((prev) => ({
      ...prev,
      [idCompetencia]: prev[idCompetencia] === valor ? null : valor,
    }));
    marcarCambio("b3");
  };

  const handleComentario = (tipo, valor) => {
    setComentarios((prev) => ({ ...prev, [tipo]: valor }));
    marcarCambio("b5");
  };

  // ---------- Permisos ----------

  // Solo el evaluador y el administrador configuran el reporte y
  // califican las competencias. El colaborador edita el resto de
  // lo que esté activo, y únicamente escribe su propio comentario.
  const puedeConfigurar = permisos.esEvaluador || permisos.esAdmin;

  // El reporte cerrado es de solo consulta.
  const reporteAbierto = Boolean(datosReporte?.open);

  // ---------- Reparto de pesos ----------

  const pesoKpiEfectivo = aplica.kpi
    ? aplica.objetivos
      ? kpi.peso
      : PESO_TOTAL_RESULTADOS
    : 0;

  const bolsaObjetivos = aplica.objetivos
    ? PESO_TOTAL_RESULTADOS - pesoKpiEfectivo
    : 0;

  const pesoAsignado = aplica.objetivos
    ? objetivos.reduce((acc, o) => acc + (o.peso || 0), 0)
    : 0;

  const pesoDisponible = Math.max(0, bolsaObjetivos - pesoAsignado);
  const pesoExcedido = pesoAsignado > bolsaObjetivos;

  const handlePesoObjetivo = (idObjetivo, valor) => {
    marcarCambio("b2");

    if (valor === "") {
      setObjetivos((prev) =>
        prev.map((o) => (o.id === idObjetivo ? { ...o, peso: 0 } : o))
      );
      return;
    }

    let n = parseFloat(valor);
    if (isNaN(n)) return;

    const pesoOtros = objetivos
      .filter((o) => o.id !== idObjetivo)
      .reduce((acc, o) => acc + (o.peso || 0), 0);

    const maximoPermitido = Math.max(0, bolsaObjetivos - pesoOtros);
    n = Math.max(0, Math.min(n, maximoPermitido));

    setObjetivos((prev) =>
      prev.map((o) => (o.id === idObjetivo ? { ...o, peso: n } : o))
    );
  };

  const repartirEquitativo = () => {
    const cantidad = objetivos.length;
    if (cantidad === 0) return;

    const base = Math.floor((bolsaObjetivos / cantidad) * 10) / 10;
    const repartido = base * cantidad;
    const sobrante = Math.round((bolsaObjetivos - repartido) * 10) / 10;

    setObjetivos((prev) =>
      prev.map((o, i) => ({
        ...o,
        peso: i === 0 ? Math.round((base + sobrante) * 10) / 10 : base,
      }))
    );
    marcarCambio("b2");
  };

  const agregarObjetivo = () => {
    if (objetivos.length >= MAX_OBJETIVOS) return;
    setObjetivos((prev) => [
      ...prev,
      {
        id: Date.now(),
        nombre: "",
        meta: "",
        unidad: "%",
        resultado: "",
        fechaCompromiso: "",
        peso: 0,
      },
    ]);
    marcarCambio("b2");
  };

  const confirmarEliminar = (objetivo) => {
    if (objetivos.length <= 1) return;
    setObjetivoAEliminar(objetivo);
  };

  const quitarObjetivo = () => {
    setObjetivos((prev) => prev.filter((o) => o.id !== objetivoAEliminar.id));
    setObjetivoAEliminar(null);
    marcarCambio("b2");
  };

  // ---------- Cálculos automáticos ----------

  const resultadoKpi = parseFloat(kpi.resultado);
  const califKpi = isNaN(resultadoKpi) ? 0 : resultadoKpi;

  const techoKpi = pesoKpiEfectivo * FACTOR_TECHO;
  const pondKpiBruto = aplica.kpi ? (califKpi * pesoKpiEfectivo) / 100 : 0;
  const pondKpi = Math.min(pondKpiBruto, techoKpi);
  const kpiTopado = pondKpiBruto > techoKpi;

  const pondObjetivosBruto = aplica.objetivos
    ? objetivos.reduce((acc, o) => {
      const cumplimiento = calcularCumplimiento(o.meta, o.resultado);
      if (cumplimiento === null || !o.peso) return acc;
      return acc + (cumplimiento * o.peso) / 100;
    }, 0)
    : 0;

  const techoObjetivos = pesoAsignado * FACTOR_TECHO;
  const pondObjetivos = Math.min(pondObjetivosBruto, techoObjetivos);
  const objetivosTopados = pondObjetivosBruto > techoObjetivos;

  const califObjetivos =
    pesoAsignado === 0 ? 0 : (pondObjetivosBruto * 100) / pesoAsignado;

  const pondResultados = pondKpi + pondObjetivos;

  const competenciasVisibles = COMPETENCIAS.filter(
    (c) => !c.opcional || criteriosActivos[c.id]
  );

  // Un criterio aplicable sin calificar cuenta como 0.
  const sumaCompetencias = competenciasVisibles.reduce((acc, c) => {
    const valor = competencias[c.id];
    return acc + (typeof valor === "number" ? valor : 0);
  }, 0);

  const criteriosCalificados = competenciasVisibles.filter(
    (c) => typeof competencias[c.id] === "number"
  ).length;

  const competenciasIncompletas =
    criteriosCalificados < competenciasVisibles.length;

  const promCompetencias =
    competenciasVisibles.length === 0
      ? 0
      : sumaCompetencias / competenciasVisibles.length;

  const califCompetencias = (promCompetencias / 5) * 100;

  const pondCompetencias = Math.min(
    (califCompetencias * PESO_COMPETENCIAS) / 100,
    TECHO_COMPETENCIAS
  );

  const calificacionBruta = pondResultados + pondCompetencias;
  const calificacionFinal = Math.min(calificacionBruta, TECHO_FINAL);
  const finalRecortada = calificacionBruta > TECHO_FINAL;

  const calificacionRedondeada = Math.round(calificacionFinal * 100) / 100;

  const nivelActual =
    calificacionRedondeada > 0
      ? [...NIVELES].reverse().find((n) => calificacionRedondeada >= n.min)
      : null;

  const pesoTotalEvaluacion = pesoKpiEfectivo + pesoAsignado + PESO_COMPETENCIAS;

  // Atajos de edición por bloque.
  const editaKpi = reporteAbierto && bloques.bKpi && aplica.kpi;
  const editaObjetivos = reporteAbierto && bloques.b2 && aplica.objetivos;
  const editaCompetencias = reporteAbierto && puedeConfigurar && bloques.b3;

  const verBloque = (activo) => puedeConfigurar || activo;

  // Clase que marca un bloque con cambios sin guardar.
  const claseBloque = (clave, extra = "") =>
    `ev-bloque ${extra} ${bloquesTocados[clave] ? "ev-bloque-sincambios" : ""}`;

  // ---------- Guardado ----------

  const handleGuardar = async () => {
    setMensajeGuardado("");
    setGuardando(true);

    const cuerpo = {
      solicitante: idSolicitante,
      reporte: {
        kpi: kpi.nombre,
        kpiResult: kpi.resultado === "" ? null : Number(kpi.resultado),
        weightKpi: kpi.peso,
        appliesKpi: aplica.kpi,
        appliesObjectives: aplica.objetivos,
        averageResults: califObjetivos,
        scoreResults: pondObjetivos,
        averageConduct: califCompetencias,
        scoreConduct: pondCompetencias,
        finalScore: calificacionRedondeada,
        finalPerformance: nivelActual?.id || null,
        openBlockGeneral: bloques.b1,
        openBlockKpi: bloques.bKpi,
        openBlockObjective: bloques.b2,
        openBlockCompetency: bloques.b3,
        openBlockSummary: bloques.b4,
        openBlockComments: bloques.b5,
      },
      objetivos: objetivos.map((o) => ({
        content: o.nombre,
        weightObjective: o.peso,
        establishedGoal: o.meta === "" ? null : Number(o.meta),
        unit: o.unidad,
        realResult: o.resultado === "" ? null : Number(o.resultado),
        commitmentDate: o.fechaCompromiso || null,
        accomplishment: calcularCumplimiento(o.meta, o.resultado),
      })),
      competencias: COMPETENCIAS.map((c, i) => ({
        competencyNumber: i + 1,
        scoreCompetency: competencias[c.id] ?? null,
        appliesTo: !c.opcional || criteriosActivos[c.id],
      })),
      comentarios: [
        { commentType: "colaborador", content: comentarios.colaborador },
        { commentType: "jefe", content: comentarios.jefe },
        { commentType: "plan", content: comentarios.plan },
      ],
    };

    try {
      const respuesta = await fetch(`${API_URL}/reportes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setMensajeGuardado(datos.error || "No se pudo guardar.");
        return;
      }

      setMensajeGuardado("Reporte guardado correctamente.");
      setHayCambios(false);
      setBloquesTocados({});
    } catch {
      setMensajeGuardado("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  // ---------- Cierre del reporte ----------

  const handleCerrarReporte = async () => {
    setErrorCierre("");
    setCerrando(true);

    try {
      const respuesta = await fetch(`${API_URL}/reportes/${id}/cerrar`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solicitante: idSolicitante }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setErrorCierre(datos.error || "No se pudo cerrar el reporte.");
        return;
      }

      // Se recarga para que todo quede en solo lectura.
      window.location.reload();
    } catch {
      setErrorCierre("No se pudo conectar con el servidor.");
    } finally {
      setCerrando(false);
    }
  };

  const cancelarCierre = () => {
    setPasoCierre(null);
    setTextoConfirmacion("");
    setErrorCierre("");
  };

  // ---------- Estados de carga ----------

  if (cargandoReporte) {
    return (
      <div className="ev-page">
        <Header />
        <p className="ev-estado-carga">Cargando reporte...</p>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="ev-page">
        <Header />
        <p className="ev-estado-error">{errorCarga}</p>
      </div>
    );
  }

  return (
    <div className="ev-page">
      <Header />

      {/* Barra fija que avisa de cambios sin guardar */}
      {hayCambios && (
        <div className="ev-aviso-cambios">
          <span className="ev-aviso-punto"></span>
          <span className="ev-aviso-texto">
            Tiene cambios sin guardar. Si sale de la página se perderán.
          </span>
          <button
            className="ev-aviso-boton"
            disabled={guardando}
            onClick={handleGuardar}
          >
            {guardando ? "Guardando..." : "Guardar ahora"}
          </button>
        </div>
      )}

      <div className={`ev-doc ${!reporteAbierto ? "ev-doc-cerrado" : ""}`}>
        <header className="ev-header">
          <div>
            <h1 className="ev-header-titulo">EVALUACIÓN DE DESEMPEÑO</h1>
            <p className="ev-header-sub">
              {datosReporte?.nombreEvaluado} · {datosReporte?.periodo}
            </p>
          </div>

          <div className="ev-header-resultado">
            <span className="ev-header-resultado-label">Calificación final</span>
            <span className="ev-header-resultado-valor">
              {calificacionRedondeada.toFixed(2)}%
            </span>
            {nivelActual && (
              <span className={`ev-header-nivel nivel-${nivelActual.id}`}>
                {nivelActual.label}
              </span>
            )}
          </div>
        </header>
        {/* Visible solo al imprimir: deja constancia del estado. */}
        <p
          className={`ev-estado-impresion ${reporteAbierto
            ? "ev-estado-impresion-abierto"
            : "ev-estado-impresion-cerrado"
            }`}
        >
          {reporteAbierto
            ? "Evaluación en curso — documento preliminar"
            : "Evaluación cerrada — documento definitivo"}
        </p>

        {!reporteAbierto && (
          <p className="ev-cerrado-aviso">
            Esta evaluación está cerrada. Su contenido es de solo consulta y no
            puede modificarse.
          </p>
        )}


        {!reporteAbierto && (
          <p className="ev-cerrado-aviso">
            Esta evaluación está cerrada. Su contenido es de solo consulta y no
            puede modificarse.
          </p>
        )}

        {/* ================= BLOQUE 1 ================= */}
        {verBloque(bloques.b1) && (
          <section className="ev-grupo">
            <h2 className="ev-seccion ev-seccion-peso">
              <span>
                DATOS GENERALES
                {bloquesTocados.b1 && (
                  <span className="ev-badge-cambio">sin guardar</span>
                )}
              </span>
              {puedeConfigurar && (
                <label className="ev-toggle">
                  <input
                    type="checkbox"
                    checked={bloques.b1}
                    disabled={!reporteAbierto}
                    onChange={() => toggleBloque("b1")}
                  />
                  Activo
                </label>
              )}
            </h2>

            <div
              className={claseBloque("b1", !bloques.b1 ? "ev-bloque-off" : "")}
            >
              <div className="ev-grid-datos">
                <div className="ev-campo">
                  <label>Nombre del colaborador</label>
                  <input
                    type="text"
                    value={datosReporte?.nombreEvaluado || ""}
                    readOnly
                  />
                </div>
                <div className="ev-campo">
                  <label>Puesto / Cargo</label>
                  <input
                    type="text"
                    value={datosReporte?.puestoEvaluado || ""}
                    readOnly
                  />
                </div>
                <div className="ev-campo">
                  <label>Área / Departamento</label>
                  <input
                    type="text"
                    value={datosReporte?.departamentoEvaluado || ""}
                    readOnly
                  />
                </div>
                <div className="ev-campo">
                  <label>Periodo evaluado</label>
                  <input
                    type="text"
                    value={datosReporte?.periodo || ""}
                    readOnly
                  />
                </div>
                <div className="ev-campo">
                  <label>No. Empleado</label>
                  <input
                    type="text"
                    value={datosReporte?.numeroEvaluado || ""}
                    readOnly
                  />
                </div>
                <div className="ev-campo">
                  <label>Evaluador (jefe directo)</label>
                  <input
                    type="text"
                    value={datosReporte?.nombreEvaluador || ""}
                    readOnly
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ---------- Aviso si no aplica ninguno ---------- */}
        {puedeConfigurar && !aplica.kpi && !aplica.objetivos && (
          <p className="ev-noaplica-total">
            No aplica KPI ni objetivos SMART. La evaluación se calcula
            únicamente con el 20% de comportamientos y competencias.
          </p>
        )}

        {/* ================= BLOQUE KPI ================= */}
        {verBloque(bloques.bKpi) && (puedeConfigurar || aplica.kpi) && (
          <section className={`ev-grupo ${!aplica.kpi ? "ev-grupo-noimprime" : ""}`}>
            <h2 className="ev-seccion ev-seccion-peso">
              <span>
                KPI
                {bloquesTocados.bKpi && (
                  <span className="ev-badge-cambio">sin guardar</span>
                )}
              </span>
              <span className="ev-seccion-der">
                PESO: {pesoKpiEfectivo}%
                {puedeConfigurar && (
                  <>
                    <label className="ev-toggle ev-toggle-aplica">
                      <input
                        type="checkbox"
                        checked={aplica.kpi}
                        disabled={!reporteAbierto}
                        onChange={() => toggleAplica("kpi")}
                      />
                      Aplica
                    </label>
                    <label className="ev-toggle">
                      <input
                        type="checkbox"
                        checked={bloques.bKpi}
                        disabled={!reporteAbierto}
                        onChange={() => toggleBloque("bKpi")}
                      />
                      Activo
                    </label>
                  </>
                )}
              </span>
            </h2>

            <div
              className={claseBloque(
                "bKpi",
                `${!bloques.bKpi ? "ev-bloque-off" : ""} ${!aplica.kpi ? "ev-bloque-noaplica" : ""
                }`
              )}
            >
              {puedeConfigurar && !aplica.kpi && (
                <p className="ev-noaplica-aviso">
                  Este colaborador no se evalúa por KPI. El{" "}
                  {PESO_TOTAL_RESULTADOS}% de resultados se asigna completo a
                  los objetivos SMART.
                </p>
              )}

              <div className="ev-kpi">
                <div className="ev-kpi-nombre">
                  <label>Nombre del KPI</label>
                  <input
                    type="text"
                    value={kpi.nombre}
                    disabled={!editaKpi}
                    onChange={(e) => handleKpi("nombre", e.target.value)}
                  />
                </div>

                <div className="ev-kpi-fila">
                  <div className="ev-kpi-campo">
                    <label>Resultado (%)</label>
                    <input
                      type="number"
                      value={kpi.resultado}
                      disabled={!editaKpi}
                      onChange={(e) => handleKpi("resultado", e.target.value)}
                    />
                  </div>

                  <div className="ev-kpi-campo">
                    <label>Peso (máx. {PESO_TOTAL_RESULTADOS}%)</label>
                    <input
                      type="number"
                      min="0"
                      max={PESO_TOTAL_RESULTADOS}
                      value={pesoKpiEfectivo || ""}
                      disabled={!editaKpi || !aplica.objetivos}
                      onChange={(e) => handlePesoKpi(e.target.value)}
                    />
                  </div>

                  <div className="ev-kpi-campo ev-kpi-campo-ancho">
                    <label>
                      Calificación ponderada (máx. {techoKpi.toFixed(1)}%)
                    </label>
                    <p
                      className={`ev-kpi-calculado ${kpiTopado ? "ev-topado" : ""
                        }`}
                    >
                      {pondKpi.toFixed(2)}%
                    </p>
                  </div>
                </div>

                <p className="ev-kpi-reparto">
                  Reparto del {PESO_TOTAL_RESULTADOS}%: KPI{" "}
                  <strong>{pesoKpiEfectivo}%</strong> · Objetivos{" "}
                  <strong>{bolsaObjetivos}%</strong>
                </p>

                {kpiTopado && (
                  <p className="ev-techo-aviso">
                    El KPI alcanzó su tope de {techoKpi.toFixed(1)}%. El
                    excedente de {(pondKpiBruto - techoKpi).toFixed(2)}% no se
                    contabiliza.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= BLOQUE 2: SMART ================= */}
        {verBloque(bloques.b2) && (puedeConfigurar || aplica.objetivos) && (
          <section
            className={`ev-grupo ${!aplica.objetivos ? "ev-grupo-noimprime" : ""}`}
          >
            <div className="ev-smart-info">
              <p className="ev-smart-titulo">¿Qué son los objetivos SMART?</p>
              <p className="ev-smart-texto">
                Un objetivo SMART cumple cinco características que lo hacen
                claro y verificable. Cada objetivo registrado en el siguiente
                bloque debe cumplirlas.
              </p>

              <div className="ev-smart-grid">
                {CRITERIOS_SMART.map((c) => (
                  <div key={c.letra} className="ev-smart-item">
                    <span className="ev-smart-letra">{c.letra}</span>
                    <div>
                      <strong>{c.titulo}</strong>
                      <em>{c.desc}</em>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h2 className="ev-seccion ev-seccion-peso ev-seccion-interna">
              <span>
                OBJETIVOS SMART
                {bloquesTocados.b2 && (
                  <span className="ev-badge-cambio">sin guardar</span>
                )}
              </span>
              <span className="ev-seccion-der">
                PESO: {bolsaObjetivos}%
                {puedeConfigurar && (
                  <>
                    <label className="ev-toggle ev-toggle-aplica">
                      <input
                        type="checkbox"
                        checked={aplica.objetivos}
                        disabled={!reporteAbierto}
                        onChange={() => toggleAplica("objetivos")}
                      />
                      Aplica
                    </label>
                    <label className="ev-toggle">
                      <input
                        type="checkbox"
                        checked={bloques.b2}
                        disabled={!reporteAbierto}
                        onChange={() => toggleBloque("b2")}
                      />
                      Activo
                    </label>
                  </>
                )}
              </span>
            </h2>

            <div
              className={claseBloque(
                "b2",
                `${!bloques.b2 ? "ev-bloque-off" : ""} ${!aplica.objetivos ? "ev-bloque-noaplica" : ""
                }`
              )}
            >
              {puedeConfigurar && !aplica.objetivos && (
                <p className="ev-noaplica-aviso">
                  Este colaborador no se evalúa por objetivos SMART. El{" "}
                  {PESO_TOTAL_RESULTADOS}% de resultados se asigna completo al
                  KPI.
                </p>
              )}

              <div
                className={`ev-pesos-barra ${pesoExcedido ? "ev-pesos-barra-error" : ""
                  }`}
              >
                <span>
                  Peso asignado: <strong>{pesoAsignado.toFixed(1)}%</strong> de{" "}
                  {bolsaObjetivos}% · Disponible:{" "}
                  <strong>{pesoDisponible.toFixed(1)}%</strong>
                </span>

                <button
                  type="button"
                  className="ev-btn-repartir"
                  disabled={!editaObjetivos}
                  onClick={repartirEquitativo}
                >
                  Repartir equitativo
                </button>
              </div>

              {pesoExcedido && (
                <p className="ev-pesos-aviso">
                  El peso asignado supera lo disponible. Ajuste el peso del KPI
                  o el de los objetivos.
                </p>
              )}

              <div className="ev-tabla-scroll">
                <table className="ev-tabla">
                  <thead>
                    <tr>
                      <th>Objetivos SMART</th>
                      <th className="ev-th-peso">Peso (%)</th>
                      <th className="ev-th-meta">Meta</th>
                      <th className="ev-th-unidad">Unidad</th>
                      <th className="ev-th-meta">Resultado real</th>
                      <th className="ev-th-fecha">Fecha compromiso</th>
                      <th>% Cumplimiento</th>
                      <th className="ev-th-accion"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {objetivos.map((o) => {
                      const cumplimiento = calcularCumplimiento(
                        o.meta,
                        o.resultado
                      );
                      return (
                        <tr key={o.id}>
                          <td>
                            <input
                              type="text"
                              value={o.nombre}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handleObjetivo(o.id, "nombre", e.target.value)
                              }
                            />
                          </td>
                          <td className="ev-td-peso">
                            <input
                              type="number"
                              min="0"
                              max={bolsaObjetivos}
                              value={o.peso || ""}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handlePesoObjetivo(o.id, e.target.value)
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              value={o.meta}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handleObjetivo(o.id, "meta", e.target.value)
                              }
                            />
                          </td>
                          <td className="ev-td-unidad">
                            <select
                              value={o.unidad}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handleObjetivo(o.id, "unidad", e.target.value)
                              }
                            >
                              {UNIDADES.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              value={o.resultado}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handleObjetivo(
                                  o.id,
                                  "resultado",
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td className="ev-td-fecha">
                            <input
                              type="date"
                              value={o.fechaCompromiso}
                              disabled={!editaObjetivos}
                              onChange={(e) =>
                                handleObjetivo(
                                  o.id,
                                  "fechaCompromiso",
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td className="ev-td-calculado">
                            {cumplimiento !== null
                              ? `${cumplimiento.toFixed(1)}%`
                              : ""}
                          </td>
                          <td className="ev-td-accion">
                            <button
                              type="button"
                              className="ev-btn-quitar"
                              title="Quitar objetivo"
                              disabled={
                                !editaObjetivos || objetivos.length <= 1
                              }
                              onClick={() => confirmarEliminar(o)}
                            >
                              −
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="ev-agregar-wrap">
                <button
                  type="button"
                  className="ev-btn-agregar"
                  disabled={
                    !editaObjetivos || objetivos.length >= MAX_OBJETIVOS
                  }
                  onClick={agregarObjetivo}
                >
                  +
                </button>
                <span className="ev-contador">
                  {objetivos.length} / {MAX_OBJETIVOS} Objetivos SMART
                </span>
                <span
                  className={`ev-calif-bloque ${objetivosTopados ? "ev-calif-topada" : ""
                    }`}
                >
                  Calificación ponderada:{" "}
                  <strong>{pondObjetivos.toFixed(2)}%</strong>
                  <span className="ev-techo-nota">
                    {" "}
                    (máx. {techoObjetivos.toFixed(1)}%)
                  </span>
                </span>
              </div>

              {objetivosTopados && (
                <p className="ev-techo-aviso">
                  Los objetivos alcanzaron su tope de{" "}
                  {techoObjetivos.toFixed(1)}%. El excedente de{" "}
                  {(pondObjetivosBruto - techoObjetivos).toFixed(2)}% no se
                  contabiliza.
                </p>
              )}
            </div>
          </section>
        )}

        {/* ================= BLOQUE 3 ================= */}
        {verBloque(bloques.b3) && (
          <section className="ev-grupo ev-grupo-verde">
            <h2 className="ev-seccion ev-seccion-peso ev-seccion-verde">
              <span>
                COMPORTAMIENTOS / COMPETENCIAS
                {bloquesTocados.b3 && (
                  <span className="ev-badge-cambio">sin guardar</span>
                )}
              </span>
              <span className="ev-seccion-der">
                PESO: {PESO_COMPETENCIAS}%
                {puedeConfigurar && (
                  <label className="ev-toggle">
                    <input
                      type="checkbox"
                      checked={bloques.b3}
                      disabled={!reporteAbierto}
                      onChange={() => toggleBloque("b3")}
                    />
                    Activo
                  </label>
                )}
              </span>
            </h2>

            <div
              className={claseBloque("b3", !bloques.b3 ? "ev-bloque-off" : "")}
            >
              {!puedeConfigurar && (
                <p className="ev-solo-lectura">
                  Este bloque lo califica su jefe directo. Solo puede
                  consultarlo.
                </p>
              )}

              {/* ---------- Escala, dentro del bloque verde ---------- */}
              <div className="ev-escala-caja">
                <p className="ev-escala-encabezado">
                  Escala de calificación
                  <span className="ev-escala-nota">
                    Con esta escala se califica cada criterio de la tabla
                  </span>
                </p>

                <div className="ev-escala">
                  {ESCALA.map((e) => (
                    <div
                      key={e.valor}
                      className={`ev-escala-item esc-${e.valor}`}
                    >
                      <span className="ev-escala-numero">{e.valor}</span>
                      <p className="ev-escala-titulo">{e.titulo}</p>
                      <p className="ev-escala-desc">{e.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <table className="ev-tabla ev-tabla-verde">
                <thead>
                  <tr>
                    <th>Criterio</th>
                    <th>Descripción</th>
                    <th>Calificación (1 – 5)</th>
                    {puedeConfigurar && (
                      <th className="ev-th-aplica">Aplica</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {COMPETENCIAS.map((c) => {
                    const activo = !c.opcional || criteriosActivos[c.id];

                    // Al colaborador se le ocultan los criterios
                    // que su evaluador marcó como no aplicables.
                    if (!puedeConfigurar && !activo) return null;

                    const sinCalificar =
                      activo && typeof competencias[c.id] !== "number";

                    return (
                      <tr
                        key={c.id}
                        className={`${!activo ? "ev-fila-inactiva" : ""} ${sinCalificar ? "ev-fila-pendiente" : ""
                          }`}
                      >
                        <td className="ev-td-label">
                          {c.criterio}
                          {sinCalificar && (
                            <span className="ev-badge-pendiente">
                              sin calificar
                            </span>
                          )}
                        </td>
                        <td className="ev-td-desc">{c.desc}</td>
                        <td>
                          <div className="ev-radios">
                            {ESCALA.map((e) => (
                              <label
                                key={e.valor}
                                className={`ev-radio esc-radio-${e.valor} ${competencias[c.id] === e.valor
                                  ? "ev-radio-activo"
                                  : ""
                                  }`}
                                title={`${e.valor} – ${e.titulo}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={competencias[c.id] === e.valor}
                                  disabled={!editaCompetencias || !activo}
                                  onChange={() =>
                                    seleccionarCalificacion(c.id, e.valor)
                                  }
                                />
                                {e.valor}
                              </label>
                            ))}
                          </div>
                        </td>
                        {puedeConfigurar && (
                          <td className="ev-td-aplica">
                            {c.opcional ? (
                              <input
                                type="checkbox"
                                title="Aplicar este criterio"
                                checked={Boolean(criteriosActivos[c.id])}
                                disabled={!reporteAbierto || !bloques.b3}
                                onChange={() => toggleCriterio(c.id)}
                              />
                            ) : (
                              <span className="ev-aplica-fijo">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="ev-agregar-wrap">
                <span className="ev-contador">
                  {criteriosCalificados} / {competenciasVisibles.length}{" "}
                  criterios calificados
                </span>
                <span className="ev-calif-bloque">
                  Calificación ponderada:{" "}
                  <strong>{pondCompetencias.toFixed(2)}%</strong>
                  <span className="ev-techo-nota">
                    {" "}
                    (máx. {TECHO_COMPETENCIAS}%)
                  </span>
                </span>
              </div>

              {puedeConfigurar && competenciasIncompletas && (
                <p className="ev-techo-aviso">
                  Faltan {competenciasVisibles.length - criteriosCalificados} de{" "}
                  {competenciasVisibles.length} criterios por calificar. Los
                  criterios sin calificar cuentan como 0 y reducen la
                  calificación del bloque.
                </p>
              )}
            </div>
          </section>
        )}

        {/* ================= BLOQUE 4 ================= */}
        {verBloque(bloques.b4) && (
          <section className="ev-grupo">
            <h2 className="ev-seccion ev-seccion-peso">
              <span>RESUMEN DE CALIFICACIÓN</span>
              {puedeConfigurar && (
                <label className="ev-toggle">
                  <input
                    type="checkbox"
                    checked={bloques.b4}
                    disabled={!reporteAbierto}
                    onChange={() => toggleBloque("b4")}
                  />
                  Activo
                </label>
              )}
            </h2>

            <div
              className={claseBloque("b4", !bloques.b4 ? "ev-bloque-off" : "")}
            >
              <table className="ev-tabla">
                <thead>
                  <tr>
                    <th>Dimensión</th>
                    <th>Peso</th>
                    <th>Calificación (%)</th>
                    <th>Puntaje ponderado (%)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={!aplica.kpi ? "ev-fila-noaplica" : ""}>
                    <td className="ev-td-label">
                      KPI{" "}
                      {aplica.kpi
                        ? `(tope ${techoKpi.toFixed(1)}%)`
                        : "— no aplica"}
                    </td>
                    <td>{pesoKpiEfectivo}%</td>
                    <td>{aplica.kpi ? `${califKpi.toFixed(1)}%` : "—"}</td>
                    <td>{pondKpi.toFixed(2)}%</td>
                  </tr>
                  <tr className={!aplica.objetivos ? "ev-fila-noaplica" : ""}>
                    <td className="ev-td-label">
                      Objetivos SMART{" "}
                      {aplica.objetivos
                        ? `(tope ${techoObjetivos.toFixed(1)}%)`
                        : "— no aplica"}
                    </td>
                    <td>{pesoAsignado.toFixed(1)}%</td>
                    <td>
                      {aplica.objetivos
                        ? `${califObjetivos.toFixed(1)}%`
                        : "—"}
                    </td>
                    <td>{pondObjetivos.toFixed(2)}%</td>
                  </tr>
                  <tr className="ev-fila-subtotal">
                    <td className="ev-td-label">
                      Subtotal resultados (máx.{" "}
                      {(techoKpi + techoObjetivos).toFixed(1)}%)
                    </td>
                    <td>{(pesoKpiEfectivo + pesoAsignado).toFixed(1)}%</td>
                    <td></td>
                    <td>{pondResultados.toFixed(2)}%</td>
                  </tr>
                  <tr>
                    <td className="ev-td-label">
                      Comportamientos / Competencias (tope{" "}
                      {TECHO_COMPETENCIAS}%)
                    </td>
                    <td>{PESO_COMPETENCIAS}%</td>
                    <td>{califCompetencias.toFixed(1)}%</td>
                    <td>{pondCompetencias.toFixed(2)}%</td>
                  </tr>
                </tbody>
              </table>

              <div className="ev-resultado-final">
                <div className="ev-resultado-principal">
                  <p className="ev-resultado-label">Calificación final</p>
                  <p className="ev-resultado-valor">
                    {calificacionRedondeada.toFixed(2)}
                    <span className="ev-resultado-signo">%</span>
                  </p>
                  <p className="ev-resultado-peso">
                    Peso total evaluado: {pesoTotalEvaluacion.toFixed(1)}% ·
                    Tope {TECHO_FINAL}%
                  </p>
                </div>

                {nivelActual && (
                  <div className={`ev-resultado-nivel nivel-${nivelActual.id}`}>
                    <span className="ev-resultado-nivel-label">
                      {nivelActual.label}
                    </span>
                    <span className="ev-resultado-nivel-rango">
                      {nivelActual.rango}
                    </span>
                  </div>
                )}
              </div>

              {finalRecortada && (
                <p className="ev-techo-aviso ev-techo-aviso-margen">
                  La calificación final alcanzó el tope de {TECHO_FINAL}%. Suma
                  real sin tope: {calificacionBruta.toFixed(2)}%.
                </p>
              )}

              <div className="ev-niveles">
                <p className="ev-niveles-titulo">Nivel de desempeño final</p>
                <div className="ev-niveles-grid">
                  {NIVELES.map((n) => (
                    <label
                      key={n.id}
                      className={`ev-nivel ${nivelActual?.id === n.id
                        ? `ev-nivel-activo nivel-${n.id}`
                        : ""
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={nivelActual?.id === n.id}
                        readOnly
                      />
                      <span>
                        {n.label}
                        <em>{n.rango}</em>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= BLOQUE 5 ================= */}
        {verBloque(bloques.b5) && (
          <section className="ev-grupo">
            <h2 className="ev-seccion ev-seccion-peso">
              <span>
                COMENTARIOS Y PLAN DE DESARROLLO
                {bloquesTocados.b5 && (
                  <span className="ev-badge-cambio">sin guardar</span>
                )}
              </span>
              {puedeConfigurar && (
                <label className="ev-toggle">
                  <input
                    type="checkbox"
                    checked={bloques.b5}
                    disabled={!reporteAbierto}
                    onChange={() => toggleBloque("b5")}
                  />
                  Activo
                </label>
              )}
            </h2>

            <div
              className={claseBloque("b5", !bloques.b5 ? "ev-bloque-off" : "")}
            >
              <div className="ev-comentarios">
                <div className="ev-comentario">
                  <label>Comentarios del colaborador</label>
                  <p className="ev-comentario-hint">
                    Espacio para que el colaborador exprese su perspectiva sobre
                    su desempeño en el periodo.
                  </p>
                  <textarea
                    rows="4"
                    disabled={!reporteAbierto || !bloques.b5}
                    value={comentarios.colaborador}
                    onChange={(e) =>
                      handleComentario("colaborador", e.target.value)
                    }
                  ></textarea>
                </div>

                {/* Los dos siguientes son del evaluador:
                    el colaborador no los ve. */}
                {puedeConfigurar && (
                  <>
                    <div className="ev-comentario">
                      <label>Comentarios del jefe directo</label>
                      <p className="ev-comentario-hint">
                        Retroalimentación del evaluador: logros, áreas de mejora
                        y observaciones relevantes.
                      </p>
                      <textarea
                        rows="4"
                        disabled={!reporteAbierto || !bloques.b5}
                        value={comentarios.jefe}
                        onChange={(e) =>
                          handleComentario("jefe", e.target.value)
                        }
                      ></textarea>
                    </div>

                    <div className="ev-comentario">
                      <label>Plan de desarrollo</label>
                      <p className="ev-comentario-hint">
                        Acciones concretas, capacitaciones o metas de
                        crecimiento acordadas para el siguiente periodo.
                      </p>
                      <textarea
                        rows="4"
                        disabled={!reporteAbierto || !bloques.b5}
                        value={comentarios.plan}
                        onChange={(e) =>
                          handleComentario("plan", e.target.value)
                        }
                      ></textarea>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= BARRA DE GUARDADO ================= */}
        <div
          className={`ev-guardar-barra ${hayCambios ? "ev-guardar-barra-pendiente" : ""
            }`}
        >
          {!reporteAbierto && (
            <span className="ev-cerrado-sello">Reporte cerrado</span>
          )}

          {reporteAbierto && hayCambios && (
            <span className="ev-guardar-pendiente">Cambios sin guardar</span>
          )}

          {reporteAbierto && !hayCambios && mensajeGuardado && (
            <span className="ev-guardar-mensaje">{mensajeGuardado}</span>
          )}

          {reporteAbierto && hayCambios && mensajeGuardado && (
            <span className="ev-guardar-error">{mensajeGuardado}</span>
          )}

          {reporteAbierto && (
            <button
              className={`ev-btn-guardar ${hayCambios ? "ev-btn-guardar-pendiente" : ""
                }`}
              disabled={guardando || !hayCambios}
              onClick={handleGuardar}
            >
              {guardando
                ? "Guardando..."
                : hayCambios
                  ? "Guardar cambios"
                  : "Sin cambios"}
            </button>
          )}

          {reporteAbierto && puedeConfigurar && (
            <button
              className="ev-btn-cerrar"
              disabled={hayCambios}
              title={
                hayCambios
                  ? "Guarde los cambios antes de cerrar el reporte"
                  : "Cerrar definitivamente la evaluación"
              }
              onClick={() => setPasoCierre("aviso")}
            >
              Cerrar reporte
            </button>
          )}
        </div>

        <p className="ev-pie">
          Este documento es confidencial. Uso exclusivo de Recursos Humanos y el
          área correspondiente.
        </p>

        {/* ================= MODAL: ELIMINAR OBJETIVO ================= */}
        {objetivoAEliminar && (
          <div
            className="modal-overlay"
            onClick={() => setObjetivoAEliminar(null)}
          >
            <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
              <p className="modal-texto">
                ¿Desea eliminar este objetivo?
                {objetivoAEliminar.nombre && (
                  <>
                    <br />
                    <strong>{objetivoAEliminar.nombre}</strong>
                  </>
                )}
              </p>
              <p className="modal-aviso">
                Su peso de {objetivoAEliminar.peso}% volverá a quedar disponible.
              </p>

              <div className="modal-botones">
                <button className="modal-btn-si" onClick={quitarObjetivo}>
                  Sí
                </button>
                <button
                  className="modal-btn-no"
                  onClick={() => setObjetivoAEliminar(null)}
                >
                  No
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL: CIERRE, PASO 1 ================= */}
        {pasoCierre === "aviso" && (
          <div className="modal-overlay" onClick={cancelarCierre}>
            <div
              className="modal-caja modal-caja-ancha"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="modal-titulo-alerta">Cerrar evaluación</p>

              <p className="modal-texto">
                Este reporte se va a cerrar y ya no podrá ser editado.
              </p>
              <p className="modal-aviso">
                Cerrar un reporte implica la finalización de la evaluación del
                periodo correspondiente. La calificación final quedará
                registrada de forma definitiva y ni usted ni el colaborador
                podrán modificar su contenido.
              </p>

              <div className="modal-botones">
                <button
                  className="modal-btn-si"
                  onClick={() => setPasoCierre("confirmar")}
                >
                  Aceptar
                </button>
                <button className="modal-btn-no" onClick={cancelarCierre}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL: CIERRE, PASO 2 ================= */}
        {pasoCierre === "confirmar" && (
          <div className="modal-overlay" onClick={cancelarCierre}>
            <div
              className="modal-caja modal-caja-ancha"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="modal-titulo-alerta">Confirmación requerida</p>

              <p className="modal-texto">
                Para continuar, escriba <strong>confirmo</strong> en el campo de
                abajo.
              </p>

              <input
                type="text"
                className="modal-input"
                placeholder="Escriba: confirmo"
                value={textoConfirmacion}
                autoFocus
                onChange={(e) => {
                  setTextoConfirmacion(e.target.value);
                  setErrorCierre("");
                }}
              />

              {errorCierre && <p className="modal-error">{errorCierre}</p>}

              <div className="modal-botones">
                <button
                  className="modal-btn-si"
                  disabled={
                    cerrando ||
                    textoConfirmacion.trim().toLowerCase() !== "confirmo"
                  }
                  onClick={handleCerrarReporte}
                >
                  {cerrando ? "Cerrando..." : "Cerrar reporte"}
                </button>
                <button className="modal-btn-no" onClick={cancelarCierre}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}