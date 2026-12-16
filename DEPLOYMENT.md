# Publicación de VeloDrop Web

La aplicación principal es Next.js 15 y utiliza rutas de servidor, autenticación con cookies HttpOnly y un backend NestJS. No puede ejecutarse como un sitio estático en GitHub Pages.

## Estado actual

- No se configura ni se contrata un hosting nuevo desde este repositorio.
- GitHub Pages publica automáticamente la portada estática cuando cambia `index.html` o `CNAME` en `main`. El artefacto contiene únicamente esos archivos públicos.
- La portada de GitHub Pages no representa la aplicación Next.js completa: no ejecuta rutas de servidor, autenticación, API ni el panel administrativo.
- Vercel intenta desplegar la aplicación Next.js automáticamente en cada push a `main`, y también permite ejecución manual. Requiere el secreto `VERCEL_TOKEN` y las variables `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`.

## Si querés retirar también la publicación existente de GitHub Pages

1. Abrí el repositorio `velodropar/VeloDropWeb` en GitHub.
2. Entrá en **Settings → Pages**.
3. En **Build and deployment**, deshabilitá GitHub Pages o quitá la configuración de publicación.
4. Revisá por separado el dominio personalizado en **Custom domain** y sus registros DNS antes de cambiarlos.

No compartas tokens, contraseñas ni secretos en el chat ni los guardes en el repositorio.

## Requisitos para una futura puesta en producción

Para habilitar la aplicación completa se necesita un proyecto Vercel conectado al repositorio y con las tres credenciales anteriores, además de un backend NestJS con PostgreSQL y URLs HTTPS. El dominio personalizado debe asignarse al proyecto Vercel y sus registros DNS deben apuntar al destino que Vercel indique. No mantengas simultáneamente el mismo dominio apuntando a GitHub Pages y Vercel: elegí un único destino de producción. Las variables de backend deben configurarse en el hosting correspondiente; este repositorio no las crea ni las inventa.
