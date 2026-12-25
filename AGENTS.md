# AGENT.md — SQL Quest: Web Game Latihan SQL untuk Data Analyst

Dokumen ini adalah panduan utama bagi AI coding agent untuk merancang, membangun, menguji, melakukan version control (Git), mengintegrasikan Supabase, dan men-deploy **SQL Quest** — web game interaktif berbasis 2D kartun untuk belajar dan melatih SQL bagi calon Data Analyst — menggunakan **React**, **PGlite (in-browser PostgreSQL)**, **Supabase**, dan **Vercel**.

---

## 1. Konsep & Visi Game

Alih-alih antarmuka editor teks kaku, platform ini berbentuk **game interaktif 2D bergaya ilustrasi/kartun** di mana **setiap query SQL yang dijalankan pemain langsung menggerakkan karakter dan objek di dalam scene**.

### Contoh Alur Bermain (Core Gameplay Loop)
1. Pemain masuk ke sebuah level, misalnya **Chapter 1 — Ruang Kelas**: di panggung 2D terlihat **5 murid kartun** duduk di bangkunya masing-masing (Andi, Budi, Citra, Dewi, Eko) beserta Bu Guru di depan papan tulis.
2. Bu Guru memberi misi lewat speech bubble: *"Panggil semua murid yang nilainya di atas 85 untuk maju ke depan!"*
3. Pemain mengintip skema tabel `students` (tersedia sebagai kartu tabel visual di samping panggung), lalu menulis query:
   ```sql
   SELECT name FROM students WHERE score > 85;
   ```
4. Saat pemain menekan **Jalankan Query (`Ctrl+Enter`)**:
   - Query dieksekusi instan di browser oleh **PGlite** (PostgreSQL WASM).
   - **Scene Binding Layer** membaca hasil baris SQL dan langsung menggerakkan karakter di panggung 2D:
     - Murid yang namanya tertarik oleh query **melangkah maju, mengangkat tangan, bersinar, dan memunculkan speech bubble** (*"Hadir, Bu!"*).
     - Murid yang tidak terpilih sedikit meredup di belakang.
     - **Jika hasil salah** (misalnya tanpa `WHERE` sehingga ke-5 murid maju semua): semua murid bereaksi kocak/bingung dan Bu Guru membalas sesuai jenis kesalahan (*"Waduh, kok satu kelas maju semua? Coba saring pakai WHERE ya!"*) disertai efek suara lucu.
     - **Jika hasil benar:** karakter merayakan dengan animasi senang + confetti + SFX kemenangan, lalu muncul layar **Mission Complete** berisi **1–3 Bintang**, tambahan **XP**, dan tombol lanjut ke level berikutnya.

### Prinsip Arsitektur Utama
- **Eksekusi SQL 100% In-Browser:** Semua query latihan berjalan di **PGlite** di dalam Web Worker. Cepat, aman dari SQL injection ke database produksi, gratis, dan mendukung penuh PostgreSQL standar Data Analyst (`WHERE`, `GROUP BY`, `JOIN`, `CTE`, `Window Functions`).
- **Supabase sebagai Backend Game:** Menyimpan akun pemain, progres peta level, bintang, XP, pangkat (rank), streak harian, badge/achievement, leaderboard, dan riwayat submisi.
- **Zero Direct User Query ke Supabase:** Query SQL pemain **TIDAK PERNAH** dijalankan ke database utama Supabase.

---

## 2. Tema Multi-Chapter Progresif

Game dibagi menjadi **3 Chapter utama** (total minimal **15–18 level awal**, 5–6 level per chapter) yang secara bertahap membawa pemain dari dasar SQL hingga kasus nyata Data Analyst:

