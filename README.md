# Starcrypt

[English version](./README.EN.md)

Marketplace entre personas: catálogo, cuentas de comprador y vendedor, y cobro en fiat. El dinero del producto pasa por Mercado Pago. Hay código de cripto en el repositorio; no es el camino de uso principal.

| | |
| --- | --- |
| Autor | [Fravelz](https://github.com/FraVelz) |
| Licencia | No hay archivo de licencia en el repositorio. |
| Sitio | https://starcrypt-uvz1.vercel.app |

## Tecnologías

- Next.js, React, TypeScript, Tailwind CSS
- Firebase (Auth y Firestore)
- Mercado Pago
- pnpm

## Estructura base

Esqueleto del repositorio. El contenido interno cambia; estas piezas se mantienen.

```text
src/
  app/          rutas
  components/   interfaz compartida
  features/     áreas del producto
  lib/          acceso a datos y pagos
docs/           decisiones y operación
```

## Puesta en marcha

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```
