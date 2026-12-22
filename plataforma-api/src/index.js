import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { probarConexion } from "./db.js";
import usuariosRouter from "./routes/usuarios.js";
import supervisionRouter from "./routes/supervision.js";
import authRouter from "./routes/auth.js";
import reportesRouter from "./routes/reportes.js";
import gestionReportesRouter from "./routes/gestionReportes.js";
import periodosRouter from "./routes/periodos.js";
import exportarRouter from "./routes/exportar.js";
import adminReportesRouter from "./routes/adminReportes.js";
import organigramaRouter from "./routes/organigrama.js";
import departamentosRouter from "./routes/departamentos.js";

dotenv.config();

const app = express();

// Permite que el navegador acepte respuestas desde otro puerto.
app.use(cors());

// Permite leer JSON en el cuerpo de las peticiones.
app.use(express.json());

// Endpoint de prueba: confirma que el servidor responde.
app.get("/api/ping", (req, res) => {
  res.json({ mensaje: "La API está viva" });
});

// Rutas del módulo de usuarios.
app.use("/api/usuarios", usuariosRouter);
app.use("/api/supervision", supervisionRouter);
app.use("/api/auth", authRouter);
app.use("/api/reportes", reportesRouter);
app.use("/api/gestion-reportes", gestionReportesRouter);
app.use("/api/periodos", periodosRouter);
app.use("/api/exportar", exportarRouter);
app.use("/api/admin-reportes", adminReportesRouter);
app.use("/api/organigrama", organigramaRouter);
app.use("/api/departamentos", departamentosRouter); 

const PORT = process.env.PORT || 3000;

await probarConexion();

app.listen(PORT, () => {
  console.log(`🚀 API corriendo en http://localhost:${PORT}`);
});