| Chapter | Dunia / Scene 2D | NPC Pemberi Misi | Materi SQL | Contoh Mekanik Visual |
| :--- | :--- | :--- | :--- | :--- |
| **Ch. 1: Ruang Kelas** (`classroom`) | Ruang kelas dengan 5–6 murid kartun, papan tulis, meja belajar | Bu Sari (Wali Kelas) | `SELECT`, `WHERE`, `AND/OR`, `ORDER BY`, `LIMIT`, `LIKE` | Murid yang tertarik query maju ke depan & angkat tangan |
| **Ch. 2: Kafe & Toko Kampus** (`cafe_shop`) | Konter kafe, barista, etalase menu, pelanggan & papan omzet | Mas Raka (Pemilik Kafe) | `COUNT`, `SUM`, `AVG`, `MIN/MAX`, `GROUP BY`, `HAVING` | Menu terlaris tersorot spotlight & angka agregasi tampil di papan kasir |
| **Ch. 3: Kantor Startup Data** (`analyst_office`) | Ruang kantor startup, tim produk/marketing, layar proyektor data | Mbak Nadia (Lead Data Analyst) | `INNER/LEFT JOIN`, `CASE WHEN`, `Subquery`, `CTE`, `RANK/ROW_NUMBER`, `Cohort` | Karyawan/tim terkait tampil di panggung presentasi & podium peringkat muncul di layar |

---

## 3. Tech Stack & Standar Teknis

### Frontend & Game Engine 2D
- **Framework:** React 19 + TypeScript (strict mode) + Vite
- **Routing:** React Router v7
- **Styling & UI:** Tailwind CSS + shadcn/ui (Radix UI) + Lucide Icons
- **Animasi 2D & Game Feel:**
  - `motion` (Framer Motion) untuk transisi karakter maju/mundur, bounce, shake saat error, speech bubble, dan transisi antar level
  - Custom **SVG 2D Illustrated Characters & Rooms** (ringan, tajam di semua resolusi, mudah ganti ekspresi: `idle`, `selected`, `happy`, `confused`)
  - `canvas-confetti` untuk selebrasi kemenangan level
- **Efek Suara (SFX):** Web Audio API synthesizer ringan atau file audio ringkas (`.mp3`/`.ogg`) untuk: klik UI, karakter maju, jawaban benar/fanfare, jawaban salah/boing, unlock badge — dilengkapi tombol **Mute/Unmute** global (tersimpan di `localStorage`).
- **SQL Editor:** CodeMirror 6 (`@uiw/react-codemirror` + `@codemirror/lang-sql` dialek PostgreSQL) dengan:
  - Autocomplete nama tabel & kolom aktif
  - Shortcut `Ctrl+Enter` / `Cmd+Enter` untuk jalankan query
  - Opsi bantuan tombol cepat (clickable SQL keyword/column chips) agar pemula di Chapter 1 tidak kesulitan
- **In-Browser SQL Engine:** `@electric-sql/pglite` di dalam **Web Worker** (timeout guard 5 detik + reset sandbox bersih per eksekusi)
- **State & Data Fetching:** TanStack Query (Supabase) + Zustand (state game stage, audio mute, editor)

### Backend & Deployment
- **Backend-as-a-Service:** Supabase (PostgreSQL, Auth, Row Level Security, RPC, Migrations)
- **Version Control:** Git + GitHub
- **Hosting & CI/CD:** Vercel (Auto-deploy Production dari branch `main`, Preview per PR)

---

## 4. Arsitektur Game & Scene Binding Engine

```text
[Browser / React SPA]
 ├── Game Stage 2D (SVG Room + Animated Characters + NPC Dialog + SFX)
 ├── Scene Binding Layer
 │    ├── Memetakan hasil rows SQL → state visual karakter (selected / podium / metric)
 │    └── Menentukan dialog reaksi NPC (correct / too_many_rows / wrong_entity / empty / syntax_error)
 ├── Web Worker: PGlite Sandbox Engine
 │    ├── Seed DDL + DML dari `levels.setup_sql`
 │    ├── Eksekusi query pemain (timeout 5 detik, limit tampilan 500 baris)
 │    └── Auto-Grader (bandingkan output pemain vs `solution_sql` di sandbox bersih)
 └── Supabase Client (@supabase/supabase-js)
      ├── Auth (Guest trial + Email/Password + Google/GitHub OAuth)
      ├── World Map, Chapters, Levels & Progress Bintang
      ├── XP, Rank, Daily Streak, Badges & Leaderboard
      └── Riwayat Submisi
```

### Protokol Data-Driven `scene_config` (JSONB)
Agar level baru mudah ditambahkan tanpa menulis kode hardcoded per soal, setiap level menyimpan konfigurasi visual dalam `levels.scene_config`:

