import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// Un pool mantiene varias conexiones abiertas y las reutiliza.
// Es mejor que abrir y cerrar una conexión por cada consulta.
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verifica la conexión al arrancar, para fallar rápido y claro.
export async function probarConexion() {
  try {
    const conexion = await pool.getConnection();
    await conexion.ping();
    conexion.release();
    console.log("✅ Conectado a MySQL");
  } catch (error) {
    console.error("❌ Error al conectar con MySQL:", error.message);
    process.exit(1);
  }
}