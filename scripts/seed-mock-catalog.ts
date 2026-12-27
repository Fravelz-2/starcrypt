/**
 * Carga vendedores y publicaciones ficticias en Firestore.
 *
 *   pnpm exec tsx scripts/seed-mock-catalog.ts
 *
 * Usa la sesión de `firebase login` del proyecto starcrypt-fb64b. Volver a ejecutarlo
 * reemplaza los mismos documentos (ids fijos `mock-`).
 */

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PROJECT_ID = "starcrypt-fb64b";

const FIREBASE_CLI_CLIENT_ID =
  "563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com";
const FIREBASE_CLI_CLIENT_SECRET = "j9iVZfS8kkCEFUPaAeJV0sAi";

type SellerSeed = {
  id: string;
  slug: string;
  name: string;
  avatarSeed: string;
  rating: number;
  reviewCount: number;
  salesCount: number;
  verified: boolean;
  bio: string;
};

type ListingSeed = {
  id: string;
  slug: string;
  title: string;
  description: string;
  images: string[];
  categoryId: string;
  sellerId: string;
  amountEur: number;
  stock: number;
  featured?: boolean;
  priceChange24h?: number;
};

function photo(id: string): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
}

function avatar(seed: string): string {
  return `https://api.dicebear.com/9.x/lorelei/png?seed=${encodeURIComponent(seed)}`;
}

const sellers: SellerSeed[] = [
  {
    id: "mock-taller-andino",
    slug: "taller-andino",
    name: "Camila Herrera",
    avatarSeed: "camila-herrera",
    rating: 4.8,
    reviewCount: 19,
    salesCount: 36,
    verified: true,
    bio: "Reviso electrónica usada en Medellín. Cada aparato sale probado y con fotos reales del estado.",
  },
  {
    id: "mock-atelier-luna",
    slug: "atelier-luna",
    name: "Luna Vargas",
    avatarSeed: "luna-vargas",
    rating: 4.6,
    reviewCount: 14,
    salesCount: 22,
    verified: true,
    bio: "Ropa y accesorios de segunda mano, elegidos uno a uno. Envío desde Bogotá.",
  },
  {
    id: "mock-pixel-dado",
    slug: "pixel-y-dado",
    name: "Mateo Ruiz",
    avatarSeed: "mateo-ruiz",
    rating: 4.9,
    reviewCount: 27,
    salesCount: 41,
    verified: true,
    bio: "Gaming y teclados. Describo desgaste, botones y lo que incluye la caja.",
  },
  {
    id: "mock-casa-oxido",
    slug: "casa-oxido",
    name: "Rosa Delgado",
    avatarSeed: "rosa-delgado",
    rating: 4.4,
    reviewCount: 9,
    salesCount: 15,
    verified: false,
    bio: "Cosas de casa que ya no uso: lámparas, plantas y bolsos. Recojo en Cali o envío.",
  },
  {
    id: "mock-tinta-viva",
    slug: "tinta-viva",
    name: "Iván Soler",
    avatarSeed: "ivan-soler",
    rating: 4.7,
    reviewCount: 11,
    salesCount: 18,
    verified: true,
    bio: "Láminas impresas y discos. Ediciones pequeñas, sin enmarcar salvo que lo diga el anuncio.",
  },
];

