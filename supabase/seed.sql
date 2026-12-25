-- SQL Quest: Seed Chapters, Badges & Sample Level Records
-- Catatan: Kurikulum lengkap 15 level (setup_sql, scene_config, hints) juga dibundel di src/data/curriculum.ts
-- agar Mode Guest/Demo berjalan langsung, dan tabel ini menjadi referensi FK untuk progres & XP di Supabase.

INSERT INTO public.chapters (id, slug, title, subtitle, theme, order_index, required_stars) VALUES
  ('ch-1', 'classroom', 'Chapter 1: Ruang Kelas', 'Panggil murid yang tepat dengan SELECT, WHERE, ORDER BY, dan LIKE', 'classroom', 1, 0),
  ('ch-2', 'cafe_shop', 'Chapter 2: Kafe Kampus', 'Bantu kasir menghitung omzet & menu terlaris dengan agregasi SQL', 'cafe_shop', 2, 0),
  ('ch-3', 'analyst_office', 'Chapter 3: Kantor Startup Data', 'Pecahkan kasus Data Analyst nyata dengan JOIN, CTE, Window Function & Funnel', 'analyst_office', 3, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.badges (id, title, description, icon, xp_reward) VALUES
  ('first_query', 'Query Pertama', 'Menyelesaikan misi SQL pertama di SQL Quest', 'sparkles', 50),
  ('classroom_master', 'Bintang Kelas', 'Menyelesaikan seluruh 5 misi di Chapter 1: Ruang Kelas', 'graduation', 100),
  ('cafe_master', 'Juragan Kafe', 'Menyelesaikan seluruh 5 misi di Chapter 2: Kafe Kampus', 'coffee', 150),
  ('analyst_master', 'Data Analyst Pro', 'Menyelesaikan seluruh 5 misi di Chapter 3: Kantor Startup', 'briefcase', 250),
  ('perfect_3_stars', 'Sempurna!', 'Meraih 3 bintang pada minimal 3 level berbeda', 'star', 100),
  ('streak_3_days', 'Konsisten 3 Hari', 'Menjaga streak belajar SQL 3 hari berturut-turut', 'flame', 120),
  ('sql_champion', 'Juara SQL Quest', 'Menuntaskan seluruh 15 misi dari Ruang Kelas sampai Startup', 'trophy', 300)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.levels (
  id, chapter_id, slug, order_index, title, difficulty, topics, mission_brief,
  setup_sql, scene_config, starter_sql, solution_sql, explanation_md, base_xp
) VALUES
  ('lvl-1-1', 'ch-1', 'ch1-panggil-juara', 1, 'Panggil Murid Nilai Tinggi', 'beginner', ARRAY['SELECT','WHERE'], 'Panggil nama murid dengan score > 85', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT name FROM students WHERE score > 85;', 'Filter dengan WHERE', 50),
  ('lvl-1-2', 'ch-1', 'ch1-klub-seni', 2, 'Anggota Klub Seni', 'beginner', ARRAY['WHERE','IN'], 'Panggil murid hobi Musik atau Menggambar', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT name FROM students WHERE hobby IN (''Musik'', ''Menggambar'');', 'Filter dengan IN', 60),
  ('lvl-1-3', 'ch-1', 'ch1-rajin-berprestasi', 3, 'Murid Teladan Kelas', 'beginner', ARRAY['WHERE','AND'], 'Score >= 80 dan attendance_pct >= 90', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT name FROM students WHERE score >= 80 AND attendance_pct >= 90;', 'Gabung syarat dengan AND', 70),
  ('lvl-1-4', 'ch-1', 'ch1-top-3-kelas', 4, 'Podium 3 Besar Kelas', 'beginner', ARRAY['ORDER BY','LIMIT'], '3 murid nilai tertinggi', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT name, score FROM students ORDER BY score DESC LIMIT 3;', 'Urutkan dan batasi hasil', 80),
  ('lvl-1-5', 'ch-1', 'ch1-cari-inisial', 5, 'Misteri Inisial Nama', 'beginner', ARRAY['WHERE','LIKE'], 'Nama berawalan C atau D', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT name FROM students WHERE name LIKE ''C%'' OR name LIKE ''D%'';', 'Pencarian pola dengan LIKE', 90),
  ('lvl-2-1', 'ch-2', 'ch2-total-omzet', 6, 'Hitung Total Omzet Kafe', 'intermediate', ARRAY['SUM'], 'Total omzet cafe_orders', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT SUM(total_price) AS total_omzet FROM cafe_orders;', 'Agregasi SUM', 90),
  ('lvl-2-2', 'ch-2', 'ch2-pesanan-per-kategori', 7, 'Pesanan per Kategori', 'intermediate', ARRAY['COUNT','GROUP BY'], 'Jumlah pesanan per kategori', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT category, COUNT(*) AS total_orders FROM cafe_orders GROUP BY category;', 'COUNT + GROUP BY', 100),
  ('lvl-2-3', 'ch-2', 'ch2-menu-terlaris', 8, 'Top 3 Menu Terlaris', 'intermediate', ARRAY['SUM','GROUP BY','ORDER BY','LIMIT'], 'Top 3 menu berdasarkan SUM(qty)', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT item_name, SUM(qty) AS total_qty FROM cafe_orders GROUP BY item_name ORDER BY total_qty DESC, item_name ASC LIMIT 3;', 'Top-N agregasi', 110),
  ('lvl-2-4', 'ch-2', 'ch2-rata-harga', 9, 'Rata-Rata Harga Menu', 'intermediate', ARRAY['AVG','GROUP BY'], 'Rata-rata harga per kategori', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT category, ROUND(AVG(price), 2) AS avg_price FROM menu_items GROUP BY category;', 'AVG + ROUND', 110),
  ('lvl-2-5', 'ch-2', 'ch2-menu-bintang-having', 10, 'Menu Pendapatan Tinggi', 'intermediate', ARRAY['GROUP BY','HAVING'], 'Menu dengan SUM(total_price) > 100000', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT item_name FROM cafe_orders GROUP BY item_name HAVING SUM(total_price) > 100000;', 'Filter grup dengan HAVING', 120),
  ('lvl-3-1', 'ch-3', 'ch3-join-divisi', 11, 'Kumpulkan Tim Analytics', 'advanced', ARRAY['INNER JOIN'], 'Karyawan divisi Analytics', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT e.name FROM employees e INNER JOIN departments d ON e.dept_id = d.id WHERE d.dept_name = ''Analytics'';', 'Relasi tabel dengan JOIN', 130),
  ('lvl-3-2', 'ch-3', 'ch3-top-closer', 12, 'Podium Top Closer Startup', 'advanced', ARRAY['INNER JOIN','GROUP BY'], 'Top 3 karyawan total won deals', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT e.name, SUM(d.amount) AS total_won FROM employees e INNER JOIN deals d ON e.id = d.employee_id WHERE d.status = ''won'' GROUP BY e.name ORDER BY total_won DESC LIMIT 3;', 'JOIN + agregasi', 140),
  ('lvl-3-3', 'ch-3', 'ch3-di-atas-rata-rata', 13, 'Performa di Atas Rata-Rata', 'advanced', ARRAY['CTE','Subquery'], 'Total won di atas rata-rata tim', '-- managed in client curriculum', '{}'::jsonb, '', 'WITH emp_totals AS (SELECT e.name, SUM(d.amount) AS total_won FROM employees e JOIN deals d ON e.id = d.employee_id WHERE d.status = ''won'' GROUP BY e.name) SELECT name FROM emp_totals WHERE total_won > (SELECT AVG(total_won) FROM emp_totals);', 'Analisis bertahap CTE', 150),
  ('lvl-3-4', 'ch-3', 'ch3-window-rank', 14, 'Peringkat Window Function', 'advanced', ARRAY['Window Functions','RANK()'], 'Top 3 karyawan dengan RANK()', '-- managed in client curriculum', '{}'::jsonb, '', 'WITH emp_totals AS (SELECT e.name, SUM(d.amount) AS total_won FROM employees e JOIN deals d ON e.id = d.employee_id WHERE d.status = ''won'' GROUP BY e.name) SELECT name, total_won, RANK() OVER (ORDER BY total_won DESC) AS rank_num FROM emp_totals LIMIT 3;', 'Window Function RANK', 160),
  ('lvl-3-5', 'ch-3', 'ch3-final-boss-funnel', 15, 'Final Boss: Konversi Funnel', 'advanced', ARRAY['Self JOIN','COUNT DISTINCT'], 'Jumlah user unik signup & purchase', '-- managed in client curriculum', '{}'::jsonb, '', 'SELECT COUNT(DISTINCT s.user_id) AS converted_users FROM user_events s INNER JOIN user_events p ON s.user_id = p.user_id WHERE s.event_type = ''signup'' AND p.event_type = ''purchase'';', 'Analisis funnel', 200)
ON CONFLICT (id) DO NOTHING;
