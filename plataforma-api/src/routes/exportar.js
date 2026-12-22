import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/exportar/catalogos — opciones de los filtros
// ------------------------------------------------------------
router.get("/catalogos", requiereRol("administrador"), async (req, res) => {
  try {
    const [periodos] = await pool.query(
      `SELECT DISTINCT per.idPeriod AS id, per.period AS nombre, per.openAt
       FROM report r
       JOIN period per ON per.idPeriod = r.fkPeriod
       ORDER BY per.openAt DESC`
    );

    const [colaboradores] = await pool.query(
      `SELECT DISTINCT ev.idPerson AS id, ev.name AS nombre
       FROM report r
       JOIN person ev ON ev.idPerson = r.fkPersonEvaluated
       ORDER BY ev.name`
    );

    const [evaluadores] = await pool.query(
      `SELECT DISTINCT jefe.idPerson AS id, jefe.name AS nombre
       FROM report r
       JOIN person jefe ON jefe.idPerson = r.fkPersonWrite
       ORDER BY jefe.name`
    );

    // Solo los departamentos que de verdad tienen reportes,
    // para no llenar el combo de opciones sin resultados.
    const [departamentos] = await pool.query(
      `SELECT DISTINCT dep.idDepartment AS id, dep.name AS nombre
       FROM report r
       JOIN person ev      ON ev.idPerson = r.fkPersonEvaluated
       JOIN department dep ON dep.idDepartment = ev.fkDepartment
       ORDER BY dep.name`
    );

    res.json({
      periodos,
      colaboradores,
      evaluadores,
      departamentos,
    });
  } catch (error) {
    console.error("Error al cargar catálogos:", error);
    res.status(500).json({ error: "Error al cargar los filtros." });
  }
});

// ------------------------------------------------------------
// GET /api/exportar — datos completos para la tabla
// ------------------------------------------------------------
router.get("/", requiereRol("administrador"), async (req, res) => {
  const { periodo, colaborador, evaluador, departamento, estado, nivel } =
    req.query;

  const condiciones = ["1=1"];
  const params = [];

  if (periodo && periodo !== "Todos") {
    condiciones.push("r.fkPeriod = ?");
    params.push(periodo);
  }

  if (colaborador && colaborador !== "Todos") {
    condiciones.push("r.fkPersonEvaluated = ?");
    params.push(colaborador);
  }

  if (evaluador && evaluador !== "Todos") {
    condiciones.push("r.fkPersonWrite = ?");
    params.push(evaluador);
  }

  // Ahora llega el id del departamento, no su nombre.
  if (departamento && departamento !== "Todos") {
    condiciones.push("ev.fkDepartment = ?");
    params.push(departamento);
  }

  if (estado === "Abierto") {
    condiciones.push("r.open = TRUE");
  } else if (estado === "Cerrado") {
    condiciones.push("r.open = FALSE");
  }

  if (nivel && nivel !== "Todos") {
    condiciones.push("r.finalPerformance = ?");
    params.push(nivel);
  }

  try {
    const [filas] = await pool.query(
      `SELECT
         r.idReport        AS id,
         per.period        AS periodo,
         ev.noEmployee     AS numeroEmpleado,
         ev.name           AS colaborador,
         ev.position       AS puesto,
         dep.name          AS departamento,
         jefe.name         AS evaluador,
         r.open            AS abierto,
         r.kpi             AS nombreKpi,
         r.weightKpi       AS pesoKpi,
         r.kpiResult       AS califKpi,
         r.appliesKpi      AS aplicaKpi,
         r.appliesObjectives AS aplicaObjetivos,
         r.averageResults  AS califObjetivos,
         r.scoreResults    AS pondObjetivos,
         r.averageConduct  AS califCompetencias,
         r.scoreConduct    AS pondCompetencias,
         r.finalScore      AS calificacionFinal,
         r.finalPerformance AS nivel,
         r.updatedAt,
         r.closedAt
       FROM report r
       JOIN person ev   ON ev.idPerson = r.fkPersonEvaluated
       JOIN person jefe ON jefe.idPerson = r.fkPersonWrite
       JOIN period per  ON per.idPeriod = r.fkPeriod
       LEFT JOIN department dep ON dep.idDepartment = ev.fkDepartment
       WHERE ${condiciones.join(" AND ")}
       ORDER BY per.openAt DESC, ev.name`,
      params
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al consultar datos de exportación:", error);
    res.status(500).json({ error: "Error al consultar los reportes." });
  }
});

export default router;
