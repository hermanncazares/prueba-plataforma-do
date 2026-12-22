import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

const OBJETIVOS_INICIALES = 5;

// ------------------------------------------------------------
// GET /api/reportes/periodos — catálogo de periodos
// Sin rol: cualquiera con sesión puede ver el catálogo.
// ------------------------------------------------------------
router.get("/periodos", async (req, res) => {
  try {
    const [filas] = await pool.query(`
      SELECT
        idPeriod  AS id,
        period    AS nombre,
        openAt,
        closeAt,
        isCurrent AS vigente
      FROM period
      ORDER BY openAt DESC
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al listar periodos:", error);
    res.status(500).json({ error: "Error al consultar los periodos." });
  }
});

// ------------------------------------------------------------
// GET /api/reportes/colaboradores/:idEvaluador
// Los que supervisa, con el dato de si ya tienen reporte.
// ------------------------------------------------------------
router.get(
  "/colaboradores/:idEvaluador",
  requiereRol("evaluador", "administrador"),
  async (req, res) => {
    const { idEvaluador } = req.params;
    const idPeriodo = req.query.periodo || null;
    const solicitante = req.query.solicitante;

    // Un evaluador solo puede consultar a sus propios supervisados.
    if (String(solicitante) !== String(idEvaluador)) {
      return res
        .status(403)
        .json({ error: "Solo puede consultar a sus propios colaboradores." });
    }

    try {
      const [filas] = await pool.query(
        `SELECT
           p.idPerson   AS id,
           p.name       AS nombre,
           p.position   AS puesto,
           dep.name     AS departamento,
           r.idReport   AS idReporte
         FROM person p
         JOIN account a ON a.fkPerson = p.idPerson
         LEFT JOIN department dep ON dep.idDepartment = p.fkDepartment
         LEFT JOIN report r
           ON r.fkPersonEvaluated = p.idPerson
          AND r.fkPeriod = ?
         WHERE p.fkManager = ?
           AND a.active = TRUE
         ORDER BY p.name`,
        [idPeriodo, idEvaluador]
      );

      res.json(filas);
    } catch (error) {
      console.error("Error al listar colaboradores:", error);
      res.status(500).json({ error: "Error al consultar los colaboradores." });
    }
  }
);

// ------------------------------------------------------------
// GET /api/reportes/evaluador/:idEvaluador?periodo=X
// Reportes de sus colaboradores ACTUALES, sin importar quién
// los creó. Así una evaluación en curso sigue a la persona
// cuando cambia de jefe.
// ------------------------------------------------------------
router.get(
  "/evaluador/:idEvaluador",
  requiereRol("evaluador", "administrador"),
  async (req, res) => {
    const { idEvaluador } = req.params;
    const idPeriodo = req.query.periodo || null;
    const solicitante = req.query.solicitante;

    if (String(solicitante) !== String(idEvaluador)) {
      return res
        .status(403)
        .json({ error: "Solo puede consultar sus propios reportes." });
    }

    try {
      const [filas] = await pool.query(
        `SELECT
           r.idReport    AS id,
           r.open        AS abierto,
           r.finalScore  AS calificacion,
           r.finalPerformance AS nivel,
           r.updatedAt,
           p.idPerson    AS idColaborador,
           p.name        AS colaborador,
           p.position    AS puesto,
           dep.name      AS departamento,
           per.period    AS periodo,
           autor.name    AS creadoPor,
           (r.fkPersonWrite <> ?) AS heredado
         FROM report r
         JOIN person p     ON p.idPerson = r.fkPersonEvaluated
         JOIN person autor ON autor.idPerson = r.fkPersonWrite
         JOIN period per   ON per.idPeriod = r.fkPeriod
         LEFT JOIN department dep ON dep.idDepartment = p.fkDepartment
         WHERE p.fkManager = ?
           AND (? IS NULL OR r.fkPeriod = ?)
         ORDER BY p.name`,
        [idEvaluador, idEvaluador, idPeriodo, idPeriodo]
      );

      res.json(filas);
    } catch (error) {
      console.error("Error al listar reportes:", error);
      res.status(500).json({ error: "Error al consultar los reportes." });
    }
  }
);

// ------------------------------------------------------------
// GET /api/reportes/colaborador/:idPersona?solicitante=X
// Los reportes donde esta persona es la evaluada.
// Sin rol: el permiso es por pertenencia, no por tipo de usuario.
// ------------------------------------------------------------
router.get("/colaborador/:idPersona", async (req, res) => {
  const { idPersona } = req.params;
  const solicitante = req.query.solicitante;

  if (String(solicitante) !== String(idPersona)) {
    return res
      .status(403)
      .json({ error: "Solo puede consultar sus propios reportes." });
  }

  try {
    const [filas] = await pool.query(
      `SELECT
         r.idReport   AS id,
         r.open       AS abierto,
         r.finalScore AS calificacion,
         r.finalPerformance AS nivel,
         r.updatedAt,
         r.closedAt,
         per.idPeriod  AS idPeriodo,
         per.period    AS periodo,
         per.isCurrent AS periodoVigente,
         jefe.name     AS evaluador
       FROM report r
       JOIN period per  ON per.idPeriod = r.fkPeriod
       JOIN person jefe ON jefe.idPerson = r.fkPersonWrite
       WHERE r.fkPersonEvaluated = ?
       ORDER BY per.openAt DESC`,
      [idPersona]
    );

    // El periodo vigente, exista o no un reporte en él.
    const [vigentes] = await pool.query(
      `SELECT idPeriod AS id, period AS nombre, openAt, closeAt
       FROM period WHERE isCurrent = TRUE LIMIT 1`
    );

    res.json({
      reportes: filas,
      periodoVigente: vigentes[0] || null,
    });
  } catch (error) {
    console.error("Error al consultar reportes del colaborador:", error);
    res.status(500).json({ error: "Error al consultar sus reportes." });
  }
});

// ------------------------------------------------------------
// POST /api/reportes — crea el reporte con su estructura
// ------------------------------------------------------------
router.post("/", requiereRol("evaluador", "administrador"), async (req, res) => {
  const { idEvaluador, idColaborador, idPeriodo, solicitante } = req.body;

  if (!idEvaluador || !idColaborador || !idPeriodo) {
    return res.status(400).json({
      error: "Evaluador, colaborador y periodo son obligatorios.",
    });
  }

  // No se puede crear un reporte en nombre de otro evaluador.
  if (String(solicitante) !== String(idEvaluador)) {
    return res
      .status(403)
      .json({ error: "Solo puede crear reportes como evaluador." });
  }

  if (String(idEvaluador) === String(idColaborador)) {
    return res
      .status(400)
      .json({ error: "Una persona no puede evaluarse a sí misma." });
  }

  const conexion = await pool.getConnection();

  try {
    // El evaluador solo puede crear reportes de quien supervisa.
    const [personas] = await conexion.query(
      `SELECT fkManager FROM person WHERE idPerson = ?`,
      [idColaborador]
    );

    if (personas.length === 0) {
      return res.status(404).json({ error: "El colaborador no existe." });
    }

    if (String(personas[0].fkManager) !== String(idEvaluador)) {
      return res.status(403).json({
        error: "Solo puede crear reportes de los colaboradores que supervisa.",
      });
    }

    await conexion.beginTransaction();

    const [resultadoReporte] = await conexion.query(
      `INSERT INTO report (fkPersonEvaluated, fkPersonWrite, fkPeriod)
       VALUES (?, ?, ?)`,
      [idColaborador, idEvaluador, idPeriodo]
    );

    const idReporte = resultadoReporte.insertId;

    // Copia las competencias del catálogo al reporte. Se copian en
    // lugar de referenciarse para que una evaluación antigua
    // conserve la redacción de su época.
    const [catalogo] = await conexion.query(
      `SELECT orderNumber, name, description
       FROM competency_catalog
       WHERE active = TRUE
       ORDER BY orderNumber`
    );

    for (const criterio of catalogo) {
      await conexion.query(
        `INSERT INTO competency
           (fkReport, competencyNumber, competencyName, competencyDescription)
         VALUES (?, ?, ?, ?)`,
        [idReporte, criterio.orderNumber, criterio.name, criterio.description]
      );
    }

    for (let i = 1; i <= OBJETIVOS_INICIALES; i++) {
      await conexion.query(
        `INSERT INTO objective (fkReport, objectiveNumber) VALUES (?, ?)`,
        [idReporte, i]
      );
    }

    const tipos = ["colaborador", "jefe", "plan"];
    for (let i = 0; i < tipos.length; i++) {
      await conexion.query(
        `INSERT INTO comment (fkReport, commentNumber, commentType)
         VALUES (?, ?, ?)`,
        [idReporte, i + 1, tipos[i]]
      );
    }

    await conexion.commit();

    res.status(201).json({
      idReporte,
      mensaje: "Reporte creado correctamente.",
    });
  } catch (error) {
    await conexion.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Ese colaborador ya tiene un reporte en este periodo.",
      });
    }

    console.error("Error al crear reporte:", error);
    res.status(500).json({ error: "Error al crear el reporte." });
  } finally {
    conexion.release();
  }
});

// ------------------------------------------------------------
// GET /api/reportes/:id?solicitante=X
// Puede abrirlo el evaluado, su jefe directo actual, o un
// administrador.
// ------------------------------------------------------------
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const solicitante = req.query.solicitante;

  if (!solicitante) {
    return res.status(401).json({ error: "No se identificó al solicitante." });
  }

  try {
    // Un administrador puede abrir cualquier reporte.
    const [cuentas] = await pool.query(
      `SELECT role FROM account WHERE fkPerson = ? AND active = TRUE`,
      [solicitante]
    );

    const esAdmin = cuentas.length > 0 && cuentas[0].role === "administrador";

    const [reportes] = await pool.query(
      `SELECT
         r.*,
         ev.name       AS nombreEvaluado,
         ev.position   AS puestoEvaluado,
         dep.name      AS departamentoEvaluado,
         ev.noEmployee AS numeroEvaluado,
         ev.fkManager  AS jefeActual,
         jefe.name     AS nombreEvaluador,
         per.period    AS periodo
       FROM report r
       JOIN person ev   ON ev.idPerson = r.fkPersonEvaluated
       JOIN person jefe ON jefe.idPerson = r.fkPersonWrite
       JOIN period per  ON per.idPeriod = r.fkPeriod
       LEFT JOIN department dep ON dep.idDepartment = ev.fkDepartment
       WHERE r.idReport = ?
         AND (? = TRUE OR r.fkPersonEvaluated = ? OR ev.fkManager = ?)`,
      [id, esAdmin, solicitante, solicitante]
    );

    // Mismo mensaje si no existe o si no tiene permiso: decir
    // "existe pero no puedes verlo" confirma que hay un reporte ahí.
    if (reportes.length === 0) {
      return res.status(404).json({ error: "No tiene acceso a este reporte." });
    }

    const [objetivos] = await pool.query(
      `SELECT * FROM objective WHERE fkReport = ? ORDER BY objectiveNumber`,
      [id]
    );

    const [competencias] = await pool.query(
      `SELECT * FROM competency WHERE fkReport = ? ORDER BY competencyNumber`,
      [id]
    );

    const [comentarios] = await pool.query(
      `SELECT * FROM comment WHERE fkReport = ? ORDER BY commentNumber`,
      [id]
    );

    const reporte = reportes[0];

    res.json({
      reporte,
      objetivos,
      competencias,
      comentarios,
      esEvaluador: String(reporte.jefeActual) === String(solicitante),
      esEvaluado: String(reporte.fkPersonEvaluated) === String(solicitante),
      esAdmin,
    });
  } catch (error) {
    console.error("Error al consultar reporte:", error);
    res.status(500).json({ error: "Error al consultar el reporte." });
  }
});

// ------------------------------------------------------------
// PUT /api/reportes/:id — guarda el reporte completo
// Puede guardarlo el evaluado, su jefe directo actual, o un
// administrador.
// ------------------------------------------------------------
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { solicitante, reporte, objetivos, competencias, comentarios } =
    req.body;

  if (!solicitante) {
    return res.status(401).json({ error: "No se identificó al solicitante." });
  }

  const conexion = await pool.getConnection();

  try {
    const [cuentas] = await conexion.query(
      `SELECT role FROM account WHERE fkPerson = ? AND active = TRUE`,
      [solicitante]
    );

    const esAdmin = cuentas.length > 0 && cuentas[0].role === "administrador";

    const [existentes] = await conexion.query(
      `SELECT r.open
       FROM report r
       JOIN person ev ON ev.idPerson = r.fkPersonEvaluated
       WHERE r.idReport = ?
         AND (? = TRUE OR r.fkPersonEvaluated = ? OR ev.fkManager = ?)`,
      [id, esAdmin, solicitante, solicitante]
    );

    if (existentes.length === 0) {
      return res.status(404).json({ error: "No tiene acceso a este reporte." });
    }

    if (!existentes[0].open) {
      return res
        .status(403)
        .json({ error: "Este reporte está cerrado y no puede modificarse." });
    }

    await conexion.beginTransaction();

    await conexion.query(
      `UPDATE report SET
         kpi = ?, kpiResult = ?, weightKpi = ?,
         appliesKpi = ?, appliesObjectives = ?,
         averageResults = ?, scoreResults = ?,
         averageConduct = ?, scoreConduct = ?,
         finalScore = ?, finalPerformance = ?,
         openBlockGeneral = ?, openBlockKpi = ?, openBlockObjective = ?,
         openBlockCompetency = ?, openBlockSummary = ?, openBlockComments = ?
       WHERE idReport = ?`,
      [
        reporte.kpi || null,
        reporte.kpiResult ?? null,
        reporte.weightKpi ?? 0,
        reporte.appliesKpi ? 1 : 0,
        reporte.appliesObjectives ? 1 : 0,
        reporte.averageResults ?? null,
        reporte.scoreResults ?? null,
        reporte.averageConduct ?? null,
        reporte.scoreConduct ?? null,
        reporte.finalScore ?? null,
        reporte.finalPerformance || null,
        reporte.openBlockGeneral ? 1 : 0,
        reporte.openBlockKpi ? 1 : 0,
        reporte.openBlockObjective ? 1 : 0,
        reporte.openBlockCompetency ? 1 : 0,
        reporte.openBlockSummary ? 1 : 0,
        reporte.openBlockComments ? 1 : 0,
        id,
      ]
    );

    // Los objetivos se borran y se reinsertan: así se manejan
    // en un solo paso las altas, bajas y cambios de la tabla.
    await conexion.query(`DELETE FROM objective WHERE fkReport = ?`, [id]);

    for (let i = 0; i < objetivos.length; i++) {
      const o = objetivos[i];
      await conexion.query(
        `INSERT INTO objective
           (fkReport, objectiveNumber, content, weightObjective,
            establishedGoal, unit, realResult, commitmentDate, accomplishment)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          i + 1,
          o.content || null,
          o.weightObjective ?? 0,
          o.establishedGoal ?? null,
          o.unit || "%",
          o.realResult ?? null,
          o.commitmentDate || null,
          o.accomplishment ?? null,
        ]
      );
    }

    // Las competencias ya existen: solo se actualiza su calificación.
    for (const c of competencias) {
      await conexion.query(
        `UPDATE competency
         SET scoreCompetency = ?, appliesTo = ?
         WHERE fkReport = ? AND competencyNumber = ?`,
        [c.scoreCompetency ?? null, c.appliesTo ? 1 : 0, id, c.competencyNumber]
      );
    }

    for (const c of comentarios) {
      await conexion.query(
        `UPDATE comment SET content = ?
         WHERE fkReport = ? AND commentType = ?`,
        [c.content || null, id, c.commentType]
      );
    }

    await conexion.commit();
    res.json({ mensaje: "Reporte guardado correctamente." });
  } catch (error) {
    await conexion.rollback();
    console.error("Error al guardar reporte:", error);
    res.status(500).json({ error: "Error al guardar el reporte." });
  } finally {
    conexion.release();
  }
});