```json
{
  "theme": "classroom",
  "visual_mode": "highlight_entities",
  "match_column": "name",
  "npc": {
    "name": "Bu Sari",
    "avatar": "teacher_sari",
    "intro_dialog": "Panggil semua murid yang nilainya di atas 85 ke depan kelas!",
    "success_dialog": "Hebat! Tepat sekali, merekalah murid dengan nilai di atas 85!",
    "feedback_dialogs": {
      "empty_result": "Hmm, tidak ada murid yang maju. Cek lagi syarat WHERE kamu ya!",
      "too_many_rows": "Waduh, terlalu banyak murid yang maju! Saring datanya lebih ketat.",
      "wrong_entity": "Hampir benar, tapi ada murid yang salah terpanggil.",
      "syntax_error": "Ups! Ada kesalahan penulisan SQL. Lihat petunjuk error di bawah."
    }
  },
  "entities": [
    { "id": "andi", "match_value": "Andi", "label": "Andi", "avatar": "student_boy_1", "seat": 1, "bubble_selected": "Hadir, Bu!" },
    { "id": "budi", "match_value": "Budi", "label": "Budi", "avatar": "student_boy_2", "seat": 2, "bubble_selected": "Saya, Bu!" },
    { "id": "citra", "match_value": "Citra", "label": "Citra", "avatar": "student_girl_1", "seat": 3, "bubble_selected": "Siap, Bu!" },
    { "id": "dewi", "match_value": "Dewi", "label": "Dewi", "avatar": "student_girl_2", "seat": 4, "bubble_selected": "Hadir!" },
    { "id": "eko", "match_value": "Eko", "label": "Eko", "avatar": "student_boy_3", "seat": 5, "bubble_selected": "Saya maju!" }
  ]
}
```

Tiga mode visual yang didukung `visual_mode`:
1. **`highlight_entities`** (Ch. 1 & sebagian Ch. 3): Karakter yang nilainya cocok dengan kolom hasil SQL melangkah maju, bersinar, dan berbicara.
2. **`scoreboard_metric`** (Ch. 2): Hasil angka agregasi (`SUM`, `COUNT`, `AVG`) ditampilkan langsung di papan kasir/papan tulis kafe, disertai barang/menu yang tersorot.
3. **`podium_rank`** (Ch. 2 & Ch. 3): Hasil berurutan (`ORDER BY`, `LIMIT`, `RANK()`) menempatkan entitas ke podium juara 1–2–3 atau layar presentasi kantor.

### Aturan Auto-Grading & Sistem Bintang (1–3 Bintang)
- **Grading:** Bandingkan output pemain terhadap `solution_sql` pada sandbox PGlite bersih, mengikuti `grading_config` (`order_sensitive`, `strict_column_names`, `float_tolerance`).
- **Perhitungan Bintang:**
  - ⭐ **1 Bintang:** Misi berhasil diselesaikan (meskipun memakai banyak percobaan atau hint).
  - ⭐⭐ **2 Bintang:** Selesai dalam `<= 3` percobaan tanpa melihat solusi akhir.
  - ⭐⭐⭐ **3 Bintang:** Selesai dalam `<= 2` percobaan dan `0` hint terpakai.
- **XP & Pangkat Pemain:**
  - Setiap level memberi `base_xp` (mis. 50–150 XP) + bonus bintang.
  - Pangkat otomatis berdasarkan total XP: *Data Rookie* → *Query Scout* → *Junior Analyst* → *SQL Detective* → *Data Wizard* → *Chief Data Officer*.

---

## 5. Desain Database Supabase & Keamanan (RLS)

Semua perubahan skema wajib ditulis di `supabase/migrations/`.

### Skema Tabel Inti

