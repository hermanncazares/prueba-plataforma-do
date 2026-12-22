import { Router } from "express";
import { pool } from "../db.js";
import { requiereRol } from "../middleware/permisos.js";

const router = Router();

// Mapea el "Tipo" que envía el frontend al ENUM de la base.
const ROLES = {
  Colaborador: "colaborador",
  Evaluador: "evaluador",
  Administrador: "administrador",
};

// El número de empleado es opcional: hay personal de dirección
// registrado sin él. Se guarda NULL en lugar de cadena vacía
// para no chocar con el índice único.
const limpiarNumero = (valor) => {
  const texto = (valor ?? "").trim();
  return texto === "" ? null : texto;
};

// ------------------------------------------------------------
// GET /api/usuarios/departamentos — catálogo para los combos
// ------------------------------------------------------------
router.get("/departamentos", requiereRol("administrador"), async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT idDepartment AS id, name AS nombre
       FROM department
       WHERE active = TRUE
       ORDER BY name`
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al listar departamentos:", error);
    res.status(500).json({ error: "Error al consultar los departamentos." });
  }
});

// ------------------------------------------------------------
// GET /api/usuarios — lista todos los usuarios activos
// ------------------------------------------------------------
router.get("/", requiereRol("administrador"), async (req, res) => {
  try {
    const [filas] = await pool.query(`
      SELECT
        p.idPerson,
        p.name,
        p.noEmployee,
        p.position,
        p.fkDepartment  AS idDepartamento,
        d.name          AS department,
        a.idUser,
        a.user,
        a.role
      FROM person p
      JOIN account a ON a.fkPerson = p.idPerson
      LEFT JOIN department d ON d.idDepartment = p.fkDepartment
      WHERE a.active = TRUE
      ORDER BY p.name
    `);

    res.json(filas);
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ error: "Error al consultar usuarios" });
  }
});

// ------------------------------------------------------------
// GET /api/usuarios/buscar?q=texto — busca por nombre o usuario
// ------------------------------------------------------------
router.get("/buscar", requiereRol("administrador"), async (req, res) => {
  const texto = (req.query.q || "").trim();

  if (!texto) {
    return res.json([]);
  }

  try {
    const [filas] = await pool.query(
      `SELECT
         a.idUser        AS id,
         a.user          AS usuario,
         a.role          AS rol,
         p.idPerson,
         p.name          AS nombre,
         p.noEmployee    AS numeroEmpleado,
         p.position      AS puesto,
         p.fkDepartment  AS idDepartamento,
         d.name          AS departamento
       FROM person p
       JOIN account a ON a.fkPerson = p.idPerson
       LEFT JOIN department d ON d.idDepartment = p.fkDepartment
       WHERE a.active = TRUE
         AND (p.name LIKE ? OR a.user LIKE ? OR p.noEmployee LIKE ?)
       ORDER BY p.name
       LIMIT 10`,
      [`%${texto}%`, `%${texto}%`, `%${texto}%`]
    );

    res.json(filas);
  } catch (error) {
    console.error("Error al buscar usuarios:", error);
    res.status(500).json({ error: "Error al buscar usuarios" });
  }
});

// ------------------------------------------------------------
// POST /api/usuarios — crea persona + cuenta
// ------------------------------------------------------------
router.post("/", requiereRol("administrador"), async (req, res) => {
  const {
    usuario,
    contrasena,
    nombre,
    numeroEmpleado,
    puesto,
    idDepartamento,
    tipo,
  } = req.body;

  // Validación: el servidor nunca confía en el frontend.
  if (
    !usuario?.trim() ||
    !contrasena?.trim() ||
    !nombre?.trim() ||
    !puesto?.trim() ||
    !idDepartamento ||
    !tipo?.trim()
  ) {
    return res.status(400).json({
      error: "Usuario, contraseña, nombre, puesto, departamento y tipo son obligatorios.",
    });
  }

  const rol = ROLES[tipo];
  if (!rol) {
    return res.status(400).json({ error: "El tipo de usuario no es válido." });
  }

  const conexion = await pool.getConnection();

  try {
    // El departamento debe existir y estar activo.
    const [departamentos] = await conexion.query(
      `SELECT idDepartment FROM department
       WHERE idDepartment = ? AND active = TRUE`,
      [idDepartamento]
    );

    if (departamentos.length === 0) {
      return res
        .status(400)
        .json({ error: "El departamento seleccionado no existe." });
    }

    await conexion.beginTransaction();

    const [resultadoPersona] = await conexion.query(
      `INSERT INTO person (name, noEmployee, position, fkDepartment)
       VALUES (?, ?, ?, ?)`,
      [
        nombre.trim(),
        limpiarNumero(numeroEmpleado),
        puesto.trim(),
        idDepartamento,
      ]
    );

    const idPerson = resultadoPersona.insertId;

    const [resultadoCuenta] = await conexion.query(
      `INSERT INTO account (user, password, role, fkPerson)
       VALUES (?, ?, ?, ?)`,
      [usuario.trim(), contrasena, rol, idPerson]
    );

    await conexion.commit();

    res.status(201).json({
      idPerson,
      idUser: resultadoCuenta.insertId,
      mensaje: "Usuario creado correctamente.",
    });
  } catch (error) {
    await conexion.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      if (error.message.includes("uq_account_user")) {
        return res.status(409).json({ error: "Ese nombre de usuario ya existe." });
      }
      if (error.message.includes("uq_person_noEmployee")) {
        return res.status(409).json({ error: "Ese número de empleado ya existe." });
      }
      return res.status(409).json({ error: "El registro ya existe." });
    }

    console.error("Error al crear usuario:", error);
    res.status(500).json({ error: "Error al crear el usuario." });
  } finally {
    conexion.release();
  }
});

// ------------------------------------------------------------
// PUT /api/usuarios/:id — actualiza persona + cuenta
// La contraseña solo se cambia si viene con contenido.
// ------------------------------------------------------------
router.put("/:id", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;
  const {
    usuario,
    contrasena,
    nombre,
    numeroEmpleado,
    puesto,
    idDepartamento,
    tipo,
  } = req.body;

  if (
    !usuario?.trim() ||
    !nombre?.trim() ||
    !puesto?.trim() ||
    !idDepartamento ||
    !tipo?.trim()
  ) {
    return res.status(400).json({
      error:
        "Usuario, nombre, puesto, departamento y tipo son obligatorios. La contraseña puede quedar vacía.",
    });
  }

  const rol = ROLES[tipo];
  if (!rol) {
    return res.status(400).json({ error: "El tipo de usuario no es válido." });
  }

  const conexion = await pool.getConnection();

  try {
    const [departamentos] = await conexion.query(
      `SELECT idDepartment FROM department
       WHERE idDepartment = ? AND active = TRUE`,
      [idDepartamento]
    );

    if (departamentos.length === 0) {
      return res
        .status(400)
        .json({ error: "El departamento seleccionado no existe." });
    }

    await conexion.beginTransaction();

    const [cuentas] = await conexion.query(
      `SELECT fkPerson FROM account WHERE idUser = ?`,
      [id]
    );

    if (cuentas.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: "El usuario no existe." });
    }

    const idPerson = cuentas[0].fkPerson;

    await conexion.query(
      `UPDATE person
       SET name = ?, noEmployee = ?, position = ?, fkDepartment = ?
       WHERE idPerson = ?`,
      [
        nombre.trim(),
        limpiarNumero(numeroEmpleado),
        puesto.trim(),
        idDepartamento,
        idPerson,
      ]
    );

    // Si el campo de contraseña viene vacío, se conserva la actual.
    if (contrasena?.trim()) {
      await conexion.query(
        `UPDATE account SET user = ?, role = ?, password = ? WHERE idUser = ?`,
        [usuario.trim(), rol, contrasena, id]
      );
    } else {
      await conexion.query(
        `UPDATE account SET user = ?, role = ? WHERE idUser = ?`,
        [usuario.trim(), rol, id]
      );
    }

    await conexion.commit();
    res.json({ mensaje: "Usuario actualizado correctamente." });
  } catch (error) {
    await conexion.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      if (error.message.includes("uq_account_user")) {
        return res.status(409).json({ error: "Ese nombre de usuario ya existe." });
      }
      if (error.message.includes("uq_person_noEmployee")) {
        return res.status(409).json({ error: "Ese número de empleado ya existe." });
      }
      return res.status(409).json({ error: "El registro ya existe." });
    }

    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ error: "Error al actualizar el usuario." });
  } finally {
    conexion.release();
  }
});

// ------------------------------------------------------------
// DELETE /api/usuarios/:id — baja lógica (active = FALSE)
// No se borra el registro para conservar el historial.
// ------------------------------------------------------------
router.delete("/:id", requiereRol("administrador"), async (req, res) => {
  const { id } = req.params;

  try {
    const [resultado] = await pool.query(
      `UPDATE account SET active = FALSE WHERE idUser = ?`,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "El usuario no existe." });
    }

    res.json({ mensaje: "Usuario eliminado correctamente." });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ error: "Error al eliminar el usuario." });
  }
});

export default router;
