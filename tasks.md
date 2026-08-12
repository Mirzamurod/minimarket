# MiniMarket — Reja va bajarilgan ishlar

Test topshiriq: mini marketplace (Uzum uslubida).
Bu fayl — ishning borishi va qabul qilingan qarorlar tarixi.
Loyihaning o'zi haqida qisqacha ma'lumot **README.md** da.

**Holat: tugallangan.** Barcha rejalashtirilgan bo'limlar ishlaydi, `pnpm build`
va `pnpm lint` toza.

---

## 1. Qabul qilingan qarorlar

| Mavzu | Qaror | Sabab |
| --- | --- | --- |
| Framework | **Next.js 16**, App Router, TypeScript | Server/Client komponentlar ajratilishi ko'rsatiladi |
| UI | **HeroUI v3** + Tailwind v4 | Topshiriq talabi; v3 da Provider kerak emas, tema CSS o'zgaruvchilarda |
| State (client) | **Zustand** + `persist` | wishlist, savat, oxirgi qidiruvlar, buyurtmalar |
| State (server data) | **TanStack Query** — faqat 3 joyda | search suggest, catalog "ko'proq yuklash", savat/sevimlilar tovarlari |
| Data | **mock JSON → Route Handlers** + sun'iy delay | loading/error holatlari haqiqiy ko'rinadi |
| Auth | **NextAuth v5**, Credentials: **telefon + parol** | tashqi kalitsiz, reviewer darhol kiradi |
| i18n | **next-intl**, `/uz/...` va `/ru/...` — SSR marshrutlash | SEO uchun har sahifaning kanonik manzili bo'ladi |
| Tema | `next-themes` + HeroUI `.dark` | Tizim sozlamasidan boshlanadi, header va profilda almashtirgich |
| Layout | Desktopda **header**, mobilda **pastki navigatsiya** | Uzum naqshi |
| Katalog | Filtrlar + **"Ko'proq yuklash"** (`useInfiniteQuery`) | |
| Savat | Sodda checkout — tasdiqlash modali | Manzil/to'lov formalarisiz |
| Wishlist / qidiruv tarixi / savat | **User'ga bog'langan** (§2) | |
| Testlar | **Yo'q** | topshiriqda talab qilinmagan |

### Nega TanStack Query mock data bilan ham kerak

Data HTTP orqali (Route Handler) keladi, shuning uchun:

- **search suggest** — debounce, eski so'rovni bekor qilish (race condition),
  har bir `q` uchun cache, `placeholderData` (dropdown sakramaydi);
- **catalog load-more** — `useInfiniteQuery`, sahifalar cache'i;
- **savat / sevimlilar** — store'da faqat id'lar bor, tovarlar batch endpoint'dan.

Qolgan sahifalar (Home, Details, Catalog birinchi render) **Server Component**'da
`lib/mock-db.ts` ni to'g'ridan-to'g'ri chaqiradi — server o'z API'siga HTTP so'rov
yubormasligi kerak.

---

## 2. User'ga bog'langan data

Backend yo'q, shuning uchun `localStorage`. `persist` kaliti store yaratilganda
bir marta belgilanadi, ya'ni dinamik kalit ishlatib bo'lmaydi — buning o'rniga
har bir store ichida `byUser` xaritasi bor:

```ts
{ byUser: { u1: [...], u2: [...], guest: [...] } }
```

- **Sevimlilar** — ♡ bosilganda login talab qilinadi; mehmon bosса login
  sahifasiga o'tadi va kirgandan keyin **o'zi turgan sahifaga** qaytadi.
- **Savat** — mehmon ham to'ldira oladi; "Sotib olish"da login so'raladi va
  mehmon savati user savatiga **merge** bo'ladi.
- **Qidiruv tarixi** — har bir user o'ziniki, maks. 5 ta, takrorlanmaydi.
- **Buyurtmalar** — mock buyurtmalar serverdan, checkout'da yaratilganlari
  client store'dan; profilda ikkisi birlashtirib ko'rsatiladi.

Real backendda bular `/api/wishlist`, `/api/cart`, `/api/orders` ga ko'chadi —
komponentlar deyarli o'zgarmaydi.

---

## 3. Sahifalar

| Route | Nima |
| --- | --- |
| `/` | Home — hero, 8 turkum, "Ommabop" / "Chegirmada" / "Yangi" |
| `/catalog` | Katalog — filtrlar + saralash + grid + "Ko'proq yuklash" |
| `/categories` | Turkumlar ekrani (ikki panelli) — mobilda asosiy yo'l |
| `/product/[slug]` | Tovar — galereya, narx, xarakteristika, o'xshash tovarlar |
| `/auth/signin` | Login — telefon + parol |
| `/profile` | Profil — himoyalangan |
| `/wishlist` | Sevimlilar — himoyalangan |
| `/cart` | Savat + checkout modali |