1. **`profiles`**
   - `id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `username text UNIQUE NOT NULL`
   - `avatar_id text NOT NULL DEFAULT 'analyst_1'`
   - `total_xp integer NOT NULL DEFAULT 0`
   - `total_stars integer NOT NULL DEFAULT 0`
   - `current_streak integer NOT NULL DEFAULT 0`
   - `longest_streak integer NOT NULL DEFAULT 0`
   - `last_played_date date`
   - `created_at timestamptz DEFAULT now()`
   - Trigger otomatis membuat baris `profiles` saat user baru mendaftar.

2. **`chapters`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `slug text UNIQUE NOT NULL` (`classroom`, `cafe_shop`, `analyst_office`)
   - `title text NOT NULL`
   - `subtitle text NOT NULL`
   - `theme text NOT NULL`
   - `order_index integer NOT NULL`
   - `required_stars integer NOT NULL DEFAULT 0`
   - `is_published boolean NOT NULL DEFAULT true`

3. **`levels`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE`
   - `slug text UNIQUE NOT NULL`
   - `order_index integer NOT NULL`
   - `title text NOT NULL`
   - `difficulty text NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced'))`
   - `topics text[] NOT NULL DEFAULT '{}'`
   - `mission_brief text NOT NULL`
   - `setup_sql text NOT NULL` (DDL + DML seed untuk level ini)
   - `schema_preview jsonb NOT NULL DEFAULT '[]'` (metadata tabel & kolom untuk kartu tabel + autocomplete)
   - `scene_config jsonb NOT NULL` (konfigurasi karakter, NPC, dialog reaksi, visual_mode)
   - `starter_sql text NOT NULL DEFAULT ''`
   - `solution_sql text NOT NULL`
   - `hints jsonb NOT NULL DEFAULT '[]'`
   - `explanation_md text NOT NULL`
   - `grading_config jsonb NOT NULL DEFAULT '{"order_sensitive": false, "strict_column_names": false, "float_tolerance": 0.01}'`
   - `base_xp integer NOT NULL DEFAULT 50`
   - `is_published boolean NOT NULL DEFAULT true`

