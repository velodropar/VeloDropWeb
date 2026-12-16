# Publicación de VeloDrop Web

La aplicación es Next.js 15 con rutas de servidor y cookies HttpOnly. No es compatible con GitHub Pages como sitio estático; debe ejecutarse en un hosting que soporte Next.js server-side, como Vercel.

## Configuración inicial de Vercel

1. Crear un proyecto en Vercel e importar el repositorio `velodropar/VeloDropWeb`.
2. Seleccionar la rama de producción `main` y el framework Next.js.
3. En el proyecto Vercel, configurar estas variables para Production:
   - `NEXT_PUBLIC_API_BASE_URL`: URL HTTPS pública del backend, terminada en `/api/v1`.
   - `API_INTERNAL_BASE_URL`: URL HTTPS del backend accesible desde el servidor Vercel, terminada en `/api/v1`.
4. Agregar `velodrop.dev.ar` y `www.velodrop.dev.ar` en Vercel > Settings > Domains. Seguir exactamente los registros DNS que Vercel indique para el dominio.
5. En GitHub > Settings > Secrets and variables > Actions, agregar:
   - Secret `VERCEL_TOKEN`.
   - Variable `VERCEL_ORG_ID`.
   - Variable `VERCEL_PROJECT_ID`.
6. Cada push a `main` publicará automáticamente la aplicación. Hasta configurar los tres valores, el workflow avisará que el deploy está pendiente.

## Importante

- No apuntar el dominio a GitHub Pages. GitHub Pages no ejecuta el servidor Next.js ni las rutas de autenticación.
- No borrar ni cambiar los registros DNS hasta tener los valores exactos que Vercel proporciona.
- El backend debe estar desplegado con PostgreSQL y HTTPS para habilitar catálogo, registro e inicio de sesión. La portada puede renderizarse aunque la API todavía no esté configurada; el catálogo quedará vacío.
- Nunca guardar tokens ni credenciales en el repositorio.