Har biri `/uz/...` va `/ru/...` prefiksi bilan.
Katalog filtrlari URL'da: `?q=&category=&brand=&minPrice=&maxPrice=&rating=&sort=`

### 3.1 Checkout oqimi

`/cart` → **"Sotib olish"** → modal: tovarlar ro'yxati + jami summa +
*"Shu narsalarni sotib olasizmi?"* → **Tasdiqlash** → mock buyurtma yaratiladi,
savat tozalanadi → **Buyurtmalarim**. Manzil/to'lov formalari yo'q.

---

## 4. Qidiruv dropdown (Uzum uslubi) — 4 blok

**Fokus + input bo'sh:** oxirgi 5 qidiruv (har birida "×", pastda "Tarixni tozalash").
Tarix ham bo'lmasa — turkum chiplari (mobil to'liq ekranda).

**Input to'lgan (debounce 300ms):**

1. **Oxirgi qidiruvlar** — tarixdan faqat `q` ga mos keladiganlari.
   **Mos keluvchisi bo'lmasa — blok umuman ko'rsatilmaydi.**
2. **Takliflar** — maks. **6 ta** tayyor qidiruv iborasi: avval brend + turkum
   juftliklari (`Apple quloqchinlar`), keyin tovar nomlari. Yozilgan qismdan
   keyingi bo'lak qalin.
3. **Turkumlar** — maks. **4 ta** (`Elektronika › Smartfonlar` ko'rinishida).
4. **Tovarlar** — maks. **4 ta**, desktopda 2 ustunli gridda.

Natija yo'q → "Hech narsa topilmadi". `Enter` → `/catalog?q=...`.
Klaviatura: ↑↓ tanlash, `Enter` ochish, `Esc` yopish + ARIA combobox.

Desktopda maydon ostidan tushadigan panel, mobilda butun ekranli qoplama —
mantiq bitta komponentda (`layout` prop).

---

## 5. Design tizimi

Tamoyil: **chiroyli, lekin ortiqchasiz.**

- **Ranglar:** HeroUI neytral shkalasi + **bitta** brend rangi (violet `--accent`)
  + semantik. Dekorativ elementlar ham shu accent'dan hosil qilinadi.
- **Tipografika:** Inter. Sarlavhalarda zich harf oralig'i.
- **Spacing:** 4px grid. Konteyner `max-w-page` (1440px); tovar sahifasi 1060px.
- **Radius:** tugma/input 10px, tovar kartasi 22px, panellar 12–16px.
- **Shadow:** yumshoq va kam — asosan `border` ajratadi; kartada ikki qatlamli
  nozik soya.
- **Holatlar:** har bir ro'yxatda skeleton, bo'sh holat, xato holati.
- **Harakat:** 150–200ms. Hover effektlari `@media (hover: hover)` ichida —
  teginish ekranlarida ular bosgandan keyin "yopishib" qolardi.
- **Dark mode:** yumshoq quyuq kulrang (`#212125`), sof qora emas.
  Kontrast o'lchandi: matn/karta 13.6, muted/karta 5.3 (AA me'yori 4.5).

---

## 6. Bajarilgan ishlar

### 1-bosqich — asos

- [x] `create-next-app` (Next 16, TS, App Router, Tailwind v4) + design tokenlari
- [x] HeroUI v3 + `next-themes` + Tailwind v4 mosligi tekshirildi
- [x] Mock data: 8 ota + 32 sub turkum, **129 tovar**, 97 brend, 387 SVG rasm
      (repoda, internetsiz ham ishlaydi)
- [x] `lib/search.ts` — apostrof-agnostik qidiruv (`o'yinchoq` = `oyinchoq`)
- [x] `lib/mock-db.ts` — filtr, saralash, brend/narx facet, suggest, similar
- [x] Route Handlers: categories, products, products/[id], similar, batch, suggest
- [x] NextAuth v5 Credentials (telefon + parol), edge-safe `auth.config` + `proxy.ts`

### 2-bosqich — interfeys

- [x] Header: mega-menyu (butun content kengligida) + 4 blokli qidiruv
- [x] Store'lar: wishlist, cart, search-history, orders (`byUser` + `persist`)
- [x] Home, Katalog, Tovar, Sevimlilar, Savat + checkout modali
- [x] `/auth/signin` (RHF + zod, telefon maskasi, demo user tugmalari)
- [x] Profil: ma'lumotlar, buyurtmalar, sevimlilar, sozlamalar
- [x] `loading.tsx`, `error.tsx`, `not-found.tsx`

