# Checklist QA responsive — Starcrypt

Verificar cada ruta en **320px**, **375px**, **768px**, **1024px** y **1280px+**.

## Criterios globales

- [ ] Sin scroll horizontal involuntario
- [ ] Navegación del header accesible (links visibles o en menú hamburguesa)
- [ ] Touch targets principales ≥ 44px
- [ ] Modales con margen lateral (no pegados al borde)
- [ ] Formularios usables (inputs full-width en móvil)

## Marketplace

| Ruta                    | 320 | 375 | 768 | 1024 | 1280+ |
| ----------------------- | --- | --- | --- | ---- | ----- |
| `/`                     |     |     |     |      |       |
| `/explorar`             |     |     |     |      |       |
| `/producto/[slug]`      |     |     |     |      |       |
| `/vendedor/[slug]`      |     |     |     |      |       |
| `/carrito`              |     |     |     |      |       |
| `/checkout`             |     |     |     |      |       |
| `/cuenta`               |     |     |     |      |       |
| `/cuenta/comprador`     |     |     |     |      |       |
| `/cuenta/vendedor`      |     |     |     |      |       |
| `/cuenta/preferencias`  |     |     |     |      |       |
| `/cuenta/wallet`        |     |     |     |      |       |
| `/cuenta/disputas/[id]` |     |     |     |      |       |
| `/terminos`             |     |     |     |      |       |
| `/soporte`              |     |     |     |      |       |

## Centro de vendedores

| Ruta                               | 320 | 375 | 768 | 1024 | 1280+ |
| ---------------------------------- | --- | --- | --- | ---- | ----- |
| `/vendedores`                      |     |     |     |      |       |
| `/vender`                          |     |     |     |      |       |
| `/panel`                           |     |     |     |      |       |
| `/panel/publicaciones`             |     |     |     |      |       |
| `/panel/publicaciones/[id]/editar` |     |     |     |      |       |
| `/panel/ventas`                    |     |     |     |      |       |
| `/panel/cobros`                    |     |     |     |      |       |

## Admin

| Ruta              | 320 | 375 | 768 | 1024 | 1280+ |
| ----------------- | --- | --- | --- | ---- | ----- |
| `/admin`          |     |     |     |      |       |
| `/admin/users`    |     |     |     |      |       |
| `/admin/roles`    |     |     |     |      |       |
| `/admin/sellers`  |     |     |     |      |       |
| `/admin/listings` |     |     |     |      |       |
| `/admin/orders`   |     |     |     |      |       |
| `/admin/disputes` |     |     |     |      |       |
| `/admin/payouts`  |     |     |     |      |       |
| `/admin/reports`  |     |     |     |      |       |

## Áreas de foco (post-implementación)

1. **BuyerHeader** — búsqueda oculta en `< sm`, icono lleva a `/explorar`
2. **SellerHeader** — menú hamburguesa `< lg` + fila Panel/Publicar
3. **DisputeDetailPage** — chat sin márgenes laterales en xs, compositor apilado
4. **Dialog** — `w-[calc(100%-2rem)]` en todos los modales
5. **VenderFormFields** — precios en 1 columna en móvil

## Herramientas

- Chrome DevTools → modo responsive
- `pnpm lighthouse:local` (opcional, con dev server en `:3000`)
