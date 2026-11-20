---
name: "source-command-update-docs"
description: "Migrated source command `update-docs`"
---

# source-command-update-docs

Use this skill when the user asks to run the migrated source command `update-docs`.

## Command Template

# Actualizar documentación (README y Markdown del repo)

Usar cuando el usuario invoque **`/update-docs`**, adjunte `.cursor/commands/update-docs.md` o mencione esta
instrucción, con uno o más archivos Markdown (`@`).

## Modos

- **Por defecto / `@` archivos:** ortografía + sync del par bilingüe (según idioma fuente).
- **`sync-en` / "sincronizar a inglés":** tomar `README.md` (y docs ES si aplica) como
  **fuente** y **actualizar o crear** el espejo EN (`README.EN.md` / `README.en.md`). No
  reescribir el ES salvo typos. En el EN, la cabecera debe incluir:
  `This document is in English. [Versión en español](./README.md)`.

## Objetivo

1. **Revisar ortografía y redacción** del archivo fuente (español) y **aplicar correcciones en el mismo archivo**.
2. **Alinear el contenido factual** con el estado actual del repo: rutas, scripts, stack, catálogo Firestore, SEO, etc.

## Alcance en Starcrypt

Este repo mantiene documentación principalmente en **`README.md`** (sin árbol `docs/es` ni i18n por JSON).

Si el usuario adjunta otro `.md` (p. ej. bajo `.cursor/commands/`), corregir ortografía y alinear hechos; **no inventar**
pares bilingües que no existan.

## Pasos para el agente

1. **Leer** los archivos `@` indicados.
2. **Corregir** ortografía, tildes, puntuación y redacción breve sin cambiar alcance técnico.
3. **Contrastar con el código**:
   - `package.json` — scripts, dependencias, gestor `pnpm`
   - `src/app/` — rutas reales del marketplace
   - `src/data/` — categorías por defecto, monedas fiat/crypto (el catálogo de listings y vendedores está en Firestore)
   - `src/lib/marketplace/queries.ts` — lectura del catálogo y fallback de categorías
   - `src/lib/site.ts` — `NEXT_PUBLIC_SITE_URL`
   - Assets SEO: `opengraph-image.png`, `icon.png`, `sitemap.ts`, `robots.ts`
4. **Actualizar** tablas, listas de rutas y comandos si están desactualizados.
5. **Resumen final** al usuario: archivos tocados y cambios factuales aplicados.

## Restricciones

- No eliminar secciones enteras salvo petición explícita.
- No añadir narrativa nueva más allá de alinear hechos del repo.
- Respuesta al usuario en **español** si no indica otro idioma.
- **No commitear** salvo petición explícita (`/auto-commit`).