### 3-bosqich — ko'rib chiqishdan keyingi tuzatishlar

- [x] **Dark mode xatosi** — `:root` blok HeroUI'ning `.dark` blokidan keyin
      turgani va bir xil specificity'ga ega bo'lgani uchun qorong'i temada fon
      oq qolib ketardi. Light bloki `:not(.dark)` bilan cheklandi.
- [x] **i18n SSR** — cookie o'rniga `/uz/...` va `/ru/...` marshrutlari
      (`app/[locale]`, `next/root-params`, `createNavigation`)
- [x] **Mobil versiya** (Uzum naqshi): pastki navigatsiya, soddalashtirilgan
      header, butun ekranli qidiruv, `/categories` ekrani, tovar va savatda
      yopishqoq pastki panel, filtrlar "Qo'llash" bilan
- [x] **Tovar kartasi UX'i** — brend qatori, savatga tugmasi son
      o'zgartirgichga aylanadi, "stretched link" bilan butun karta bosiladi
- [x] `--header-h` / `--bottom-nav-h` tokenlari, `viewportFit: "cover"`

### 4-bosqich — dizayn sayqali

- [x] Tovar kartasi: 22px radius, yumshoq soya, nafis tipografika
- [x] Bosh sahifa: hero dekorativ doiralari, sarlavhalarda accent chiziqcha,
      turkum kartalarida doira ichida ikonka, futerda accent chizig'i
- [x] Tovar sahifasi: 1060px'da markazlashtirish, ishonch belgilari,
      galereya kengligi cheklandi
- [x] Katalog: filtr paneli karta ko'rinishida, bo'limlar ajratildi,
      saralashda tanlangan variant ✓ bilan belgilanadi
- [x] Dark mode ochroq qilindi (`#0e0e12` → `#212125`), kontrast o'lchandi

### 5-bosqich — yakuniy

- [x] `pnpm build` xatosiz, `pnpm lint` toza, TS `strict` xatosiz
- [x] README — ishga tushirish, test user, arxitektura qarorlari
- [x] Vizual va interaktiv tekshiruv (headless Chrome): 360/390/768/1440px ×
      light/dark, qidiruv, mega-menyu, filtr paneli, savat, login/logout oqimlari
- [x] GitHub'ga push
- [ ] Vercel deploy — _ixtiyoriy_

---

## 7. Brauzerda topilgan va tuzatilgan xatolar

Bular faqat haqiqiy brauzerda ko'rinardi — build va lint ularni ushlamaydi.

| Xato | Sabab |
| --- | --- |
| Katalog bo'sh ro'yxat qaytarardi | `PAGE_SIZE` `"use client"` modulida edi — Server Component uni client-reference sifatida ko'rardi |
| Mobil qidiruv qoplamasi faqat header balandligini egallardi | Header'dagi `backdrop-filter` o'z ichidagi `fixed` elementlar uchun containing block yaratadi |
| Kategoriyalar ostidagi fon hiralashmasdi | O'sha sabab |
| Login'dan keyin login sahifasida qolib ketardi | Next Router Cache himoyalangan sahifaning yo'naltirish javobini keshlagan edi |
| `<button><button>` ichma-ich | HeroUI'ning `Drawer.Trigger` va `Modal.CloseTrigger` o'zi tugma ekan |
| Til almashtirishda React ogohlantirishi | `next-themes` skripti client renderda chizilardi — to'liq navigatsiyaga o'tkazildi |
| Ruscha versiyada o'zbekcha matn | Ishonch belgilari matni i18n'siz yozilgandi |

Ochiq yo'naltirish (open redirect) zaifligi ham yopildi: `callbackUrl` endi
faqat shu saytdagi nisbiy yo'l bo'lishi tekshiriladi.

---

## 8. Ataylab qilinmagan narsalar

- **Testlar** — topshiriqda talab qilinmagan.
- **Ro'yxatdan o'tish** — faqat login talab qilingan, mock userlar yetarli.
- **Manzil / to'lov / yetkazib berish formalari** — checkout ataylab sodda.
- **Profil ma'lumotlarini tahrirlash** — faqat ko'rish rejimi so'ralgan.
- **"Sotuvda yo'q" holati** — demo marketplace'da sotib bo'lmaydigan tovarni
  ko'rsatishning ma'nosi yo'q, tushuncha butunlay olib tashlandi.
- **Haqiqiy tovar fotosuratlari** — o'rniga turkum rangida bir xil uslubdagi
  SVG'lar; mos kelmaydigan tasodifiy fotosuratlardan ko'ra toza ko'rinadi.