4. **`user_level_progress`**
   - `user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
   - `level_id uuid NOT NULL REFERENCES levels(id) ON DELETE CASCADE`
   - `status text NOT NULL CHECK (status IN ('in_progress', 'completed'))`
   - `stars integer NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3)`
   - `best_sql text`
   - `attempts_count integer NOT NULL DEFAULT 1`
   - `hints_used integer NOT NULL DEFAULT 0`
   - `xp_earned integer NOT NULL DEFAULT 0`
   - `completed_at timestamptz`
   - `updated_at timestamptz DEFAULT now()`
   - `PRIMARY KEY (user_id, level_id)`

5. **`submissions`**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
   - `level_id uuid NOT NULL REFERENCES levels(id) ON DELETE CASCADE`
   - `submitted_sql text NOT NULL`
   - `is_correct boolean NOT NULL`
   - `feedback_type text` (`correct`, `empty_result`, `too_many_rows`, `wrong_entity`, `syntax_error`)
   - `execution_time_ms integer`
   - `created_at timestamptz DEFAULT now()`

6. **`badges` & `user_badges`**
   - `badges`: `id text PRIMARY KEY`, `title text`, `description text`, `icon text`, `xp_reward integer`
   - `user_badges`: `user_id uuid`, `badge_id text`, `unlocked_at timestamptz`, `PRIMARY KEY (user_id, badge_id)`
   - Contoh badge awal: `first_query`, `classroom_master` (semua level Ch.1 selesai), `perfect_3_stars`, `no_hint_hero`, `streak_3_days`, `join_ninja`, `sql_champion`.

### Keamanan (RLS & RPC — WAJIB)
- Aktifkan RLS di **semua** tabel.
- `chapters`, `levels`, `badges`: bisa di-`SELECT` oleh publik/user login selama `is_published = true`.
- `user_level_progress`, `submissions`, `user_badges`: user hanya boleh akses data miliknya (`auth.uid() = user_id`).
- **Update Progres, XP, Streak & Badge via RPC (`complete_level`):**
  - Gunakan fungsi PostgreSQL `SECURITY DEFINER` (mis. `complete_level(p_level_id, p_sql, p_attempts, p_hints_used)`) agar perhitungan penambahan XP, selisih bintang jika mengulang level, update `current_streak` / `longest_streak`, dan pengecekan unlock badge berlangsung atomik & tidak bisa dimanipulasi langsung dari client via update `profiles.total_xp`.
- **Leaderboard View / RPC (`get_leaderboard`):**
  - Expose hanya kolom publik yang aman (`username`, `avatar_id`, `total_xp`, `total_stars`, `current_streak`) dengan urutan `total_xp DESC, total_stars DESC` (limit top 50 + posisi user saat ini). Jangan pernah expose email atau data privat.

---

## 6. Spesifikasi Halaman & UX

### A. Landing Page (`/`)
- Hero ceria & visual menampilkan mini-preview ruang kelas 2D interaktif (pengunjung bisa langsung klik tombol **"Coba Main Sekarang"** tanpa perlu login).
- Penjelasan singkat 3 Chapter (Ruang Kelas → Kafe Kampus → Kantor Data Analyst).

### B. World Map / Peta Level (`/map`)
- Peta progresif visual per Chapter dengan node level berurutan (terhubung garis path):
  - Node **Completed**: warna cerah + ikon 1–3 bintang.
  - Node **Current / Active**: animasi pulse + tombol "Mainkan".
  - Node **Locked**: abu-abu + ikon gembok (terbuka setelah level sebelumnya selesai, atau tersedia opsi "Sandbox Free Play" untuk langsung melompat jika user sudah mahir).
- Header status pemain: Avatar, Pangkat, XP Bar, Total Bintang, Daily Streak 🔥, dan tombol SFX Mute.

### C. Layar Game Utama (`/play/:levelSlug`)
Layout responsif yang menempatkan **Game Stage sebagai bintang utama**:
- **Bagian Atas / Kiri (Game Stage 2D — ~50–55% layar):**
  - Background ruangan 2D ilustrasi (Ruang Kelas / Kafe / Kantor).
  - Barisan karakter/objek kartun dengan animasi reaktif terhadap hasil SQL (maju, angkat tangan, ekspresi senang/bingung, speech bubble).
  - Kotak dialog NPC (Bu Sari / Mas Raka / Mbak Nadia) dengan narasi misi & feedback dinamis.
  - Tombol **Lihat Tabel Data** (drawer/tab interaktif berisi visual tabel & isi data saat ini agar pemain tahu nama kolom & isi data yang harus di-query).
- **Bagian Bawah / Kanan (SQL Console & Hasil):**
  - CodeMirror 6 SQL Editor + tombol **Jalankan (`Ctrl+Enter`)**, **Reset**, **Hint (💡)**, dan **Chip Bantuan** (`SELECT`, `FROM`, `WHERE`, nama tabel/kolom yang bisa diklik).
  - Tab **Hasil Tabel SQL** (menampilkan output mentah tabel agar pemain juga terbiasa membaca output query seperti Data Analyst sungguhan).
  - Modal **Mission Complete** saat menang: animasi bintang muncul satu per satu, XP bertambah, badge baru (jika ada), ringkasan konsep SQL yang baru dipelajari, tombol **Main Lagi (Kejar 3 Bintang)** atau **Level Berikutnya**.

### D. Leaderboard & Profil Pemain (`/leaderboard` & `/profile`)
- **Leaderboard:** Top 50 pemain dengan podium 3 besar (Emas, Perak, Perunggu), filter Semua Waktu / Minggu Ini, serta highlight posisi pemain saat ini.
- **Profil:** Koleksi Badge/Achievement (terbuka & terkunci), statistik per Chapter, progres pangkat Data Analyst, dan pengaturan avatar/username.

### E. Mode Guest vs Login
- Pemain tanpa login dapat langsung memainkan **Chapter 1 (minimal 3 level pertama)** dengan progres tersimpan sementara di `localStorage`.
- Saat login/daftar (Email atau Google/GitHub via Supabase Auth), tawarkan sinkronisasi progres Guest ke akun Supabase agar hasil main tidak hilang.

---

## 7. Struktur Folder Proyek

```text
.
├── AGENT.md
├── .env.example
├── .gitignore
├── vercel.json
├── package.json
├── index.html
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   └── 0001_initial_game_schema.sql
│   └── seed.sql                 # Seed 3 Chapter, 15-18 Level, & daftar Badges
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── components/
    │   ├── ui/                  # shadcn/ui components
    │   └── layout/              # GameNavbar, AudioToggle, AuthModal
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts
    │   │   └── database.types.ts
    │   ├── audio/
    │   │   └── sfx.ts           # Sound effects manager + mute state
    │   └── sql-engine/
    │       ├── pglite.worker.ts # Web Worker PGlite sandbox
    │       ├── engine.ts        # Promise wrapper + 5s timeout guard
    │       ├── grader.ts        # Auto-grading + star calculator + feedback classifier
    │       └── scene-binder.ts  # Memetakan hasil SQL → aksi visual karakter 2D
    ├── features/
    │   ├── auth/                # AuthContext, Login/Register, Guest sync
    │   ├── map/                 # WorldMap, ChapterSection, LevelNode
    │   ├── game/
    │   │   ├── GamePlayPage.tsx
    │   │   ├── stage/
    │   │   │   ├── ClassroomScene.tsx
    │   │   │   ├── CafeScene.tsx
    │   │   │   ├── OfficeScene.tsx
    │   │   │   ├── CharacterSprite.tsx  # Karakter SVG dengan state ekspresi & animasi
    │   │   │   └── NpcDialogBox.tsx
    │   │   ├── console/
    │   │   │   ├── SqlEditor.tsx        # CodeMirror 6 + helper chips
    │   │   │   ├── TableInspector.tsx   # Kartu skema & preview isi tabel
    │   │   │   └── ResultTable.tsx
    │   │   └── modals/
    │   │       └── VictoryModal.tsx     # Bintang, XP, Badge unlock, Confetti
    │   ├── leaderboard/         # Podium Top 3 & Leaderboard Table
    │   └── profile/             # Rank progress, Badges gallery, Avatar picker
    └── types/
        └── game.ts
