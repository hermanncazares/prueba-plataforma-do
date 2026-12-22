import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// Un administrador ve todo; un evaluador solo a sus supervisados.
// Devuelve el fragmento de WHERE y sus parámetros.
function alcancePorRol(rol, solicitante) {
  if (rol === "administrador") {
    return { sql: "1=1", params: [] };
  }
  return { sql: "ev.fkManager = ?", params: [solicitante] };
}

// ------------------------------------------------------------
// GET /api/gestion-reportes/catalogos
// Opciones de los filtros, sacadas de los reportes existentes.
// ------------------------------------------------------------
router.get(
  "/catalogos",
  requiereRol("evaluador", "administrador"),
  async (req, res) => {
    const solicitante = req.query.solicitante;
    const alcance = alcancePorRol(req.rolSolicitante, solicitante);

    try {
      const [periodos] = await pool.query(
        `SELECT DISTINCT per.idPeriod AS id, per.period AS nombre, per.openAt
         FROM report r
         JOIN person ev  ON ev.idPerson = r.fkPersonEvaluated
         JOIN period per ON per.idPeriod = r.fkPeriod
         WHERE ${alcance.sql}
         ORDER BY per.openAt DESC`,
        alcance.params
      );

      const [colaboradores] = await pool.query(
        `SELECT DISTINCT ev.idPerson AS id, ev.name AS nombre
         FROM report r
         JOIN person ev ON ev.idPerson = r.fkPersonEvaluated
         WHERE ${alcance.sql}
         ORDER BY ev.name`,
        alcance.params
      );

      const [evaluadores] = await pool.query(
        `SELECT DISTINCT jefe.idPerson AS id, jefe.name AS nombre
         FROM report r
         JOIN person ev   ON ev.idPerson = r.fkPersonEvaluated
         JOIN person jefe ON jefe.idPerson = r.fkPersonWrite
         WHERE ${alcance.sql}
         ORDER BY jefe.name`,
        alcance.params
      );

      // Solo los departamentos que de verdad tienen reportes,
      // para no llenar el combo de opciones sin resultados.
      const [departamentos] = await pool.query(
        `SELECT DISTINCT dep.idDepartment AS id, dep.name AS nombre
         FROM report r
         JOIN person ev      ON ev.idPerson = r.fkPersonEvaluated
         JOIN department dep ON dep.idDepartment = ev.fkDepartment
         WHERE ${alcance.sql}
         ORDER BY dep.name`,
        alcance.params
      );

      res.json({
        periodos,
        colaboradores,
        evaluadores,
        departamentos,
        rol: req.rolSolicitante,
      });
    } catch (error) {
      console.error("Error al cargar catálogos:", error);
      res.status(500).json({ error: "Error al cargar los filtros." });
    }
  }
);

// ------------------------------------------------------------
// GET /api/gestion-reportes
// Lista filtrada. Los filtros vacíos o "Todos" no se aplican.
// ------------------------------------------------------------
router.get("/", requiereRol("evaluador", "administrador"), async (req, res) => {
  const solicitante = req.query.solicitante;
  const { periodo, colaborador, evaluador, departamento, estado, nivel } =
    req.query;

  const alcance = alcancePorRol(req.rolSolicitante, solicitante);

  const condiciones = [alcance.sql];
  const params = [...alcance.params];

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
         r.idReport    AS id,
         r.open        AS abierto,
         r.finalScore  AS calificacion,
         r.finalPerformance AS nivel,
         r.updatedAt,
         ev.idPerson   AS idColaborador,
         ev.name       AS colaborador,
         ev.position   AS puesto,
         dep.name      AS departamento,
         jefe.name     AS evaluador,
         per.idPeriod  AS idPeriodo,
         per.period    AS periodo,
         per.openAt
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
    console.error("Error al consultar reportes:", error);
    res.status(500).json({ error: "Error al consultar los reportes." });
  }
});

export default router;
