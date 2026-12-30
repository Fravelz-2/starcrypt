---
name: "source-command-auditoria-web"
description: "Migrated source command `auditoria-web`"
---

# source-command-auditoria-web

Use this skill when the user asks to run the migrated source command `auditoria-web`.

## Command Template

# Auditoría web — SEO, accesibilidad, UX/UI y seguridad (`/auditoria-web`)

## Cuándo ejecutar

- El usuario invoca **`/auditoria-web`** o pide una auditoría enfocada en **SEO**, **accesibilidad (a11y)**,
  **experiencia UI/UX** o **seguridad** de Starcrypt.
- Complementa **`/problems-search`** (auditoría global de build, arquitectura, CI, etc.); este comando **no** sustituye
  esa revisión amplia, sino que profundiza en calidad percibida por usuarios, buscadores y superficie de ataque.
- **No** implica corregir nada salvo petición explícita posterior; primero **inventariar, evidenciar y priorizar**.

## Alcance del proyecto

Aplica al repo **`starcrypt`** (raíz del workspace). App Next.js 16 en `src/app/` con tres shells de ruta:

| Grupo de rutas     | Shell / layout                          | Audiencia        |
| ------------------ | --------------------------------------- | ---------------- |
| `(marketplace)/`   | `BuyerShell` — header, footer, `<main>` | Compradores      |
| `(seller-center)/` | `SellerShell`                           | Vendedores       |
| `(admin)/`         | `AdminShell`                            | Operadores admin |

Stack relevante para la auditoría: **Firebase** (auth, Firestore, Storage), **Mercado Pago** (fiat LATAM),
**wagmi/viem** (wallets crypto), **escrow** y panel admin.

## Objetivo

Entregar un informe **accionable** en cuatro ejes, ordenado por **prioridad** (P0→P3) e **impacto en producción**:

1. **SEO** — indexación, metadata, enlaces, rendimiento percibido por crawlers.
2. **Accesibilidad** — WCAG 2.2 orientativo (teclado, foco, contraste, semántica, lectores de pantalla).
3. **UI/UX** — flujos críticos de marketplace (explorar → comprar → pagar), estados de carga/error, móvil/desktop.
4. **Seguridad** — headers, API routes, auth Firebase, pagos/webhooks, secretos, Firestore/Storage rules, Web3.

## Qué debe hacer el asistente

1. **Comprobaciones automáticas** (sin saltar hooks ni alterar git config):
   - `pnpm run lint`
   - `pnpm run typecheck`
   - `pnpm run build` con `NEXT_PUBLIC_SITE_URL=https://starcrypt-fawn.vercel.app` (como en CI)
   - `pnpm audit` (CVE en dependencias; reportar solo hallazgos reales)
   - Opcional si aporta valor: `pnpm run format:check`, `pnpm run react:doctor`, `pnpm run lighthouse:local` (requiere `pnpm dev` en :3000)
2. **Revisión dirigida del código** según las checklists de cada eje (abajo).
3. **Evidencia obligatoria**: cada hallazgo cita archivo/ruta, línea aproximada o salida de comando. Hipótesis → marcar
   _posible_ y qué comprobaría (p. ej. contraste en runtime, Lighthouse manual).
4. **No inventar problemas** ni extrapolar CVE sin salida de `pnpm audit` o fuente verificable.
5. **No commitear ni pushear** salvo petición explícita.
6. **Respetar** `.cursor/rules/component-scope.mdc` al evaluar si un componente está mal ubicado (impacto UX/mantenibilidad, no SEO directo).

### Alcance opcional del usuario

Si el usuario indica **ruta**, **feature** o **página** (`@`, URL, «solo checkout», «solo admin»), acotar la revisión pero
mantener el formato del informe en las cuatro secciones (puede haber «Sin hallazgos» en un eje).

---

## Escala de prioridad

| Nivel  | Etiqueta | Criterio orientativo                                                                                        |
| ------ | -------- | ----------------------------------------------------------------------------------------------------------- |
| **P0** | Crítico  | XSS/inyección, secretos expuestos, API de pagos sin auth, escalada de privilegios admin, fraude en escrow.  |
| **P1** | Alto     | SEO roto en páginas públicas clave, a11y que impide comprar/vender, checkout roto, flash de datos privados. |
| **P2** | Medio    | Metadata incompleta por ruta, foco/contraste débil, fricción UX notable, headers o validación mejorables.   |
| **P3** | Bajo     | Mejoras de copy SEO, micro-interacciones, nitpicks de a11y sin bloqueo, hardening opcional.                 |

---

## 1. SEO

### Global y configuración

