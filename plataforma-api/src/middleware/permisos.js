import { pool } from "../db.js";

// Verifica que el solicitante tenga uno de los roles indicados.
// El id viene de req.query.solicitante o req.body.solicitante.
export function requiereRol(...rolesPermitidos) {
  return async (req, res, next) => {
    const solicitante = req.query.solicitante || req.body.solicitante;

    if (!solicitante) {
      return res
        .status(401)
        .json({ error: "No se identificó al solicitante." });
    }

    try {
      const [filas] = await pool.query(
        `SELECT role, active FROM account WHERE fkPerson = ?`,
        [solicitante]
      );

      if (filas.length === 0 || !filas[0].active) {
        return res.status(403).json({ error: "Cuenta no válida." });
      }

      if (!rolesPermitidos.includes(filas[0].role)) {
        return res
          .status(403)
          .json({ error: "No tiene permisos para esta acción." });
      }

      // Guarda el rol para que la ruta pueda usarlo si lo necesita.
      req.rolSolicitante = filas[0].role;
      next();
    } catch (error) {
      console.error("Error al verificar permisos:", error);
      res.status(500).json({ error: "Error al verificar permisos." });
    }
  };
}