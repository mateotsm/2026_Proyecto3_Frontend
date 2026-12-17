# TrainTrack – Frontend

Interfaz web de **TrainTrack**, un gestor de entrenamiento para gimnasios (Proyecto 3, Ingeniería y Calidad de Software, UTN FRVM). Los profesores planifican rutinas mensuales y los clientes registran sus series, su peso y su IMC desde el teléfono o la computadora.

- **Stack:** React 19, Vite, react-router-dom, lucide-react y CSS propio. Los gráficos de evolución son SVG propio, sin librerías.
- **Backend:** repositorio `2026_Proyecto3_Backend`, desplegado en https://two026-proyecto3-backend-fqga.onrender.com
- **Sitio en la nube:** sitio estático en Render: https://two026-proyecto3-frontend-6w2p.onrender.com

## Puesta en marcha local

1. Requisitos: Node.js 22 o superior y el backend en ejecución.
2. `npm install`
3. Copiar `.env.example` como `.env`. `VITE_API_URL` apunta al backend (por defecto `http://localhost:3000`).
4. `npm run dev` y abrir http://localhost:5173.

Otros comandos: `npm run build` (genera `dist/`), `npm run preview` y `npm run lint`.

## Variable de entorno

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL del backend, sin barra final. Vite la incorpora **al compilar**: si cambia, hay que volver a desplegar el sitio. |

## Pantallas

| Ruta | Rol | Contenido |
| --- | --- | --- |
| `/login`, `/registro` | Público | Ingreso y alta de clientes |
| `/` | Ambos | Resumen: el administrador ve clientes y ejercicios; el cliente ve su rutina, el entrenamiento de hoy, peso e IMC |
| `/personas` | ADMIN | Lista de clientes |
| `/ejercicios` | ADMIN | Alta, filtros y multimedia de cada ejercicio (archivo o enlace) |
| `/rutinas` | ADMIN | Alta e historial por cliente |
| `/asistencias` | ADMIN | Reporte de asistencias por cliente |
| `/entrenamiento` | CLIENTE | Rutina activa, registro de series y "Ver cómo se hace" con la imagen, GIF o video del ejercicio |
| `/progreso` | CLIENTE | Peso, IMC y progreso en ejercicios destacados |

La interfaz oculta las opciones según el rol, pero el permiso real lo valida siempre el backend.

## Características

- **Mobile-first:** se usa desde 360 px de ancho sin desplazamiento horizontal.
- **Modo claro y oscuro:** botón en la barra superior. Sigue la preferencia del sistema la primera vez y luego guarda la elección en el navegador (`traintrack.theme`).
- **Multimedia de ejercicios:** el administrador sube un archivo (jpg, png, gif, webp, mp4 o webm, hasta 20 MB) o pega un enlace https o de YouTube.

## Estructura

```
src/
  api/client.js      cliente HTTP único: agrega el token y cierra sesión ante un 401
  layouts/           estructura de la aplicación (barra lateral y superior)
  pages/             una pantalla por ruta
  components/        piezas reutilizables (multimedia, series, gráficos)
  theme/             modo claro y oscuro
  styles/global.css  estilos y variables de diseño
  utils/             funciones auxiliares
```

## Despliegue en Render (sitio estático)

1. Crear un *Static Site* conectado a este repositorio (rama de entrega).
2. Build command: `npm install && npm run build`. Publish directory: `dist`.
3. Variable de entorno: `VITE_API_URL` con la URL del backend.
4. En *Redirects/Rewrites* agregar una regla **Rewrite** de `/*` a `/index.html`. Sin ella, recargar una ruta como `/login` da error 404.
5. En el backend, definir `FRONTEND_URL` con la URL de este sitio (sin barra final); si no, el navegador bloquea las peticiones por CORS.

Si el backend está en el plan gratuito, la primera petición tras un rato sin uso puede tardar cerca de un minuto.

## Pruebas

El frontend no tiene pruebas automáticas; se verificó a mano en el navegador (escritorio y 360 px, modo claro y oscuro). Las pruebas del sistema están en el backend. `npm run lint` y `npm run build` deben terminar sin errores.