const listings: ListingSeed[] = [
  {
    id: "mock-audifonos-andinos",
    slug: "audifonos-inalambricos-usados",
    title: "Audífonos inalámbricos usados",
    description:
      "Audífonos negros con almohadillas suaves. La batería dura unas cuatro horas. Incluyen estuche y cable. Se ven marcas leves de uso en la diadema.",
    images: [photo("photo-1505740420928-5e560c06d30e")],
    categoryId: "cat-electronics",
    sellerId: "mock-taller-andino",
    amountEur: 42,
    stock: 2,
    featured: true,
    priceChange24h: 1.2,
  },
  {
    id: "mock-portatil-estudio",
    slug: "portatil-14-pulgadas-para-estudio",
    title: "Portátil de 14 pulgadas para estudio",
    description:
      "Portátil gris, pantalla sin píxeles muertos. Sirve para clase, navegador y documentos. El cargador original va incluido. La batería ya no llega a la jornada completa.",
    images: [photo("photo-1517336714731-489689fd1ca8")],
    categoryId: "cat-electronics",
    sellerId: "mock-taller-andino",
    amountEur: 390,
    stock: 1,
    featured: true,
  },
  {
    id: "mock-camara-compacta",
    slug: "camara-compacta-plateada",
    title: "Cámara compacta plateada",
    description:
      "Cámara de bolsillo con correa. El lente está limpio y el obturador responde. No incluye memoria. Ideal para quien quiere algo simple, sin objetivos intercambiables.",
    images: [photo("photo-1526170375885-4d8ecf77b99f")],
    categoryId: "cat-electronics",
    sellerId: "mock-taller-andino",
    amountEur: 165,
    stock: 1,
  },
  {
    id: "mock-zapatillas-urbanas",
    slug: "zapatillas-urbanas-rojas",
    title: "Zapatillas urbanas rojas",
    description:
      "Par en talla 38. Suela con uso normal de ciudad, sin agujeros. Se lavaron antes de la foto. No son nuevas: el color rojo ya está un poco más mate.",
    images: [photo("photo-1542291026-7eec264c27ff")],
    categoryId: "cat-fashion",
    sellerId: "mock-atelier-luna",
    amountEur: 48,
    stock: 1,
    featured: true,
    priceChange24h: -2.4,
  },
  {
    id: "mock-chaqueta-cuero",
    slug: "chaqueta-de-cuero-negra",
    title: "Chaqueta de cuero negra",
    description:
      "Chaqueta corta, forro interior entero. Hay un roce claro en el codo derecho, visible en la segunda foto. Talla M. Cierre funcional.",
    images: [
      photo("photo-1551028719-00167b16eac5"),
      photo("photo-1521223890158-f9f7c3d5d504"),
    ],
    categoryId: "cat-fashion",
    sellerId: "mock-atelier-luna",
    amountEur: 75,
    stock: 1,
  },
  {
    id: "mock-reloj-pulsera",
    slug: "reloj-de-pulsera-minimalista",
    title: "Reloj de pulsera minimalista",
    description:
      "Caja redonda y correa clara. El cristal no tiene grietas. Funciona con pila; la cambié este mes. No es sumergible.",
    images: [photo("photo-1523275335684-37898b6baf30")],
    categoryId: "cat-fashion",
    sellerId: "mock-atelier-luna",
    amountEur: 32,
    stock: 3,
  },
  {
    id: "mock-gafas-sol",
    slug: "gafas-de-sol-carey",
    title: "Gafas de sol carey",
    description:
      "Montura gruesa y lentes oscuros. Una patilla tiene un microarañazo que no se nota puesto. Van en funda blanda.",
    images: [photo("photo-1511499767150-a48a237f0083")],
    categoryId: "cat-fashion",
    sellerId: "mock-atelier-luna",
    amountEur: 18,
    stock: 2,
  },
  {
    id: "mock-control-inalambrico",
    slug: "control-inalambrico-negro",
    title: "Control inalámbrico negro",
    description:
      "Los sticks no tienen drift en la prueba que hice. Los gatillos responden. Falta la tapa de las pilas traseras, se sostiene igual con cinta del fabricante.",
    images: [photo("photo-1606144042614-b2417e99c4e3")],
    categoryId: "cat-gaming",
    sellerId: "mock-pixel-dado",
    amountEur: 26,
    stock: 2,
    featured: true,
  },
  {
    id: "mock-teclado-mecanico",
    slug: "teclado-mecanico-compacto",
    title: "Teclado mecánico compacto",
    description:
      "Teclado sin teclado numérico, switches con clic. Dos teclas de las flechas están más brillantes por el uso. Cable USB fijo.",
    images: [photo("photo-1511467687858-23d96c32e4ae")],
    categoryId: "cat-gaming",
    sellerId: "mock-pixel-dado",
    amountEur: 58,
    stock: 1,
    priceChange24h: 0.8,
  },
  {
    id: "mock-setup-escritorio",
    slug: "monitor-y-teclado-de-escritorio",
    title: "Rincón de escritorio con monitor",
    description:
      "Vendo el conjunto de la foto: monitor, teclado y mouse. El monitor enciende y no tiene líneas. El mouse es óptico básico. Recojo en persona si estás en la ciudad.",
    images: [photo("photo-1511512578047-dfb367046420")],
    categoryId: "cat-gaming",
    sellerId: "mock-pixel-dado",
    amountEur: 140,
    stock: 1,
  },
  {
    id: "mock-lampara-escritorio",
    slug: "lampara-de-escritorio-negra",
    title: "Lámpara de escritorio negra",
    description:
      "Brazo flexible y luz cálida. El interruptor hace un clic claro. Bombilla incluida. La base pesa lo suficiente para no volcarse.",
    images: [photo("photo-1507473885765-e6ed057f782c")],
    categoryId: "cat-other",
    sellerId: "mock-casa-oxido",
    amountEur: 16,
    stock: 4,
  },
  {
    id: "mock-planta-maceta",
    slug: "planta-de-interior-en-maceta",
    title: "Planta de interior en maceta",
    description:
      "Planta verde de hoja ancha, maceta de cerámica clara. La entrego regada. Mejor recogerla: el envío de maceta se rompe fácil.",
    images: [photo("photo-1485955900006-10f4d324d411")],
    categoryId: "cat-other",
    sellerId: "mock-casa-oxido",
    amountEur: 14,
    stock: 3,
  },
  {
    id: "mock-mochila-lona",
    slug: "mochila-de-lona-negra",
    title: "Mochila de lona negra",
    description:
      "Un compartimento principal y un bolsillo frontal. Las costuras están enteras. Cabe un portátil de 14 pulgadas. Olor a tela, no a humedad.",
    images: [photo("photo-1553062407-98eeb64c6a62")],
    categoryId: "cat-fashion",
    sellerId: "mock-casa-oxido",
    amountEur: 24,
    stock: 2,
  },
  {
    id: "mock-lamina-paisaje",
    slug: "lamina-impresa-de-paisaje",
    title: "Lámina impresa de paisaje",
    description:
      "Impresión en papel grueso, tamaño cercano a A3. Sin marco ni vidrio. Los colores de la foto son los de la lámina, sin filtro extra.",
    images: [photo("photo-1579783902614-a3fb3927b6a5")],
    categoryId: "cat-art",
    sellerId: "mock-tinta-viva",
    amountEur: 28,
    stock: 5,
    featured: true,
  },
  {
    id: "mock-vinilos",
    slug: "lote-de-vinilos-usados",
    title: "Lote de vinilos usados",
    description:
      "Seis discos de segunda. Las fundas tienen esquinas dobladas. Los surcos no saltan en el tocadiscos con el que los probé. El lote no se separa.",
    images: [photo("photo-1539375665275-f9de415ef9ac")],
    categoryId: "cat-collectibles",
    sellerId: "mock-tinta-viva",
    amountEur: 36,
    stock: 1,
    priceChange24h: -1.1,
  },
];

