# Publicación de VeloDrop Web

La aplicación principal es Next.js 15 y utiliza rutas de servidor, autenticación con cookies HttpOnly y un backend NestJS. No puede ejecutarse como un sitio estático en GitHub Pages.

## Estado actual

- No se configura ni se contrata un hosting nuevo desde este repositorio.
- Los workflows de GitHub Pages y Vercel quedan disponibles solo mediante ejecución manual (`workflow_dispatch`); los pushes a `main` no publican automáticamente.
- La publicación de GitHub Pages que ya exista es una portada estática basada en `index.html`; no representa la aplicación Next.js completa.
- El workflow de Vercel requiere credenciales explícitas y no se ejecuta automáticamente.

## Si querés retirar también la publicación existente de GitHub Pages

1. Abrí el repositorio `velodropar/VeloDropWeb` en GitHub.
2. Entrá en **Settings → Pages**.
3. En **Build and deployment**, deshabilitá GitHub Pages o quitá la configuración de publicación.
4. Revisá por separado el dominio personalizado en **Custom domain** y sus registros DNS antes de cambiarlos.

No compartas tokens, contraseñas ni secretos en el chat ni los guardes en el repositorio.

## Requisitos para una futura puesta en producción

Para habilitar la aplicación completa se necesitará, cuando lo decidas, un entorno compatible con Next.js, un backend NestJS con PostgreSQL y URLs HTTPS. Las variables y dominios deberán configurarse en los paneles correspondientes; este repositorio no las crea ni las inventa.
