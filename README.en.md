<p align="center">
  <a href="README.md">Español</a> · <a href="README.en.md">English</a>
</p>

<h1 align="center">Starcrypt</h1>

<p align="center">
  <img src="docs/assets/banner-youtube.png" alt="Gold Starcrypt banner on a dark background" width="100%">
</p>

<p align="center">A marketplace with panels, Mercado Pago, and assigned virtual money. Private repo.</p>

Deployed at [starcrypt-fawn.vercel.app](https://starcrypt-fawn.vercel.app). The structure is a real marketplace. Mercado Pago keys and identity verification are still missing. Virtual money is assigned, and orders, stock, and ledger entries change with state.

<p align="center">
  <a href="https://github.com/FraVelz/starcrypt/actions/workflows/ci.yml"><img src="https://github.com/FraVelz/starcrypt/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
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

## Features

- Catalog, accounts, panels, Mercado Pago, and assigned virtual money.
- CI in `ci.yml` and `pnpm test`.
- Real brand: gold `#f0b90b` and `#fcd535` on `#1e2329`.

> [!NOTE]
> It is still private. Live charges wait on Mercado Pago keys and identity verification. Virtual money covers that gap with backup data.

## Tech stack

- **Next.js and React** — the store.
- **Firebase** — accounts and data.
- **pnpm** — scripts, including `pnpm test`.

## Quick start

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

> [!IMPORTANT]
> Without `.env.local` startup has no environment keys. CI runs `ci.yml`.

## Usage

`pnpm test` and `pnpm test:rules` cover the app and the rules. The fiat checkout is the story you can tell.

> [!TIP]
> If you show it, cut the pitch down to the fiat payment. The crypto code does not help that sentence.

## Contributing

> [!CAUTION]
> There is no license. A private repo with no LICENSE is not ready to be shown as an open product.

Repository by [FraVelz](https://github.com/FraVelz). It is still private.

> [!WARNING]
> Do not commit `.env.local`. Mercado Pago and Firebase are configured outside git.

## License

This repository does not include a license file.