function readFirebaseCliTokens(): {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
} {
  const path = join(homedir(), ".config/configstore/firebase-tools.json");
  const raw = JSON.parse(readFileSync(path, "utf8")) as {
    tokens?: {
      access_token?: string;
      refresh_token?: string;
      expires_at?: number;
    };
  };
  const accessToken = raw.tokens?.access_token;
  const refreshToken = raw.tokens?.refresh_token;
  if (!accessToken || !refreshToken) {
    throw new Error("No hay sesión de Firebase CLI. Ejecuta firebase login.");
  }
  return {
    accessToken,
    refreshToken,
    expiresAt: raw.tokens?.expires_at ?? 0,
  };
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: FIREBASE_CLI_CLIENT_ID,
    client_secret: FIREBASE_CLI_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    throw new Error(`No se pudo renovar la sesión de Firebase (${response.status}).`);
  }
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) {
    throw new Error("La renovación de sesión no devolvió un token.");
  }
  return payload.access_token;
}

async function accessTokenFromCli(): Promise<string> {
  const tokens = readFirebaseCliTokens();
  if (tokens.expiresAt > Date.now() + 60_000) return tokens.accessToken;
  return refreshAccessToken(tokens.refreshToken);
}

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { arrayValue: { values: FirestoreValue[] } }
  | { mapValue: { fields: Record<string, FirestoreValue> } }
  | { nullValue: null };