- `src/app/layout.tsx` — `metadata`, `metadataBase`, `title.template`, `robots`, Open Graph, Twitter.
- `src/lib/site.ts` — `getSiteUrl()`, coherencia con `NEXT_PUBLIC_SITE_URL` y CI (`.github/workflows/ci.yml`).
- `src/app/robots.ts`, `src/app/sitemap.ts` — URLs canónicas, exclusión de rutas privadas (`/admin`, `/panel`, `/checkout`, `/cuenta`).
- `src/app/opengraph-image.png`, `twitter-image.png`, `icon.png`, `opengraph-image.alt.txt`.
- `next.config.ts` — `images.remotePatterns` (Unsplash, Dicebear, Firebase Storage).
- Variables documentadas en `README.md` o `.env.local` de referencia — `NEXT_PUBLIC_SITE_URL`, claves Firebase públicas, Mercado Pago.

### Páginas públicas (prioridad de revisión)

- Landing: `src/app/(marketplace)/page.tsx`, `src/features/home/HomePage.tsx`.
- Catálogo: `src/app/(marketplace)/explorar/page.tsx`, `src/features/listings/components/ExploreGrid.tsx`.
- Producto: `src/app/(marketplace)/producto/[slug]/page.tsx` — ¿`generateMetadata` por listing?
- Vendedor: `src/app/(marketplace)/vendedor/[slug]/page.tsx`.
- Seller landing: `src/app/(seller-center)/vendedores/page.tsx`, `src/features/seller/SellerLandingPage.tsx`.
- Datos dinámicos: `src/lib/marketplace/queries.ts`, `queries-cached.ts`, `category-catalog.ts`; catálogo en Firestore; categorías por defecto en `src/data/categories.ts`.
- Ausencia de `not-found.tsx` global — UX y metadata de 404.

### Checklist SEO

- [ ] Una sola `<h1>` semántico por página pública; jerarquía `h2`–`h6` coherente.
- [ ] `title` y `description` únicos por ruta indexable (`/producto/[slug]`, `/vendedor/[slug]`); no solo metadata global en `layout.tsx`.
- [ ] `canonical` / URLs absolutas vía `metadataBase` + `getSiteUrl()`.
- [ ] Open Graph: `og:title`, `og:description`, `og:image` (1200×630), `locale: es_ES`.
- [ ] `robots` correcto: **noindex** en `/admin`, `/panel`, `/checkout`, `/cuenta` y APIs; **index** en landing, explorar, producto, vendedor.
- [ ] Sitemap incluye solo rutas públicas estables; sin `/panel`, `/checkout`, `/cuenta` ni rutas de sesión.
- [ ] Enlaces internos desde landing y footer hacia `/explorar`, `/vender`, `/vendedores`; sin `href="#"` vacíos en CTAs principales.
- [ ] `alt` en imágenes de producto (`next/image`); decorativas con `alt=""`.
- [ ] JSON-LD (`Product`, `Organization`) — valorar P2–P3 si no existe patrón en repo.
- [ ] Core Web Vitals indirectos: `next/image`, fuente Inter con `display: swap`, `@vercel/analytics` no bloqueante,
      view transitions (`next.config.ts` experimental) sin degradar LCP.

---

## 2. Accesibilidad (a11y)

### Áreas críticas

- Auth: `src/features/auth/AuthButton.tsx`, `src/contexts/auth-context.tsx`, modal/login en home.
- Roles: `src/features/auth/RoleGate.tsx`, `src/app/(marketplace)/cuenta/preferencias/page.tsx`.
- Marketplace: `src/components/layout/Header.tsx`, `BuyerHeader.tsx`, `BuyerFooter.tsx`, búsqueda y carrito.
- Checkout: `src/features/checkout/FiatCheckoutForm.tsx`, `CryptoCheckoutForm.tsx`, tabs fiat/crypto.
- Vendedor: `src/features/listings/components/VenderForm.tsx`, `src/app/(seller-center)/panel/`.
- Wallet: `src/features/wallet/WalletConnectButton.tsx`, `src/components/providers/web3-provider.tsx`.
- Admin: `src/components/layout/AdminShell.tsx`, tablas en `src/features/admin/`.
- UI base: `src/components/ui/` (dialog, tabs, select, button) — foco, labels, modales Radix.
- Tema: `src/components/providers/theme-provider.tsx`, `ThemeToggle`, contraste tema Binance (dark/light).

### Checklist a11y

