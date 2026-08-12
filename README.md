# MiniMarket

Mini marketplace — test topshiriq. Next.js 16 (App Router), TypeScript, HeroUI v3, mock data.

Bosh sahifa, katalog, tovar sahifasi, savat, sevimlilar, avtorizatsiya va profil.
Interfeys ikki tilda (o'zbekcha / ruscha), yorug' va qorong'i mavzu bilan.

---

## Ishga tushirish

```bash
pnpm install

# Auth uchun maxfiy kalit
cp .env.example .env.local
# .env.local ichidagi AUTH_SECRET ni to'ldiring:
#   openssl rand -base64 32

pnpm dev     # http://localhost:3000
```

Boshqa buyruqlar: `pnpm build`, `pnpm start`, `pnpm lint`.
Talab: Node 20+.

### Deploy

Ikkita muhit o'zgaruvchisi kerak:

| O'zgaruvchi | Qiymat |
| --- | --- |
| `AUTH_SECRET` | `openssl rand -base64 32` bilan yaratilgan kalit |
| `AUTH_URL` **yoki** `AUTH_TRUST_HOST` | pastga qarang |

**`AUTH_URL` albatta sxema bilan yoziladi** — `https://` siz bo'lsa NextAuth
uni `new URL()` ga uzatib, "Invalid URL" xatosini beradi. Bu tekshiruv har bir
so'rovda (`proxy.ts`) ishlagani uchun butun sayt ochilmay qoladi:

```
AUTH_URL=https://minimarketm.netlify.app     ✅
AUTH_URL=minimarketm.netlify.app             ❌ Invalid URL
```

Preview deploy'larda domen har safar o'zgaradi, shuning uchun `AUTH_URL` o'rniga
**`AUTH_TRUST_HOST=true`** qo'yish qulayroq — manzil so'rov sarlavhalaridan
olinadi. NextAuth Vercel va Cloudflare Pages'ni o'zi tanib oladi, Netlify esa
bu ro'yxatda yo'q, shuning uchun ikkitadan biri majburiy.

### Sinov foydalanuvchilari

Login sahifasida bu ma'lumotlar tugma sifatida ham chiqadi — bosilsa maydonlar
avtomatik to'ldiriladi.

| Telefon | Parol |
| --- | --- |
| `+998 90 123 45 67` | `123456` |
| `+998 93 987 65 43` | `654321` |

---

## Nimalar bor

**Sahifalar:** `/` · `/catalog` · `/categories` · `/product/[slug]` · `/auth/signin` · `/profile` · `/wishlist` · `/cart`
(har biri `/uz/...` va `/ru/...` prefiksi bilan)

**Header**
- Logo, «Kategoriyalar» tugmasi, qidiruv, til va mavzu almashtirgichlari,
  sevimlilar va savat (sonli badge bilan), profil menyusi.
- **Kategoriyalar mega-menyusi** butun content kengligida ochiladi: chapda
  8 ta ota-turkum, o'ngda tanlanganining sub-turkumlari. `Esc`, tashqariga
  bosish yoki boshqa sahifaga o'tish — yopadi.

**Qidiruv (Uzum uslubida) — 4 blok**
1. **Oxirgi qidiruvlar** — maksimum 5 ta. Foydalanuvchi matn yozsa, tarixdan
   faqat o'sha matnga mos keladiganlari qoladi; mos keluvchisi bo'lmasa blok
   umuman ko'rsatilmaydi.
2. **Takliflar** — 6 tagacha tayyor qidiruv iborasi. Avval brend + turkum
   juftliklari (`Apple quloqchinlar`), keyin tovar nomlari. Yozilgan qismdan
   keyingi bo'lak qalin ko'rsatiladi.
3. **Turkumlar** — mos keluvchi 4 tagacha, `Elektronika › Smartfonlar` ko'rinishida.
4. **Tovarlar** — mos keluvchi 4 tagacha, 2 ustunli gridda.

Qo'shimcha: 300 ms debounce, `↑`/`↓`/`Enter`/`Esc` bilan boshqarish,
ARIA combobox atributlari, apostrofga befarq qidiruv (`oyinchoq` → `O'yinchoqlar`).

**Katalog** — turkum, brend, narx oralig'i va reyting bo'yicha filtrlar,
5 xil saralash, «Ko'proq yuklash». Barcha filtrlar URL'da saqlanadi, shuning
uchun havolani ulashish mumkin.

**Tovar sahifasi** — galereya, narx va chegirma, xarakteristikalar, tavsif,
o'xshash tovarlar, `generateMetadata` orqali meta-teglar.

**Savat va checkout** — sonini o'zgartirish, o'chirish, jami summa.
«Sotib olish» → tovarlar ro'yxati bilan tasdiqlash oynasi → mock buyurtma
yaratiladi, savat tozalanadi va foydalanuvchi «Buyurtmalarim»ga o'tadi.

**Profil** — ma'lumotlar (faqat ko'rish), buyurtmalar tarixi, sevimlilar,
sozlamalar (til, mavzu, chiqish).