```

---

## 8. Workflow Git, Environment & Deployment Vercel

### A. Environment Variables
Buat `.env.example` (di-commit ke Git) dan `.env.local` (JANGAN di-commit):

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<supabase-anon-public-key>
```

> **Keamanan:** Jangan pernah menyimpan `SUPABASE_SERVICE_ROLE_KEY` di frontend atau file yang di-commit ke Git.

### B. Standar Git Workflow
- Branch utama: `main` (selalu siap deploy).
- Branch kerja: `feat/<nama-fitur>`, `fix/<nama-bug>`, `chore/<tugas>`.
- Format commit (Conventional Commits):
  - `feat(stage): tambah animasi 5 murid maju di ClassroomScene`
  - `feat(engine): hubungkan output PGlite ke scene-binder dan grader`
  - `chore(supabase): tambah RPC complete_level dan seed chapter 1-3`
- Pastikan `.gitignore` mengecualikan `node_modules/`, `dist/`, `.env`, `.env.local`, `.vercel/`.
- Wajib lulus `npm run typecheck`, `npm run lint`, dan `npm run build` sebelum push.

### C. Konfigurasi Vercel (`vercel.json`)
Agar client-side routing (`/map`, `/play/:slug`, `/leaderboard`, `/profile`) tidak 404 saat halaman di-refresh:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### D. Checklist Deploy ke Vercel + Supabase
1. Push kode ke GitHub (`git push -u origin main`).
2. Import repositori di Vercel Dashboard (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Isi Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) di Vercel Project Settings untuk **Production** & **Preview**.
4. Di **Supabase Dashboard -> Authentication -> URL Configuration**:
   - Set **Site URL** ke `https://<nama-app>.vercel.app`.
   - Tambahkan **Redirect URLs**:
     - `http://localhost:5173/**`
     - `https://<nama-app>.vercel.app/**`
     - `https://*-<user-atau-team>.vercel.app/**`
5. Terapkan migrasi dan seed ke Supabase produksi (`supabase db push` atau jalankan `migrations` + `seed.sql` di SQL Editor Supabase).

---

## 9. Tahapan Pengerjaan (Roadmap untuk Agent)

Kerjakan secara berurutan dan verifikasi tiap fase sebelum lanjut:

1. **Fase 1 — Scaffolding & Desain Dasar**
   - Inisialisasi React + Vite + TypeScript + Tailwind CSS + shadcn/ui + `motion` + `canvas-confetti` + CodeMirror 6 + `@electric-sql/pglite`.
   - Buat `.gitignore`, `.env.example`, `vercel.json`, dan desain palet warna ceria namun rapi untuk game edukasi.
