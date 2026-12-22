export const OPCIONES_POR_ROL = {
  colaborador: [
    { label: "Mi evaluación", ruta: "/mi-reporte" },
  ],
  evaluador: [
    { label: "Mi evaluación", ruta: "/mi-reporte" },
    { label: "Evaluar colaboradores", ruta: "/evaluar" },
    { label: "Gestionar reportes", ruta: "/gestionar-reportes" },
  ],
  administrador: [
    { label: "Gestionar reportes", ruta: "/gestionar-reportes" },
    { label: "Gestionar usuarios", ruta: "/gestionar-usuarios" },
    { label: "Exportar", ruta: "/exportar" },
    { label: "Configuración", ruta: "/configuracion" },
  ],
};