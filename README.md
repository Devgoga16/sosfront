# sosfront · Plataforma de SOS Conductores

Frontend en React con dos áreas:

- **`/admin` · Panel del administrador:** lista de servicios con filtros por estado y búsqueda, crear y asignar servicios (con autocompletado por placa y aviso de cruce de horario), detalle con inspecciones, fotos, firma y acta PDF, y gestión de conductores.
- **`/conductor` · App del conductor (pensada para celular):** servicios del día, inspección de recojo y entrega (combustible, daños sobre el diagrama del auto, fotos con la cámara, lunas, observaciones) y conformidad del cliente con estrellas, recomendación, firma con el dedo y DNI.

**Stack:** React 19 · React Router · Vite.

## Puesta en marcha

```bash
npm install
npm run dev        # http://localhost:5173
```

Necesita el backend [`sosback`](../sosback) corriendo en el puerto 4000: en desarrollo, Vite redirige `/api` y `/uploads` a ese puerto.

Para producción, define `VITE_API_URL` con la URL pública de la API (ver `.env.example`) y ejecuta `npm run build`; el resultado queda en `dist/`.

## Despliegue en Vercel

1. Importa el repo en Vercel (detecta Vite; `vercel.json` ya configura el build y las rutas).
2. En *Settings → Environment Variables* agrega `VITE_API_URL` con la URL pública de la API (por ejemplo `https://api.tudominio.com`, sin `/` al final).
3. Vuelve a desplegar. En el backend, agrega el dominio de Vercel a `CORS_ORIGIN`.

## Estructura

```
src/
  App.jsx                 Rutas por rol (admin / conductor)
  lib/                    Cliente HTTP, sesión, formatos y hook de carga
  components/             Diagrama de daños, fotos, firma, estrellas, layouts
  pages/admin/            Servicios, nuevo/editar servicio, detalle, conductores
  pages/conductor/        Mis servicios, detalle, inspección, conformidad
  styles.css              Estilos con la identidad de SOS
```

## App Android (siguiente paso)

La app del conductor está hecha para envolverse como APK con Capacitor sin reescribirla: usa la cámara mediante `<input capture>`, la firma con eventos táctiles y una URL de API configurable con `VITE_API_URL`.
