# SQL Quest — Web Game Latihan SQL 2D untuk Data Analyst

Web game interaktif 2D untuk belajar dan melatih PostgreSQL bagi calon Data Analyst. Setiap query SQL yang kamu tulis langsung dieksekusi di browser (**PGlite WASM**) dan menggerakkan karakter kartun 2D di layar!

## Fitur Utama
- **3 Chapter Progresif (15 Misi):**
  - **Chapter 1 — Ruang Kelas:** `SELECT`, `WHERE`, `IN`, `AND`, `ORDER BY`, `LIMIT`, `LIKE`
  - **Chapter 2 — Kafe Kampus:** `SUM`, `COUNT`, `AVG`, `GROUP BY`, `HAVING`
  - **Chapter 3 — Kantor Startup Data:** `INNER JOIN`, `CTE (WITH)`, `Subquery`, `Window Function (RANK)`, `Funnel Konversi`
- **Panggung 2D Reaktif:** Murid maju ke depan, podium juara 1–2–3, papan kasir metrik, dialog NPC dinamis, efek suara (SFX), dan confetti.
- **PostgreSQL In-Browser:** Berjalan 100% di Web Worker menggunakan `@electric-sql/pglite` (aman, instan, tanpa beban server).
- **Gamifikasi & Cloud Save Supabase:** Peta level, 1–3 bintang, XP & pangkat Data Analyst, daily streak, koleksi badges, dan leaderboard.
- **Demo/Guest Mode Lokal:** Bisa langsung dimainkan tanpa perlu konfigurasi Supabase terlebih dahulu.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

## Menghubungkan ke Supabase

1. Buat project baru di [Supabase](https://supabase.com).
2. Jalankan SQL dari `supabase/migrations/0001_initial_game_schema.sql` dan `supabase/seed.sql` di Supabase SQL Editor.
3. Salin `.env.example` menjadi `.env.local` lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.

## Push ke GitHub & Deploy ke Vercel

```bash
git add .
git commit -m "feat: initial SQL Quest 2D SQL game"
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

Lalu import repositori di [Vercel](https://vercel.com), isi Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), dan tambahkan URL Vercel ke **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.
