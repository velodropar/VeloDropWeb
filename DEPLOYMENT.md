# Publicación de VeloDrop

VeloDrop Web es una aplicación **Next.js 15 con rutas de servidor**. No debe publicarse como GitHub Pages, sitio estático ni como el README del repositorio. El hosting de producción previsto es Vercel.

## Crear el proyecto en Vercel

1. Ingresar a Vercel y elegir **Add New → Project**.
2. Importar el repositorio `velodropar/VeloDropWeb`.
3. Seleccionar la rama `main`.
4. Framework preset: **Next.js**. Root Directory: `./`.
5. Build Command: `npm run build`. Install Command: `npm install`. Output Directory: dejar el valor predeterminado de Next.js.
6. Configurar en Production:
   - `API_INTERNAL_BASE_URL`: URL HTTPS del backend, terminada en `/api/v1`.
   - `NEXT_PUBLIC_API_BASE_URL`: URL HTTPS de la API, terminada en `/api/v1`, solo si el navegador necesita consumirla directamente.
7. Publicar y comprobar primero el dominio temporal `*.vercel.app`.
8. En **Settings → Domains**, agregar `velodrop.dev.ar` y seguir exactamente los registros DNS que Vercel muestre.
9. En el proveedor DNS, reemplazar únicamente los registros web antiguos que apunten a GitHub Pages por los registros indicados por Vercel. No eliminar registros de correo (MX, SPF, DKIM o DMARC).
10. Esperar la validación DNS y TLS de Vercel. Verificar la portada y `/ingresar`.

## Importante: GitHub Pages

Si GitHub Pages está habilitado para este repositorio, deshabilitarlo en **Repository → Settings → Pages** cuando Vercel esté listo. GitHub Pages publica contenido estático y puede mostrar el README en el dominio; no ejecuta el servidor Next.js ni sus Route Handlers. El archivo `CNAME` del repositorio no configura Vercel ni realiza por sí mismo el cambio de DNS.

## Backend

El frontend no funcionará de punta a punta hasta que la API esté desplegada con HTTPS, PostgreSQL y sus migraciones aplicadas. Configurar en el backend:

- `NODE_ENV=production`
- `WEB_ORIGIN=https://velodrop.dev.ar`
- `TRUST_PROXY=true`
- `DATABASE_URL` y `JWT_SECRET` como secretos del proveedor, nunca en Git.

No usar `localhost` en variables de producción. No copiar credenciales en issues, commits ni conversaciones.

## Verificación posterior

- La portada muestra el diseño de VeloDrop, no el README.
- Las rutas `/api/auth/login` y `/api/auth/register` responden desde Next.js.
- `/mi-cuenta` requiere una sesión válida.
- El health check del backend y la carga del catálogo funcionan.
- Se revisan los logs de Vercel y del backend antes de habilitar pagos reales.

La configuración `vercel.json` ya declara el framework Next.js y el comando de build. Este documento no implica que el proyecto esté desplegado: la conexión de Vercel, las variables secretas y los DNS deben configurarse en las cuentas correspondientes.