---

## Arxitektura qarorlari

### Nega Zustand **va** TanStack Query birga

Ular turli vazifani bajaradi:

- **Zustand** (`persist` bilan) — sof client holati: savat, sevimlilar,
  qidiruv tarixi, yaratilgan buyurtmalar. Bular serverda yo'q va sahifa
  yangilanganda ham saqlanishi kerak.
- **TanStack Query** — server datasi. U faqat **ikki joyda** ishlatilgan:
  - **qidiruv taklifi** — har `q` uchun cache (matnni o'chirganda qayta so'rov
    ketmaydi), `keepPreviousData` (dropdown sakramaydi), eski so'rovlarni
    `signal` orqali bekor qilish (race condition yo'q);
  - **katalogdagi «Ko'proq yuklash»** — `useInfiniteQuery`.

Qolgan hamma joyda data **Server Component**'da olinadi. Ya'ni bosh sahifa,
katalogning birinchi sahifasi va tovar sahifasi serverda to'liq chiziladi —
bu SEO va birinchi renderning tezligi uchun.

### Nega mock data Route Handler orqali

`src/mock/*.json` fayllari `src/lib/mock-db.ts` orqali o'qiladi. Bu modul
`server-only` — ikkita iste'molchisi bor:

- **Server Component'lar** uni to'g'ridan-to'g'ri chaqiradi (server o'z API'siga
  HTTP so'rov yuborishi keraksiz ortiqcha ish);
- **`app/api/*` route handler'lari** xuddi shu funksiyalarni HTTP orqali ochib
  beradi — ular client komponentlar uchun.

Har bir handler'da 120–400 ms sun'iy kechikish bor, shunda skeleton va
loading holatlari haqiqiy sharoitdagidek ko'rinadi.

Endpointlar: `GET /api/categories`, `/api/products`, `/api/products/[id]`,
`/api/products/[id]/similar`, `/api/products/batch`, `/api/search/suggest`.

### Katalog: server + client birgalikda

Birinchi sahifani Server Component `queryProducts()` bilan tayyorlaydi va
`initialData` sifatida `useInfiniteQuery`ga uzatadi. Natijada sahifa ochilishida
qo'shimcha so'rov ketmaydi, keyingi sahifalarni esa client yuklaydi.
Filtr o'zgarsa URL yangilanadi → server yangi birinchi sahifani beradi.

Brend ro'yxati (facet) brend filtridan **tashqari** hamma filtr qo'llangan
to'plamdan hisoblanadi — aks holda bitta brend tanlangach qolganlari ro'yxatdan
yo'qolib qolar edi.

### Auth

NextAuth v5 (Auth.js), Credentials provider: **telefon + parol**, JWT sessiya.

Konfiguratsiya ataylab ikkiga bo'lingan:

- `src/auth.config.ts` — provider'siz, Edge runtime uchun. `proxy.ts` shuni
  ishlatadi (Next 16 da `middleware.ts` `proxy.ts` ga qayta nomlangan).
- `src/auth.ts` — o'sha konfiguratsiya + Credentials provider, Node runtime uchun.

Sababi: mock "baza" JSON importlariga tayanadi, u Edge runtime'da mavjud emas.

`/profile` va `/wishlist` himoyalangan: kirmagan foydalanuvchi `callbackUrl`
bilan login sahifasiga yo'naltiriladi.

### Foydalanuvchiga bog'langan data

Backend yo'q, shuning uchun savat/sevimlilar/qidiruv tarixi `localStorage`da,
lekin **foydalanuvchi bo'yicha ajratilgan** holda saqlanadi. `persist` kaliti
store yaratilganda bir marta belgilangani uchun dinamik kalit o'rniga har bir
store ichida `byUser` xaritasi bor:

```ts
{ byUser: { u1: [...], guest: [...] } }
```

- **Sevimlilar** — login talab qiladi (mehmon ♡ bosса login sahifasiga o'tadi).
- **Savat** — mehmon ham to'ldira oladi; «Sotib olish»da login so'raladi va
  mehmon savati foydalanuvchi savatiga **birlashtiriladi**.
- **Buyurtmalar** — mock buyurtmalar serverdan, checkout'da yaratilganlari
  client store'dan; profilda ikkisi birlashtirilib ko'rsatiladi.

Real backendda bular `/api/wishlist`, `/api/cart`, `/api/orders` endpointlariga
ko'chadi — komponentlar deyarli o'zgarmaydi.

### i18n — SSR, til manzilda

`next-intl` + `app/[locale]/...`. Har bir sahifaning tilga bog'liq kanonik
manzili bor: `/uz/catalog`, `/ru/catalog`. Til prefiksisiz kirilsa
(`/catalog`) proxy `/uz/catalog` ga yo'naltiradi; tanlangan til cookie'da
eslab qolinadi.

Til `src/i18n/request.ts` da **`next/root-params`** orqali o'qiladi —
next-intl'ning eski `requestLocale` parametri deprecated qilingan va Next 16
root parametrlarni prop uzatmasdan olish imkonini beradi.

Navigatsiya `src/i18n/navigation.ts` dagi `createNavigation` eksportlari orqali:
loyihada `next/link` va `next/navigation` o'rniga o'sha `Link`, `useRouter`,
`usePathname`, `redirect` ishlatiladi — ular til prefiksini o'zi qo'shadi.

Mock data ham ikki tilda (`title.uz` / `title.ru`).

### Mobil

Mobil ko'rinish Uzum'dagi naqshga yaqin: pastda doimiy navigatsiya paneli
(bosh sahifa, katalog, savat, sevimlilar, profil), header'da esa faqat logo
va qidiruv qoladi — til, tema, sevimlilar va savat boshqaruvlari pastki
navigatsiya hamda profil sozlamalariga ko'chgan.

### Dizayn

HeroUI v3 temasi CSS o'zgaruvchilar ustiga qurilgan, shuning uchun
`globals.css` da faqat kerakli tokenlar qayta belgilangan: brend rangi
(`--accent`, violet), radius va Inter shrifti. Qolgani — HeroUI defaulti.

Tamoyil: bitta accent rang, gradientsiz, soyalar o'rniga chegaralar,
150–200 ms oddiy o'tishlar. Har bir ro'yxat uchun skeleton, bo'sh holat va
xato holati bor.

---

## Tuzilma

```
src/
  app/
    page.tsx                    Bosh sahifa (Server)
    catalog/                    Katalog + loading skeleton
    product/[slug]/             Tovar sahifasi + loading
    auth/signin/                Login
    profile/                    Profil (tablar URL orqali)
    wishlist/  cart/
    api/                        Route Handler'lar
  components/
    layout/     Header, CategoriesMenu, SearchBar, UserMenu, Lang/ThemeSwitch, Footer
    product/    ProductCard, ProductGallery, WishButton, AddToCartButton
    catalog/    CatalogView, FilterPanel
    cart/       CheckoutModal
    profile/    ProfileOrders, ProfileSettings
    common/     Container, Price, Rating, Empty, CategoryIcon
  store/        wishlist, cart, search-history, orders (Zustand + persist)
  hooks/        use-search-suggest, use-infinite-products, use-products-by-ids, use-app-user
  lib/          mock-db (server-only), search, format, catalog-params, api-client, validation
  mock/         categories.json, products.json, users.json, orders.json
  i18n/         request.ts, locale.ts, messages/{uz,ru}.json
  auth.ts  auth.config.ts  proxy.ts
```

Mock data: **8 ota-turkum**, 32 sub-turkum, **129 tovar**, 97 brend.
Tovar rasmlari — repodagi SVG fayllar (`public/products/`), shuning uchun
internetsiz ham to'liq ishlaydi.

---

## Ataylab qilinmagan narsalar

- **Testlar** — topshiriqda talab qilinmagan, muddat qisqa edi.
- **Ro'yxatdan o'tish (register)** — faqat login talab qilingan, mock userlar
  yetarli.
- **Manzil, to'lov, yetkazib berish formalari** — checkout ataylab sodda:
  tovarlar ro'yxati va tasdiqlash.
- **Profil ma'lumotlarini tahrirlash** — faqat ko'rish rejimi so'ralgan.
- **Haqiqiy tovar fotosuratlari** — o'rniga turkum rangida bir xil uslubdagi
  SVG'lar; mos kelmaydigan tasodifiy fotosuratlardan ko'ra toza ko'rinadi.