- [ ] Navegación completa por **teclado** (Tab, Shift+Tab, Enter, Escape en modales/dialogs).
- [ ] **Foco visible** (`focus-visible:ring-*` en `button.tsx`, `input.tsx`, `dialog.tsx`); sin `outline: none` sin reemplazo.
- [ ] Controles icon-only con `aria-label` (carrito, wallet, theme toggle).
- [ ] Formularios (`VenderForm`, checkout, preferencias): `<Label>` asociado, `aria-invalid`, errores con `aria-describedby`.
- [ ] Modales/dialogs Radix: trap de foco, cierre con Escape, título accesible.
- [ ] Botones vs enlaces: `<button>` para acciones (añadir al carrito), `<a href>` para navegación.
- [ ] Contraste texto/fondo (objetivo WCAG AA 4.5:1) — marcar _posible_ si no se midió (`sc-yellow` sobre fondos oscuros).
- [ ] `prefers-reduced-motion`: view transitions y animaciones CSS respetan la media query.
- [ ] Live regions para feedback de pago, escrow y toasts asíncronos.
- [ ] Landmark `<main>` en `BuyerShell`, `SellerShell`, `AdminShell`.
- [ ] Imágenes de listing informativas con `alt` descriptivo.
- [ ] Tabs de checkout (fiat/crypto): roles y estado activo anunciados correctamente.

---

## 3. UI/UX

### Flujos a evaluar (happy path + errores)

| Flujo           | Rutas / código principal                                         |
| --------------- | ---------------------------------------------------------------- |
| Primera visita  | `/` → explorar → producto → carrito                              |
| Compra fiat     | `/checkout` → Mercado Pago (LATAM) → confirmación                |
| Compra crypto   | `/checkout` → wallet connect → escrow → `confirm-deposit`        |
| Vender          | `/vender` → formulario → `/panel/publicaciones`                  |
| Panel vendedor  | `/panel`, ventas, cobros, payouts                                |
| Cuenta          | `/cuenta`, comprador/vendedor/wallet, preferencias de rol        |
| Admin           | `/admin`, listings, orders, disputes, payouts, users             |
| Onboarding auth | login modal → `api/auth/session` → redirect `?next=` desde proxy |

### Checklist UX/UI

- [ ] **Jerarquía visual** clara: precio dual fiat/crypto, CTA «Comprar» / «Añadir al carrito» distinguibles.
- [ ] **Estados de carga** (skeleton/spinner) en fetchs Firebase y pagos; sin layout shift brusco.
- [ ] **Estados vacíos y error** — carrito vacío, listing no encontrado, pago fallido con CTA de recuperación.
- [ ] **Feedback** tras acciones (añadir al carrito, publicar, solicitar payout, conectar wallet).
- [ ] **Móvil**: tap targets ≥ 44px, sin overflow horizontal, nav usable en pantallas pequeñas.
- [ ] **Consistencia**: tokens Tailwind semánticos (`sc-*`), dark/light sin componentes rotos.
- [ ] **Copy** claro en español; errores de pago y escrow accionables (no solo «Error»).
- [ ] **Checkout**: tabs fiat/crypto comprensibles; montos y comisiones de plataforma visibles antes de pagar.
- [ ] **Escrow crypto**: estados (`EscrowStatusBadge`, `EscrowOrderActions`) entendibles para comprador y vendedor.
- [ ] **Sin Firebase vs producción**: banner y catálogo vacío sin backend (`MarketplaceUnavailableBanner`, `isFirebaseConfigured`); Mercado Pago y Blob con mensajes claros si faltan credenciales (`isMercadoPagoConfigured`).
- [ ] **Wallet**: flujo de conexión/desconexión sin perder contexto del carrito.
- [ ] View transitions (`listingImageTransition`) no bloquean interacción.

Opcional: `pnpm run react:doctor` — incorporar hallazgos relevantes a UX (prop drilling, componentes gigantes en checkout/admin)
solo si impactan bugs de UI o mantenibilidad percibida.

---

## 4. Seguridad

### Configuración y superficie

- `next.config.ts` — headers de seguridad (CSP, HSTS prod, X-Frame-Options, Referrer-Policy); hoy **no** hay `headers()` configurado → revisar como P2 mínimo.
- `src/proxy.ts` — rutas protegidas (`/panel`, `/cuenta`, `/checkout`, `/admin`, `/vender`), cookie `__session`, claim admin.
- Secretos: nunca `FIREBASE_SERVICE_ACCOUNT`, `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` en cliente.
- Cliente Firebase: `src/lib/firebase/config.ts`, `client.ts` — solo vars `NEXT_PUBLIC_*`.
- Servidor: `src/lib/firebase/admin.ts`, `server-auth.ts` — verificación de ID token y `requireAdmin`.
- Reglas servidor: `firestore.rules`, `storage.rules` — coherencia con mutaciones en `src/lib/marketplace/mutations.ts`.
- Dependencias: salida de `pnpm audit`.
- Web3: `src/lib/wagmi/config.ts` — cadenas permitidas, sin firmar transacciones arbitrarias desde la UI.

