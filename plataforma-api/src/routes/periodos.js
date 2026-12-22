import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/periodos — lista con el conteo de reportes
// ------------------------------------------------------------
router.get("/", requiereRol("administrador"), async (req, res) => {
  try {
    const [filas] = await pool.query(`
      SELECT
        p.idPeriod  AS id,
        p.period    AS nombre,
        p.openAt,
        p.closeAt,
        p.isCurrent AS vigente,
        COUNT(r.idReport) AS totalReportes
      FROM period p
      LEFT JOIN report r ON r.fkPeriod = p.idPeriod
      GROUP BY p.idPeriod
      ORDER BY p.openAt DESC
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al listar periodos:", error);
    res.status(500).json({ error: "Error al consultar los periodos." });
  }
});

// ------------------------------------------------------------
// PUT /api/periodos/:id/vigente — cambia el periodo vigente
// ------------------------------------------------------------
router.put("/:id/vigente", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;

  const conexion = await pool.getConnection();

  try {
    const [periodos] = await conexion.query(
      `SELECT idPeriod, period, isCurrent FROM period WHERE idPeriod = ?`,
      [id]
    );

    if (periodos.length === 0) {
      return res.status(404).json({ error: "El periodo no existe." });
    }

    if (periodos[0].isCurrent) {
      return res.json({ mensaje: "Ese periodo ya era el vigente." });
    }

    await conexion.beginTransaction();

    // El orden importa: primero se desmarca el actual y luego se
    // marca el nuevo. Al revés fallaría por el índice único que
    // impide dos periodos vigentes a la vez.
    await conexion.query(
      `UPDATE period SET isCurrent = FALSE WHERE isCurrent = TRUE`
    );

    await conexion.query(`UPDATE period SET isCurrent = TRUE WHERE idPeriod = ?`, [
      id,
    ]);

    await conexion.commit();

    res.json({
      mensaje: `${periodos[0].period} es ahora el periodo vigente.`,
    });
  } catch (error) {
    await conexion.rollback();
    console.error("Error al cambiar el periodo vigente:", error);
    res.status(500).json({ error: "Error al cambiar el periodo vigente." });
  } finally {
    conexion.release();
  }
});

export default router;