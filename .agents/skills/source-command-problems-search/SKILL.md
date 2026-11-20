---
name: "source-command-problems-search"
description: "Migrated source command `problems-search`"
---

# source-command-problems-search

Use this skill when the user asks to run the migrated source command `problems-search`.

## Command Template

# Auditoría global de problemas (`/problems-search`)

## Cuándo ejecutar

- El usuario invoca **`/problems-search`** o pide una **búsqueda / auditoría global** de problemas que puedan afectar la
  web.
- No implica corregir nada salvo que el usuario lo pida después; el objetivo primero es **inventariar y priorizar**.

## Objetivo

Recorrer el proyecto de forma **sistemática**, desde lo **más global y crítico** hasta lo **más local y menor impacto**,
y entregar un informe ordenado por **prioridad** (no por carpeta al azar).

Considerar siempre el **impacto en producción** (usuarios, SEO, seguridad, build/CI, rendimiento, accesibilidad) y la
**probabilidad** de que el problema ocurra en la web desplegada.

## Qué debe hacer el asistente

1. **Ejecutar comprobaciones automáticas** cuando sea posible (sin saltar hooks ni alterar git config):
   - `pnpm run lint`
   - `pnpm run typecheck`
   - `pnpm run build` con `NEXT_PUBLIC_SITE_URL` o `VERCEL_URL` apuntando al dominio de despliegue (p. ej. `https://starcrypt-uvz1.vercel.app`)
   - Opcional si aporta valor: `pnpm run format:check`, `pnpm react:doctor`
2. **Revisar el código y la configuración** según las áreas del apartado «Factores y prioridades» (abajo).
3. **No inventar problemas**: cada hallazgo debe citar archivo/ruta o salida de comando; si algo es hipótesis, marcarlo
   como _posible_ y qué comprobaría.
4. **Respetar reglas del repo** al evaluar estructura (p. ej. `.cursor/rules/component-scope.mdc`).
5. **No commitear ni pushear** salvo petición explícita del usuario.

## Factores y prioridades (de mayor a menor)

Usar esta escala en el informe:

| Nivel  | Etiqueta | Criterio orientativo                                                                                                          |
| ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **P0** | Crítico  | Rompe build, CI, despliegue, rutas principales, seguridad grave o pérdida de funcionalidad visible.                           |
| **P1** | Alto     | SEO/metadata roto, errores runtime probables, accesibilidad que bloquea uso, regresión clara de UX en flujos de compra/venta. |
| **P2** | Medio    | Lint/types, rendimiento notable, duplicación, incumplimiento de convenciones del repo, deuda que facilita bugs.               |
| **P3** | Bajo     | Estilo, nombres, docs desactualizadas, mejoras opcionales, nitpicks sin impacto inmediato en usuarios.                        |

### 1. Global e infraestructura (P0–P1)

- **Build y CI**: `.github/workflows/`, scripts en `package.json`, lockfile, `pnpm-workspace.yaml`.
- **Variables de entorno**: `NEXT_PUBLIC_SITE_URL` en build y `getSiteUrl()` en `src/lib/site.ts`.
- **Config Next**: `next.config.ts`, rutas bajo `src/app/`, `not-found`.
- **Secretos y env**: `.env` en git, valores hardcodeados sensibles.

### 2. Rutas, App Router y catálogo (P0–P1)

- Rutas: `/`, `/explorar`, `/producto/[slug]`, `/vendedor/[slug]`, `/vender`, `/carrito`, `/checkout`, `/cuenta`.
- Slugs de listings y sellers en **Firestore** coherentes con las páginas dinámicas (`src/lib/marketplace/queries.ts`).
- Categorías: merge Firestore + `src/data/categories.ts` (`category-catalog.ts`); aviso si Firebase no está configurado (`MarketplaceUnavailableBanner`).
- Imports rotos o referencias a assets inexistentes.
- Tipos en `src/types/marketplace.ts` alineados con mappers y documentos de Firestore.

### 3. SEO, metadata y URL pública (P1)

- `metadata` en `src/app/layout.tsx`, `metadataBase`, Open Graph, `opengraph-image.png`, `twitter-image.png`, `icon.png`.
- `src/app/sitemap.ts`, `src/app/robots.ts`.
- URLs absolutas correctas en producción.

### 4. Rendimiento y experiencia (P1–P2)

- Imágenes remotas (Unsplash, Dicebear) y `remotePatterns` en `next.config.ts`.
- Hidratación innecesaria (`"use client"` de más).
- Tema dark/light (`next-themes`) y flash de contenido.

### 5. Accesibilidad (P1–P2)

- Contraste del tema Binance, foco visible, teclado, `aria-*`, labels en formularios (`/vender`, `/checkout`).
- Iconos decorativos (`aria-hidden`) vs informativos.

### 6. UI, layout y arquitectura (P2)

- Componentes en `src/components/` que solo usa una feature (regla **component-scope**).
- Duplicación entre `features/` y `app/`.
- Estilos globales (`globals.css`) vs tokens del tema.

### 7. Calidad de código y mantenimiento (P2–P3)

- ESLint/TypeScript (vía lint, typecheck y build).
- Código muerto, exports sin uso, TODOs antiguos.
- `README.md` desactualizado respecto al código.

### 8. Detalle y pulido (P3)

- Prettier/formato, nombres de archivos, comentarios obsoletos, pequeñas mejoras de copy o UX sin riesgo.

## Formato del informe (obligatorio)

Responder en **español**, con esta estructura:

```markdown
## Resumen ejecutivo

- X críticos (P0), Y altos (P1), …
- 1–3 frases: qué duele más y qué conviene atacar primero.

## P0 — Crítico

- [ ] **Título breve** — archivo/ruta — impacto — sugerencia de fix (1 línea)

## P1 — Alto

…

## P2 — Medio

…

## P3 — Bajo

…

## Comprobaciones ejecutadas

- Lista de comandos corridos y si pasaron o fallaron.

## Sin hallazgos relevantes

- Áreas revisadas donde no se detectó nada (opcional, breve).
```

- Máximo **~15–25 ítems** con impacto real; agrupar nitpicks en un solo bullet en P3 si hay muchos.
- Si no hay P0/P1, decirlo explícitamente y destacar el siguiente paso recomendado (p. ej. solo P2 de estructura).

## Resumen para el agente

- Auditoría **de lo global a lo específico**, multi-factor, priorizada P0→P3.
- Evidencia con rutas y salidas de comandos; hipótesis marcadas como tales.
- Informe estructurado; **no** aplicar fixes masivos sin que el usuario lo pida.
