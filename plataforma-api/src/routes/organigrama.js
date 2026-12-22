import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/organigrama — toda la estructura en una consulta
// El árbol se arma en el frontend: traer 70 filas de golpe
// es más barato que una consulta recursiva por rama.
// ------------------------------------------------------------
router.get("/", requiereRol("administrador"), async (req, res) => {
  try {
    const [personas] = await pool.query(
      `SELECT
         p.idPerson   AS id,
         p.noEmployee AS numeroEmpleado,
         p.name       AS nombre,
         p.position   AS puesto,
         p.fkManager  AS idJefe,
         d.name       AS departamento,
         a.user       AS usuario,
         a.role       AS rol
       FROM person p
       LEFT JOIN department d ON d.idDepartment = p.fkDepartment
       LEFT JOIN account    a ON a.fkPerson     = p.idPerson
                              AND a.active = TRUE
       ORDER BY p.name`
    );

    res.json(personas);
  } catch (error) {
    console.error("Error al consultar el organigrama:", error);
    res.status(500).json({ error: "Error al consultar el organigrama." });
  }
});

export default router;