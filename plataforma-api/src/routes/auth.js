import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// ------------------------------------------------------------
// POST /api/auth/login
// ------------------------------------------------------------
router.post("/login", async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario?.trim() || !password?.trim()) {
    return res
      .status(400)
      .json({ error: "Usuario y contraseña son obligatorios." });
  }

  try {
    const [filas] = await pool.query(
      `SELECT
         a.idUser, a.user, a.password, a.role, a.active,
         p.idPerson, p.name, p.position,
         d.name AS department
       FROM account a
       JOIN person p ON p.idPerson = a.fkPerson
       LEFT JOIN department d ON d.idDepartment = p.fkDepartment
       WHERE a.user = ?`,
      [usuario.trim()]
    );

    // Mismo mensaje si el usuario no existe o si la contraseña falla.
    // Distinguirlos permitiría averiguar qué usuarios existen.
    const credencialesInvalidas = () =>
      res.status(401).json({ error: "Usuario o contraseña incorrectos." });

    if (filas.length === 0) {
      return credencialesInvalidas();
    }

    const cuenta = filas[0];

    if (!cuenta.active) {
      return res
        .status(403)
        .json({ error: "Esta cuenta está desactivada. Contacte a RH." });
    }

    if (cuenta.password !== password) {
      return credencialesInvalidas();
    }

    // La contraseña nunca se devuelve al frontend.
    res.json({
      idUser: cuenta.idUser,
      idPerson: cuenta.idPerson,
      usuario: cuenta.user,
      nombre: cuenta.name,
      puesto: cuenta.position,
      departamento: cuenta.department,
      rol: cuenta.role,
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: "Error al iniciar sesión." });
  }
});

export default router;