# Frontend – Gestor de entrenamiento (Proyecto 3)

React + Vite. Necesita el backend en ejecución.

## Puesta en marcha

1. `npm install`
2. Copiar `.env.example` como `.env` (cambiarlo solo si el backend no está en el puerto 3000).
3. `npm run dev` y abrir http://localhost:5173.

## Pantallas

| Ruta | Rol | Estado |
| --- | --- | --- |
| `/login`, `/registro` | Público | Funcionando |
| `/personas` | ADMIN | Lista de clientes |
| `/ejercicios` | ADMIN | Alta y filtros |
| `/rutinas` | ADMIN | Alta e historial por cliente |
| `/asistencias` | ADMIN | Reporte de asistencias por cliente |
| `/entrenamiento` | CLIENTE | Rutina activa y registro de series |
| `/progreso` | CLIENTE | Peso, IMC y progreso en destacados |
