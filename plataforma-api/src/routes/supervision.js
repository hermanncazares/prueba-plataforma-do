import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/supervision/jefes — personas que pueden supervisar
// Solo roles evaluador y administrador.
// ------------------------------------------------------------
router.get("/jefes", async (req, res) => {
  try {
    const [filas] = await pool.query(`
      SELECT
        p.idPerson AS id,
        p.name     AS nombre,
        p.position AS puesto,
        d.name     AS departamento,
        a.role     AS rol
      FROM person p
      JOIN account a ON a.fkPerson = p.idPerson
      LEFT JOIN department d ON d.idDepartment = p.fkDepartment
      WHERE a.active = TRUE
        AND a.role IN ('evaluador', 'administrador')
      ORDER BY p.name
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al listar jefes:", error);
    res.status(500).json({ error: "Error al consultar los jefes." });
  }
});

// ------------------------------------------------------------
// GET /api/supervision/:idJefe/buscar?q=texto
// Candidatos a asignar. Excluye:
//   - al jefe mismo
//   - a quienes ya están asignados a este jefe
//   - a quienes supervisan al jefe (evita ciclos directos)
// ------------------------------------------------------------
router.get("/:idJefe/buscar", async (req, res) => {
  const { idJefe } = req.params;
  const texto = (req.query.q || "").trim();

  if (!texto) {
    return res.json([]);
  }

  try {
    const [filas] = await pool.query(
      `SELECT
         p.idPerson   AS id,
         p.name       AS nombre,
         p.position   AS puesto,
         d.name       AS departamento,
         p.fkManager  AS jefeActual,
         jefe.name    AS nombreJefeActual
       FROM person p
       JOIN account a ON a.fkPerson = p.idPerson
       LEFT JOIN department d ON d.idDepartment = p.fkDepartment
       LEFT JOIN person jefe ON jefe.idPerson = p.fkManager
       WHERE a.active = TRUE
         AND p.idPerson <> ?
         AND (p.fkManager IS NULL OR p.fkManager <> ?)
         AND p.idPerson NOT IN (
           SELECT fkManager FROM (
             SELECT fkManager FROM person WHERE idPerson = ?
           ) AS t WHERE fkManager IS NOT NULL
         )
         AND (p.name LIKE ? OR p.noEmployee LIKE ?)
       ORDER BY p.name
       LIMIT 10`,
      [idJefe, idJefe, idJefe, `%${texto}%`, `%${texto}%`]
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al buscar candidatos:", error);
    res.status(500).json({ error: "Error al buscar colaboradores." });
  }
});

// ------------------------------------------------------------
// PUT /api/supervision/:idJefe/asignar/:idPersona
// ------------------------------------------------------------
router.put("/:idJefe/asignar/:idPersona", async (req, res) => {
  const { idJefe, idPersona } = req.params;

  if (idJefe === idPersona) {
    return res
      .status(400)
      .json({ error: "Una persona no puede supervisarse a sí misma." });
  }

  try {
    // El jefe no puede quedar bajo la persona que va a supervisar.
    const [jefes] = await pool.query(
      `SELECT fkManager FROM person WHERE idPerson = ?`,
      [idJefe]
    );

    if (jefes.length === 0) {
      return res.status(404).json({ error: "El jefe no existe." });
    }

    if (String(jefes[0].fkManager) === String(idPersona)) {
      return res.status(400).json({
        error: "No se puede asignar: esa persona ya supervisa a este jefe.",
      });
    }

    const [resultado] = await pool.query(
      `UPDATE person SET fkManager = ? WHERE idPerson = ?`,
      [idJefe, idPersona]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "El colaborador no existe." });
    }

    res.json({ mensaje: "Colaborador asignado correctamente." });
  } catch (error) {
    console.error("Error al asignar supervisión:", error);
    res.status(500).json({ error: "Error al asignar el colaborador." });
  }
});

// ------------------------------------------------------------
// PUT /api/supervision/:idJefe/retirar/:idPersona
// ------------------------------------------------------------
router.put("/:idJefe/retirar/:idPersona", async (req, res) => {
  const { idJefe, idPersona } = req.params;

  try {
    const [resultado] = await pool.query(
      `UPDATE person SET fkManager = NULL
       WHERE idPerson = ? AND fkManager = ?`,
      [idPersona, idJefe]
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ error: "Ese colaborador no está asignado a este jefe." });
    }

    res.json({ mensaje: "Colaborador retirado correctamente." });
  } catch (error) {
    console.error("Error al retirar supervisión:", error);
    res.status(500).json({ error: "Error al retirar el colaborador." });
  }
});

// ------------------------------------------------------------
// GET /api/supervision/:idJefe — colaboradores a cargo
// Va al final: una ruta con comodín declarada antes se
// quedaría con las peticiones de /jefes y de /buscar.
// ------------------------------------------------------------
router.get("/:idJefe", async (req, res) => {
  const { idJefe } = req.params;

  try {
    const [filas] = await pool.query(
      `SELECT
         p.idPerson   AS id,
         p.name       AS nombre,
         p.position   AS puesto,
         d.name       AS departamento
       FROM person p
       JOIN account a ON a.fkPerson = p.idPerson
       LEFT JOIN department d ON d.idDepartment = p.fkDepartment
       WHERE p.fkManager = ?
         AND a.active = TRUE
       ORDER BY p.name`,
      [idJefe]
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al consultar supervisados:", error);
    res.status(500).json({ error: "Error al consultar los colaboradores." });
  }
});

export default router;