import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// ------------------------------------------------------------
// GET /api/departamentos — catálogo con el conteo de personas
// ------------------------------------------------------------
router.get("/", requiereRol("administrador"), async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT
         d.idDepartment AS id,
         d.name         AS nombre,
         d.active       AS activo,
         d.createdAt,
         COUNT(p.idPerson) AS personas
       FROM department d
       LEFT JOIN person p ON p.fkDepartment = d.idDepartment
       GROUP BY d.idDepartment
       ORDER BY d.name`
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al listar departamentos:", error);
    res.status(500).json({ error: "Error al consultar los departamentos." });
  }
});

// ------------------------------------------------------------
// POST /api/departamentos — crea uno nuevo
// ------------------------------------------------------------
router.post("/", requiereRol("administrador"), async (req, res) => {
  const { nombre } = req.body;

  if (!nombre?.trim()) {
    return res.status(400).json({ error: "El nombre es obligatorio." });
  }

  try {
    const [resultado] = await pool.query(
      `INSERT INTO department (name) VALUES (?)`,
      [nombre.trim()]
    );

    res.status(201).json({
      id: resultado.insertId,
      mensaje: "Departamento creado correctamente.",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Ya existe un departamento con ese nombre." });
    }

    console.error("Error al crear departamento:", error);
    res.status(500).json({ error: "Error al crear el departamento." });
  }
});

// ------------------------------------------------------------
// PUT /api/departamentos/:id — renombra
// Es seguro: las personas apuntan al id, no al texto.
// ------------------------------------------------------------
router.put("/:id", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;

  if (!nombre?.trim()) {
    return res.status(400).json({ error: "El nombre es obligatorio." });
  }

  try {
    const [resultado] = await pool.query(
      `UPDATE department SET name = ? WHERE idDepartment = ?`,
      [nombre.trim(), id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "El departamento no existe." });
    }

    res.json({ mensaje: "Departamento actualizado correctamente." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Ya existe un departamento con ese nombre." });
    }

    console.error("Error al actualizar departamento:", error);
    res.status(500).json({ error: "Error al actualizar el departamento." });
  }
});

// ------------------------------------------------------------
// PUT /api/departamentos/:id/estado — activa o desactiva
// Un departamento inactivo desaparece de los combos de alta,
// pero quien ya lo tenía asignado lo conserva.
// ------------------------------------------------------------
router.put("/:id/estado", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;
  const { activo } = req.body;

  try {
    const [resultado] = await pool.query(
      `UPDATE department SET active = ? WHERE idDepartment = ?`,
      [activo ? 1 : 0, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "El departamento no existe." });
    }

    res.json({
      mensaje: activo
        ? "Departamento activado."
        : "Departamento desactivado.",
    });
  } catch (error) {
    console.error("Error al cambiar el estado:", error);
    res.status(500).json({ error: "Error al cambiar el estado." });
  }
});

// ------------------------------------------------------------
// DELETE /api/departamentos/:id — borra, solo si está vacío
// ------------------------------------------------------------
router.delete("/:id", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;

  try {
    const [departamentos] = await pool.query(
      `SELECT d.name, COUNT(p.idPerson) AS personas
       FROM department d
       LEFT JOIN person p ON p.fkDepartment = d.idDepartment
       WHERE d.idDepartment = ?
       GROUP BY d.idDepartment`,
      [id]
    );

    if (departamentos.length === 0) {
      return res.status(404).json({ error: "El departamento no existe." });
    }

    const { name, personas } = departamentos[0];

    // La llave foránea es RESTRICT, pero conviene avisar
    // con un mensaje claro en lugar de dejar que falle.
    if (personas > 0) {
      return res.status(409).json({
        error: `No se puede eliminar: ${personas} ${
          personas === 1 ? "persona pertenece" : "personas pertenecen"
        } a este departamento. Reasígnelas o desactive el departamento.`,
      });
    }

    await pool.query(`DELETE FROM department WHERE idDepartment = ?`, [id]);

    res.json({ mensaje: `Se eliminó el departamento ${name}.` });
  } catch (error) {
    console.error("Error al eliminar departamento:", error);
    res.status(500).json({ error: "Error al eliminar el departamento." });
  }
});

export default router;