function encodeValue(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map((item) => encodeValue(item)) } };
  }
  if (typeof value === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [key, nested] of Object.entries(value)) {
      fields[key] = encodeValue(nested);
    }
    return { mapValue: { fields } };
  }
  throw new Error("Tipo de dato no soportado al escribir Firestore.");
}

async function writeDocuments(
  accessToken: string,
  writes: { collection: string; id: string; data: Record<string, unknown> }[],
) {
  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:batchWrite`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        writes: writes.map((write) => ({
          update: {
            name: `projects/${PROJECT_ID}/databases/(default)/documents/${write.collection}/${write.id}`,
            fields: (encodeValue(write.data) as { mapValue: { fields: object } })
              .mapValue.fields,
          },
        })),
      }),
    },
  );
  if (!response.ok) {
    const detail = await response.text();
    const brief = detail.slice(0, 280).replace(/\s+/g, " ");
    throw new Error(`Firestore rechazó la escritura (${response.status}): ${brief}`);
  }
}

async function assertImagesExist() {
  const urls = [
    ...sellers.map((seller) => avatar(seller.avatarSeed)),
    ...listings.flatMap((listing) => listing.images),
  ];
  const failures: string[] = [];
  await Promise.all(
    urls.map(async (url) => {
      const response = await fetch(url, { method: "GET", redirect: "follow" });
      if (!response.ok) failures.push(`${response.status} ${url}`);
      await response.arrayBuffer();
    }),
  );
  if (failures.length > 0) {
    throw new Error(`Imágenes no disponibles:\n${failures.join("\n")}`);
  }
}

async function main() {
  await assertImagesExist();
  const accessToken = await accessTokenFromCli();
  const updatedAt = new Date().toISOString();

  await writeDocuments(accessToken, [
    ...sellers.map((seller) => ({
      collection: "sellers",
      id: seller.id,
      data: {
        id: seller.id,
        slug: seller.slug,
        name: seller.name,
        avatar: avatar(seller.avatarSeed),
        rating: seller.rating,
        reviewCount: seller.reviewCount,
        salesCount: seller.salesCount,
        verified: seller.verified,
        bio: seller.bio,
        mock: true,
        updatedAt,
      },
    })),
    ...listings.map((listing) => ({
      collection: "listings",
      id: listing.id,
      data: {
        id: listing.id,
        slug: listing.slug,
        title: listing.title,
        description: listing.description,
        images: listing.images,
        categoryId: listing.categoryId,
        sellerId: listing.sellerId,
        priceFiat: { amount: listing.amountEur, currency: "EUR" },
        paymentMethods: ["fiat"],
        status: "active",
        stock: listing.stock,
        featured: listing.featured === true,
        ...(listing.priceChange24h !== undefined
          ? { priceChange24h: listing.priceChange24h }
          : {}),
        mock: true,
        updatedAt,
      },
    })),
  ]);
  console.log(
    `Listo en ${PROJECT_ID}: ${sellers.length} vendedores y ${listings.length} publicaciones ficticias.`,
  );
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Error al sembrar el catálogo";
  console.error(message);
  process.exit(1);
});
