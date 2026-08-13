# Soff Market

Ilmiy resurslar marketplace'i — test topshiriq. Next.js 16 (App Router),
TypeScript, HeroUI v3. Kontent **`api.soff.uz` ning ochiq API'sidan** keladi.

Bosh sahifa, katalog, mahsulot sahifasi, savat, sevimlilar, avtorizatsiya va
profil. Interfeys ikki tilda (o'zbekcha / ruscha), yorug' va qorong'i mavzu bilan.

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
Talab: Node 20+. API ochiq — token kerak emas, internet aloqasi kifoya.

### Deploy

| O'zgaruvchi | Qiymat |
| --- | --- |
| `AUTH_SECRET` | `openssl rand -base64 32` bilan yaratilgan kalit |
| `AUTH_URL` **yoki** `AUTH_TRUST_HOST` | pastga qarang |
| `SOFF_API_URL` | ixtiyoriy, default `https://api.soff.uz` |

**`AUTH_URL` albatta sxema bilan yoziladi** — `https://` siz bo'lsa NextAuth
uni `new URL()` ga uzatib, "Invalid URL" xatosini beradi. Bu tekshiruv har bir
so'rovda (`proxy.ts`) ishlagani uchun butun sayt ochilmay qoladi:

```
AUTH_URL=https://example.netlify.app     ✅
AUTH_URL=example.netlify.app             ❌ Invalid URL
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

## Ma'lumot manbai: `api.soff.uz`

Loyiha Soff'ning **ilmiy resurslar** vertikali (`direction=file`) bilan
ishlaydi: taqdimotlar, kurs ishlari, testlar, referatlar va boshqa tayyor
o'quv materiallari. Barcha `customer/*` endpointlari ochiq, token talab
qilmaydi.

| Endpoint | Nima uchun |
| --- | --- |
| `GET /api/v1/customer/four-child` | 24 ta ota-bo'lim |
| `GET /api/v1/customer/four-child?parent__slug=` | bo'lim ichidagi sub-bo'limlar |
| `GET /api/v1/customer/products/` | katalog |
| `GET /api/v1/customer/documents/{slug}/` | mahsulot tafsiloti |
| `GET /api/v1/customer/similar/{slug}/` | o'xshash materiallar |
| `GET /api/v1/customer/last-added/` | yangi qo'shilganlar |
| `GET /api/v1/customer/same-google-search/` | qidiruv |

### API bilan ishlashda aniqlangan qoidalar

Bularning har biri tekshirib topilgan va `src/lib/soff-api.ts` da hisobga olingan:

- **`direction` majburiy** — bo'lmasa `{"msg":"yo'nalish yuborilmayapti"}`.
- **Oxirgi `/` beqaror**: `documents/` va `similar/` da shart (yo'qsa 301),
  `four-child` da yo'q.
- **`category` faqat slug qabul qiladi** — id yuborilsa 400.
- **`price_from`/`price_to` va `from_page`/`to_page` juft holda** ishlaydi;
  yolg'iz berilsa e'tiborsiz qoladi.
- **`content_extensions` bitta qiymat oladi** — vergul bilan yozilsa 0 natija.
- **Saralash yo'q**: `ordering`/`sort` parametrlari e'tiborga olinmaydi.
- **`page_size` maksimum 100**, `page > 2000` da 404.
- **`count` 10 000 da to'xtaydi** — undan yuqorisi taxminiy, interfeysda
  "10 000 dan ortiq" deb yoziladi.
- Javob shakli aralash: ko'p joyda `{count, next, previous, results}`, ba'zan
  oddiy massiv (`four-child?parent__slug=logopediya`, `similar/`).
- Kontent **faqat o'zbekcha**: API `Vary: Accept-Language` e'lon qiladi, lekin
  `uz`/`ru`/`en` uchun bir xil javob qaytaradi.

---

## Nimalar bor

**Sahifalar:** `/` · `/catalog` · `/categories` · `/product/[slug]` · `/auth/signin` · `/profile` · `/wishlist` · `/cart`
(har biri `/uz/...` va `/ru/...` prefiksi bilan)

**Header**
- Logo, «Bo'limlar» tugmasi, qidiruv, til va mavzu almashtirgichlari,
  sevimlilar va savat (sonli badge bilan), profil menyusi.
- **Bo'limlar mega-menyusi** butun content kengligida ochiladi: chapda
  ota-bo'limlar, o'ngda tanlanganining sub-bo'limlari. `Esc`, tashqariga
  bosish yoki boshqa sahifaga o'tish — yopadi.

**Qidiruv (Uzum uslubida) — 4 blok**
1. **Oxirgi qidiruvlar** — maksimum 5 ta. Foydalanuvchi matn yozsa, tarixdan
   faqat o'sha matnga mos keladiganlari qoladi; mos keluvchisi bo'lmasa blok
   umuman ko'rsatilmaydi.
2. **Takliflar** — 6 tagacha tayyor qidiruv iborasi. Avval «turkum + bo'lim»
   juftliklari (`Biologiya testlar`), keyin eng qisqa sarlavhalar. Yozilgan
   qismdan keyingi bo'lak qalin ko'rsatiladi.
3. **Bo'limlar** — mos keluvchi 4 tagacha, `Taqdimotlar › Biologiya` ko'rinishida.
4. **Materiallar** — mos keluvchi 4 tagacha, 2 ustunli gridda.

Qo'shimcha: 300 ms debounce, `↑`/`↓`/`Enter`/`Esc` bilan boshqarish,
ARIA combobox atributlari, apostrofga befarq qidiruv.

Bo'limlar API'da qidirilmaydi, shuning uchun ular keshlangan turkumlar
indeksidan server tomonda topiladi.

**Katalog** — bo'lim, narx oralig'i, **fayl turi** va **hujjat hajmi**
bo'yicha filtrlar, «Ko'proq yuklash». Barcha filtrlar URL'da saqlanadi,
shuning uchun havolani ulashish mumkin.

**Mahsulot sahifasi** — hujjat sahifalari galereyasi, narx, fayl ma'lumotlari,
muallif kartasi, HTML tavsif, teglar, o'xshash materiallar, `generateMetadata`
orqali meta-teglar.

**Savat va checkout** — har element bittadan (raqamli hujjatni ikki nusxada
sotib olishning ma'nosi yo'q), jami summa. «Sotib olish» → ro'yxat bilan
tasdiqlash oynasi → buyurtma yaratiladi, savat tozalanadi va foydalanuvchi
«Buyurtmalarim»ga o'tadi.

**Profil** — ma'lumotlar (faqat ko'rish), buyurtmalar tarixi, sevimlilar,
sozlamalar (til, mavzu, chiqish).

---

## Arxitektura qarorlari

### Bitta manba: `lib/soff-api.ts`

Tashqi API bilan ishlash butun loyihada bitta modulda jamlangan. U
`server-only` va ikkita iste'molchisi bor:

- **Server Component'lar** funksiyalarni to'g'ridan-to'g'ri chaqiradi (server
  o'z API'siga HTTP so'rov yuborishi keraksiz ortiqcha ish);
- **`app/api/*` route handler'lari** xuddi shu funksiyalarni HTTP orqali ochib
  beradi — ular client komponentlar uchun.

Shu qatlamda API tili (snake_case, majburiy `direction`, ikki xil javob shakli,
`views_count`/`view_count` kabi nomuvofiqliklar) ichki domen tiplariga
o'giriladi. Komponentlar API shaklini umuman bilmaydi.

Endpointlar: `GET /api/categories`, `/api/products`, `/api/products/[slug]`,
`/api/products/[slug]/similar`, `/api/products/batch`, `/api/search/suggest`.

Keshlash Next'ning `revalidate` mexanizmi orqali: turkumlar 1 soat,
mahsulot ro'yxatlari 5 daqiqa.

### Nega Zustand **va** TanStack Query birga

Ular turli vazifani bajaradi:

- **Zustand** (`persist` bilan) — sof client holati: savat, sevimlilar,
  qidiruv tarixi, yaratilgan buyurtmalar. Bular API'da yo'q (yozish uchun POST
  va avtorizatsiya kerak) va sahifa yangilanganda ham saqlanishi kerak.
- **TanStack Query** — server datasi. U faqat **uch joyda** ishlatilgan:
  - **qidiruv taklifi** — har `q` uchun cache (matnni o'chirganda qayta so'rov
    ketmaydi), `keepPreviousData` (dropdown sakramaydi), eski so'rovlarni
    `signal` orqali bekor qilish (race condition yo'q);
  - **katalogdagi «Ko'proq yuklash»** — `useInfiniteQuery`;
  - **savat/sevimlilar** — store'dagi slug'lar bo'yicha mahsulotlarni olish.

Qolgan hamma joyda data **Server Component**'da olinadi.

### Katalog: server + client birgalikda

Birinchi sahifani Server Component `queryProducts()` bilan tayyorlaydi va
`initialData` sifatida `useInfiniteQuery`ga uzatadi. Natijada sahifa ochilishida
qo'shimcha so'rov ketmaydi, keyingi sahifalarni esa client yuklaydi.
Filtr o'zgarsa URL yangilanadi → server yangi birinchi sahifani beradi.

Filtr panelida faqat **ochiq shoxning** sub-bo'limlari yuboriladi: jami ~1700
turkum bor va ularning hammasini client'ga uzatish 116 KB bo'lardi.

### Auth

NextAuth v5 (Auth.js), Credentials provider: **telefon + parol**, JWT sessiya.

Konfiguratsiya ataylab ikkiga bo'lingan:

- `src/auth.config.ts` — provider'siz, Edge runtime uchun. `proxy.ts` shuni
  ishlatadi (Next 16 da `middleware.ts` `proxy.ts` ga qayta nomlangan).
- `src/auth.ts` — o'sha konfiguratsiya + Credentials provider, Node runtime uchun.

`/profile` va `/wishlist` himoyalangan: kirmagan foydalanuvchi `callbackUrl`
bilan login sahifasiga yo'naltiriladi.

### Foydalanuvchiga bog'langan data

Savat/sevimlilar/qidiruv tarixi `localStorage`da, lekin **foydalanuvchi
bo'yicha ajratilgan** holda. `persist` kaliti store yaratilganda bir marta
belgilangani uchun dinamik kalit o'rniga har bir store ichida `byUser`
xaritasi bor:

```ts
{ byUser: { u1: [...], guest: [...] } }
```

Kalit sifatida mahsulot **slug**'i saqlanadi — API tafsilotni aynan slug
bo'yicha beradi.

- **Sevimlilar** — login talab qiladi (mehmon ♡ bosса login sahifasiga o'tadi).
- **Savat** — mehmon ham to'ldira oladi; «Sotib olish»da login so'raladi va
  mehmon savati foydalanuvchi savatiga **birlashtiriladi**.

### i18n — SSR, til manzilda

`next-intl` + `app/[locale]/...`. Har bir sahifaning tilga bog'liq kanonik
manzili bor: `/uz/catalog`, `/ru/catalog`. Til prefiksisiz kirilsa
(`/catalog`) proxy `/uz/catalog` ga yo'naltiradi; tanlangan til cookie'da
eslab qolinadi.

Til `src/i18n/request.ts` da **`next/root-params`** orqali o'qiladi —
next-intl'ning eski `requestLocale` parametri deprecated qilingan.

Navigatsiya `src/i18n/navigation.ts` dagi `createNavigation` eksportlari orqali:
loyihada `next/link` va `next/navigation` o'rniga o'sha `Link`, `useRouter`,
`usePathname`, `redirect` ishlatiladi — ular til prefiksini o'zi qo'shadi.

**Tarjima faqat interfeysga tegishli.** Kontent (sarlavhalar, bo'lim nomlari,
tavsiflar) API'dan faqat o'zbekcha keladi.

### Mobil

Mobil ko'rinish Uzum'dagi naqshga yaqin: pastda doimiy navigatsiya paneli
(bosh sahifa, katalog, savat, sevimlilar, profil), header'da esa faqat logo
va qidiruv qoladi — til, tema, sevimlilar va savat boshqaruvlari pastki
navigatsiya hamda profil sozlamalariga ko'chgan.

### Dizayn

HeroUI v3 temasi CSS o'zgaruvchilar ustiga qurilgan, shuning uchun
`globals.css` da faqat kerakli tokenlar qayta belgilangan: brend rangi
(`--accent`, violet), radius va Inter shrifti.

Tamoyil: bitta accent rang, gradientsiz, soyalar o'rniga chegaralar,
150–200 ms oddiy o'tishlar. Har bir ro'yxat uchun skeleton, bo'sh holat va
xato holati bor.

Bu domenga xos ikki qaror:
- **poster `object-contain`** bilan chiziladi — poster bu slayd yoki sahifaning
  ko'rinishi, cheti kesilsa matn yo'qoladi;
- **galereya ramkasi fayl turiga qarab** yotiq (taqdimot) yoki tik (matnli
  hujjat) bo'ladi.

Tavsif API'dan HTML bo'lib keladi va uni sotuvchilar o'zlari yozadi, shuning
uchun chizishdan oldin `lib/html.ts` dagi `sanitizeHtml` skript, `on*`
atributlar va `javascript:` havolalarini olib tashlaydi.

---

## Tuzilma

```
src/
  app/
    [locale]/
      page.tsx                  Bosh sahifa (Server)
      catalog/                  Katalog + loading skeleton
      product/[slug]/           Mahsulot sahifasi + loading
      auth/signin/              Login
      profile/                  Profil (tablar URL orqali)
      wishlist/  cart/  categories/
    api/                        Route Handler'lar
  components/
    layout/     Header, CategoriesMenu, SearchBar, UserMenu, Lang/ThemeSwitch, Footer
    product/    ProductCard, ProductGallery, WishButton, AddToCartButton, MobileBuyBar
    catalog/    CatalogView, FilterPanel, CategoriesScreen
    cart/       CheckoutModal
    profile/    ProfileOrders, ProfileSettings
    common/     Container, Price, Empty, CategoryIcon
  store/        wishlist, cart, search-history, orders (Zustand + persist)
  hooks/        use-search-suggest, use-infinite-products, use-products-by-slugs, use-app-user
  lib/          soff-api (server-only), mock-auth, search, format, html, catalog-params, api-client
  mock/         users.json   ← yagona qolgan mock manba
  i18n/         request.ts, routing.ts, navigation.ts, messages/{uz,ru}.json
  auth.ts  auth.config.ts  proxy.ts
```

---

## API cheklovlari sabab qilinmagan narsalar

- **Saralash** — API `ordering` parametrini qo'llab-quvvatlamaydi. Faqat
  yuklangan sahifani client'da saralash foydalanuvchini chalg'itardi, shuning
  uchun boshqaruv butunlay olib tashlandi.
- **Brend va reyting filtrlari** — bu maydonlar Soff ma'lumot modelida yo'q.
  O'rniga fayl turi va hujjat hajmi filtri qo'yildi.
- **Filtr facet'lari** (mavjud qiymatlar va ularning soni) — API bermaydi,
  shuning uchun narx chegarasi qat'iy `0–500 000`.
- **«Ommabop» va «Chegirmadagi»** bo'limlari — mos endpoint yo'q. Bosh sahifa
  «Yangi qo'shilganlar» va eng yirik bo'limlar bo'yicha qatorlardan iborat.
- **Kontent tarjimasi** — API faqat o'zbekcha qaytaradi.

## Ataylab qilinmagan narsalar

- **Testlar** — topshiriqda talab qilinmagan.
- **Ro'yxatdan o'tish va real login** — Soff'da bu `POST /auth/register/` →
  SMS kod → `POST /auth/verify/` orqali ketadi. Loyiha faqat ochiq GET
  endpointlar bilan ishlagani uchun avtorizatsiya demo holicha qoldi.
- **Buyurtma yaratish va to'lov** — ular ham POST va avtorizatsiya talab qiladi;
  savat va buyurtmalar client'da saqlanadi.
- **Profil ma'lumotlarini tahrirlash** — faqat ko'rish rejimi so'ralgan.
