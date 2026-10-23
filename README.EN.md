# Starcrypt

[Versión en español](./README.md)

Person-to-person marketplace: catalog, buyer and seller accounts, and fiat checkout. Product payments go through Mercado Pago. Crypto code exists in the repository; it is not the main path.

| | |
| --- | --- |
| Autor | [Fravelz](https://github.com/FraVelz) |
| Licencia | This repository does not include a license file. |
| Sitio | https://starcrypt-uvz1.vercel.app |

## Stack

- Next.js, React, TypeScript, Tailwind CSS
- Firebase (Auth and Firestore)
- Mercado Pago
- pnpm

## Base layout

Repository skeleton. Inner files change; these pieces stay.

```text
src/
  app/          routes
  components/   shared UI
  features/     product areas
  lib/          data and payments
docs/           decisions and operations
```

## Run

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```