### API routes (`src/app/api/`)

Revisar cada handler: auth (`getRequestUser`, `requireAdmin`), validación Zod, métodos HTTP, fugas de información.

| Ruta                                         | Riesgos a comprobar                                             |
| -------------------------------------------- | --------------------------------------------------------------- |
| `api/auth/session`                           | Cookie `httpOnly`, `secure` en prod, token Firebase verificado  |
| `api/users/bootstrap`                        | Solo usuario autenticado; sin escalada de roles arbitraria      |
| `api/checkout/mercadopago/create-preference` | Auth, montos validados server-side, anti-manipulación de precio |
| `api/webhooks/mercadopago`                   | Verificación de origen/firma MP                                 |
| `api/escrow/confirm-deposit`                 | Solo partes de la orden; sin confirmar depósitos ajenos         |
| `api/payouts/request`                        | Solo vendedor dueño; límites y estado                           |
| `api/admin/*`                                | `requireAdmin` en todas; sin enumeración de usuarios sensible   |

### Auth, pagos y datos

- `(admin)/layout.tsx` + `AdminShell` — guard admin en cliente **y** en API (no confiar solo en proxy/cookie).
- Cookie de sesión almacena ID token — verificar expiración y refresh (`MAX_AGE` en `api/auth/session`).
- Firestore RLS: pagos y payouts con `allow write: if false` — mutaciones solo vía Admin SDK en API.
- Storage: uploads en `listings/{sellerId}/` — path traversal, tipos MIME y tamaño.
- CORS / CSRF en POST sensibles (`sameSite: lax` en cookie de sesión).
- Enlaces externos con `rel="noopener noreferrer"` cuando `target="_blank"`.

### Checklist seguridad

- [ ] Sin secretos en repo ni en `NEXT_PUBLIC_*` indebidos.
- [ ] Rutas API mutables exigen autenticación; admin exige claim `admin`.
- [ ] Validación Zod y límites en body de checkout y payouts.
- [ ] Webhooks verifican firma antes de actualizar órdenes/pagos.
- [ ] Errores 500 sin stack trace al cliente en producción (`handleApiError`).
- [ ] Firestore rules alineadas con flujos reales (órdenes, escrows, listings).
- [ ] Middleware + guards evitan flash de panel admin o datos de otro usuario.
- [ ] Manipulación de precio/cantidad en cliente no puede alterar el monto cobrado server-side.

Para revisión profunda de diff local: sugerir skill **`/review-security`** si el usuario lo pide después.

---

## Formato del informe (obligatorio)

Responder en **español**, con esta estructura:

```markdown
## Resumen ejecutivo

- Hallazgos por eje: SEO (n), A11y (n), UX (n), Seguridad (n).
- P0: … | P1: … | P2: … | P3: …
- 1–3 frases: qué atacar primero y por qué.

## SEO

### P0 / P1

- [ ] **Título** — ruta — impacto — fix sugerido (1 línea)

### P2 / P3

…

## Accesibilidad

### P0 / P1

…

### P2 / P3

…

## UI/UX

### P0 / P1

…

### P2 / P3

…

## Seguridad

### P0 / P1

…

### P2 / P3

…

## Comprobaciones ejecutadas

- `pnpm run lint` — OK / fallos
- `pnpm run typecheck` — OK / fallos
- `pnpm run build` — OK / fallos
- `pnpm audit` — OK / CVE listados
- (otros)

## Áreas sin hallazgos relevantes

- Breve lista opcional por eje.
```

### Reglas del informe

- Máximo **~20–30 ítems** con impacto real; agrupar nitpicks en un bullet por eje en P3.
- Si un eje está limpio, decirlo explícitamente.
- Separar **problema** de **recomendación**; la recomendación en la misma línea o sub-bullet corto.
- Priorizar hallazgos en **páginas públicas y flujos de conversión** (landing → producto → checkout → pago).

---

## Resumen para el agente

- Auditoría **focalizada** en SEO, a11y, UX/UI y seguridad del marketplace Starcrypt (fiat + crypto).
- Ejecutar lint, typecheck, build y `pnpm audit`; revisar rutas, APIs, rules Firebase y flujos de pago con evidencia.
- Informe en cuatro secciones + prioridad P0→P3; **no** aplicar fixes masivos sin petición.
- Auditoría amplia (CI, arquitectura, deuda): derivar a **`/problems-search`**.