// ------------------------------------------------------------
// PUT /api/reportes/:id/cerrar
// Cierra el reporte. Solo el jefe directo actual o un
// administrador. Una vez cerrado, el PUT general lo rechaza.
// ------------------------------------------------------------
router.put("/:id/cerrar", async (req, res) => {
  const { id } = req.params;
  const { solicitante } = req.body;

  if (!solicitante) {
    return res.status(401).json({ error: "No se identificó al solicitante." });
  }

  try {
    const [cuentas] = await pool.query(
      `SELECT role FROM account WHERE fkPerson = ? AND active = TRUE`,
      [solicitante]
    );

    const esAdmin = cuentas.length > 0 && cuentas[0].role === "administrador";

    // El evaluado no puede cerrar su propia evaluación.
    const [reportes] = await pool.query(
      `SELECT r.open, ev.name AS nombreEvaluado
       FROM report r
       JOIN person ev ON ev.idPerson = r.fkPersonEvaluated
       WHERE r.idReport = ?
         AND (? = TRUE OR ev.fkManager = ?)`,
      [id, esAdmin, solicitante]
    );

    if (reportes.length === 0) {
      return res
        .status(403)
        .json({ error: "No tiene permiso para cerrar este reporte." });
    }

    if (!reportes[0].open) {
      return res.status(409).json({ error: "Este reporte ya estaba cerrado." });
    }

    await pool.query(
      `UPDATE report SET open = FALSE, closedAt = NOW() WHERE idReport = ?`,
      [id]
    );

    res.json({
      mensaje: `La evaluación de ${reportes[0].nombreEvaluado} quedó cerrada.`,
    });
  } catch (error) {
    console.error("Error al cerrar el reporte:", error);
    res.status(500).json({ error: "Error al cerrar el reporte." });
  }
});

export default router;