2. **Fase 2 — Supabase Schema, RLS, RPC & Seed 3 Chapter**
   - Buat migrasi SQL lengkap (`profiles`, `chapters`, `levels`, `user_level_progress`, `submissions`, `badges`, `user_badges`, RLS, RPC `complete_level`, dan `get_leaderboard`).
   - Buat `supabase/seed.sql` berisi **3 Chapter** (Ruang Kelas, Kafe Kampus, Kantor Startup Data), **15–18 level lengkap** beserta `setup_sql`, `solution_sql`, `scene_config`, dan daftar badges.
3. **Fase 3 — In-Browser SQL Engine, Grader & Scene Binder**
   - Bangun `pglite.worker.ts` (eksekusi terisolasi + timeout 5 detik + reset sandbox).
   - Bangun `grader.ts` (grading + klasifikasi jenis kesalahan untuk dialog NPC + kalkulasi 1–3 bintang) dan `scene-binder.ts` (mapping baris SQL ke state animasi karakter/podium/papan skor).
   - Tulis unit test (Vitest) untuk `grader.ts` dan `scene-binder.ts`.
4. **Fase 4 — Game Stage 2D & Layar Bermain (`/play/:levelSlug`)**
   - Bangun `ClassroomScene`, `CafeScene`, `OfficeScene`, `CharacterSprite` (SVG kartun dengan ekspresi `idle`/`selected`/`happy`/`confused`), dan `NpcDialogBox`.
   - Integrasikan `SqlEditor`, `TableInspector`, `ResultTable`, `sfx.ts` (Web Audio SFX + mute toggle), dan `VictoryModal` (confetti + bintang + XP).
5. **Fase 5 — World Map, Auth & Sinkronisasi Guest**
   - Bangun halaman `/` (Landing + Quick Play) dan `/map` (Peta Level lintas 3 Chapter dengan status bintang & kunci).
   - Integrasikan Supabase Auth + fallback Guest mode di `localStorage` beserta migrasi progres saat login.
6. **Fase 6 — Leaderboard, Profil & Badges**
   - Bangun `/leaderboard` (Podium Top 3 + tabel peringkat) dan `/profile` (Pangkat Data Analyst, koleksi badges, streak, ganti avatar).
7. **Fase 7 — QA, Polish & Deploy**
   - Verifikasi semua level di Chapter 1–3 dapat diselesaikan dengan `solution_sql`-nya dan memicu animasi karakter yang tepat.
   - Uji responsivitas desktop/tablet/mobile, tombol mute SFX, dan performa loading.
   - Jalankan `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build`, lalu commit, push ke GitHub, dan deploy ke Vercel.

---

## 10. Aturan Kerja & Guardrails untuk AI Agent

- **Game Feel Adalah Prioritas:** Setiap kali user menekan "Jalankan Query", panggung 2D **harus selalu memberi respon visual yang jelas** (karakter bergerak, angka di papan berubah, atau NPC bereaksi terhadap error) — jangan hanya memperbarui tabel teks.
- **Keamanan Sandbox:** Query pemain wajib berjalan di Web Worker PGlite dengan batas waktu maksimal 5 detik dan batas tampilan baris (500 baris) agar tab browser tidak pernah hang.
- **Anti-Cheat Skor Ringan:** Jangan update `total_xp` atau `total_stars` langsung dari client; selalu lewat RPC `complete_level` di Supabase.
- **Aset Visual Ringan:** Gunakan ilustrasi SVG modular buatan sendiri yang bersih & ringan (tanpa ketergantungan URL gambar eksternal yang rawan mati) sehingga bundle tetap cepat di Vercel.
- **Validasi Seed Level:** Pastikan setiap `setup_sql` dan `solution_sql` di `seed.sql` sudah diuji berjalan tanpa error di PGlite sebelum fase QA ditutup.
- **Fallback Konfigurasi:** Jika `.env.local` Supabase belum diisi saat development lokal, aplikasi tetap bisa dimainkan dalam **Demo/Guest Mode** lokal untuk Chapter 1 sambil menampilkan banner info setup Supabase (tidak crash layar putih).
