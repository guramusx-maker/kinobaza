# კინობაზა — ფილმების ქართული ბაზა (SEO-ზე მორგებული)

Next.js 15 + Prisma. ფილმები შემოდის TMDB-დან, ქართულ ტექსტებს წერ ადმინ-პანელში,
საჯარო გვერდები კი სერვერზე რენდერდება და Google-ისთვის სრულად ინდექსირებადია.

## გაშვება

1. **TMDB ტოკენი:** დარეგისტრირდი themoviedb.org-ზე → Settings → API → დააკოპირე „API Read Access Token“.
2. ```bash
   npm install
   cp .env.example .env        # შეავსე TMDB_TOKEN, ADMIN_PASSWORD, SESSION_SECRET, SITE_URL
   npx prisma migrate dev --name init
   npm run dev
   ```
3. გახსენი http://localhost:3000/admin, შედი პაროლით და მოძებნე ფილმი TMDB-ზე → „დამატება“.
4. რედაქტირების გვერდზე დაწერე ქართული აღწერა, მონიშნე „გამოქვეყნებული“ → შენახვა.

ბევრი ფილმის ერთად შემოტანა ტერმინალიდან:
```bash
npm run import -- 550 603 https://www.themoviedb.org/movie/1233413
```

## როგორ მუშაობს

- **იმპორტი** იღებს: სათაურს (ქართულსაც, თუ TMDB-ს აქვს), აღწერას, წელს, ხანგრძლივობას, ჟანრებს,
  რეჟისორს, სცენარისტებს, 15 მთავარ მსახიობს როლებით, ქვეყნებს, ენებს, პოსტერს, TMDB რეიტინგს, IMDb ID-ს
  და YouTube ტრეილერს. ხელახალი იმპორტი შენს ქართულ ტექსტებს და slug-ს არ ცვლის.
- **ახალი ფილმი მონახაზად ინახება.** საიტზე და sitemap-ში მხოლოდ მაშინ ჩანს, როცა გამოაქვეყნებ —
  ასე Google-ში არ მოხვდება გვერდები მხოლოდ TMDB-ის ასლით.

## SEO, რაც უკვე ჩაშენებულია

- ცალკე URL თითო ფილმზე, ჟანრზე და პიროვნებაზე: `/film/wuthering-heights-2026`, `/genre/drama`, `/person/margot-robbie-234352`
- ქართული `<title>`, meta description, canonical და OpenGraph (გაზიარების სურათით) ყველა გვერდზე
- schema.org `Movie` სტრუქტურირებული მონაცემები (რეჟისორი, მსახიობები, ჟანრი, ხანგრძლივობა, თარიღი)
- `sitemap.xml` (მხოლოდ გამოქვეყნებული) და `robots.txt` (დახურულია /admin და /search)
- შიდა ბმულები: ფილმი ↔ ჟანრი ↔ მსახიობი/რეჟისორი
- ISR ქეში: გვერდები სწრაფად იხსნება და შენახვისთანავე ახლდება

**რეიტინგის schema (`aggregateRating`) განზრახ არ არის** — Google მას საიტზევე შეგროვებულ შეფასებებზე ელოდება,
TMDB-ის ქულა კი შეიძლება „spam structured data“-დ ჩათვალოს.

## განთავსება

- **VPS (მარტივი):** SQLite-ით პირდაპირ მუშაობს. `npm run build && npm start`, წინ Nginx + HTTPS.
- **Vercel:** SQLite იქ არ ინახება. `prisma/schema.prisma`-ში `provider = "postgresql"`, `DATABASE_URL`
  ჩასვი Neon/Supabase-ის Postgres-იდან, შემდეგ `npx prisma migrate deploy`. Postgres-ზე ძებნა
  case-insensitive რომ იყოს, `app/search/page.tsx`-ში `contains`-ს დაუმატე `mode: 'insensitive'`.
- გაშვების შემდეგ Google Search Console-ში დაამატე საიტი და გაუგზავნე `SITE_URL/sitemap.xml`.

## TMDB-ის პირობები

ფუტერში მითითებულია, რომ მონაცემები TMDB-დანაა — ეს აუცილებელია. უფასო API არაკომერციული
გამოყენებისთვისაა; რეკლამის ან სხვა შემოსავლის შემთხვევაში TMDB-სთან კომერციული ლიცენზია გჭირდება.
