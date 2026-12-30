<p align="center">
  <a href="README.md">Español</a> · <a href="README.en.md">English</a>
</p>

<h1 align="center">Starcrypt</h1>

<p align="center">
  <img src="docs/assets/banner-youtube.png" alt="Banner dorado de Starcrypt sobre fondo oscuro" width="100%">
</p>

<p align="center">Marketplace con paneles, Mercado Pago y dinero virtual asignado. Repo privado.</p>

Desplegado en [starcrypt-fawn.vercel.app](https://starcrypt-fawn.vercel.app). La estructura es de un marketplace real. Faltan las llaves de Mercado Pago y la verificación de identidad. El dinero virtual se asigna y pedidos, stock y movimientos cambian de estado.

<p align="center">
  <a href="https://github.com/FraVelz/starcrypt/actions/workflows/ci.yml"><img src="https://github.com/FraVelz/starcrypt/actions/workflows/ci.yml/badge.svg" alt="Estado de CI"></a>
</p>

<p align="center">
  <a href="https://skillicons.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,firebase,pnpm&theme=dark&perline=6">
      <source media="(prefers-color-scheme: light)" srcset="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,firebase,pnpm&theme=light&perline=6">
      <img alt="Next.js, React, TypeScript, Tailwind, Firebase, pnpm" src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,firebase,pnpm&perline=6">
    </picture>
  </a>
</p>

## Características

- Catálogo, cuentas, paneles, Mercado Pago y dinero virtual asignado.
- CI en `ci.yml` y `pnpm test`.
- Marca real: oro `#f0b90b` y `#fcd535` sobre `#1e2329`.

> [!NOTE]
> Sigue en privado. El cobro en vivo espera llaves de Mercado Pago y verificación de identidad. El dinero virtual cubre esa ausencia con datos de respaldo.

## Tecnologías

- **Next.js y React** — la tienda.
- **Firebase** — cuentas y datos.
- **pnpm** — scripts, incluido `pnpm test`.

## Inicio rápido

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

> [!IMPORTANT]
> Sin `.env.local` el arranque no tiene las claves del entorno. CI corre `ci.yml`.

## Uso

`pnpm test` y `pnpm test:rules` cubren la app y las reglas. El checkout de fiat es la historia que se puede contar.

> [!TIP]
> Si vas a mostrarlo, recorta el relato al pago en fiat. El código cripto no ayuda a esa frase.

## Contribuir

> [!CAUTION]
> No hay licencia. Un repo privado y sin LICENSE no está listo para enseñarse como producto abierto.

Repositorio de [FraVelz](https://github.com/FraVelz). Sigue siendo privado.

> [!WARNING]
> No subas `.env.local`. Mercado Pago y Firebase se configuran fuera de git.

## Licencia

Este repositorio no incluye un archivo de licencia.
