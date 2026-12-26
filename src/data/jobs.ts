import type { JobContract } from '@/types/game';

export const JOB_CONTRACTS: JobContract[] = [
  // =========================================================================
  // 1. BPBD JAWA TENGAH — PEMERINTAHAN & TANGGAP BENCANA
  // =========================================================================
  {
    id: 'job-bpbd',
    slug: 'bpbd-jawa-tengah',
    organization: 'BPBD Jawa Tengah',
    city: 'Semarang',
    sector: 'pemerintahan',
    sectorLabel: 'Pemerintahan & Sosial',
    accentColor: '#FF5E7E',
    summary:
      'Analisis laporan kejadian bencana, jumlah warga mengungsi, dan audit posko prioritas yang belum menerima bantuan obat-obatan.',
    datasetContext:
      'Pusdalops BPBD Jawa Tengah menerima laporan harian dari berbagai kabupaten/kota dan perlu memetakan dampak bencana serta distribusi logistik posko.',
    setupSql: `
CREATE TABLE disaster_reports (
  report_id INTEGER PRIMARY KEY,
  district TEXT NOT NULL,
  disaster_type TEXT NOT NULL,
  alert_status TEXT NOT NULL,
  evacuees INTEGER NOT NULL,
  report_date TEXT NOT NULL
);

CREATE TABLE shelters (
  shelter_id INTEGER PRIMARY KEY,
  shelter_name TEXT NOT NULL,
  district TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  occupancy INTEGER NOT NULL
);

CREATE TABLE aid_logs (
  aid_id INTEGER PRIMARY KEY,
  shelter_id INTEGER NOT NULL REFERENCES shelters(shelter_id),
  aid_type TEXT NOT NULL,
  packages INTEGER NOT NULL
);

INSERT INTO disaster_reports (report_id, district, disaster_type, alert_status, evacuees, report_date) VALUES
  (1, 'Demak', 'Banjir', 'Siaga 1', 420, '2026-02-01'),
  (2, 'Kudus', 'Banjir', 'Siaga 1', 280, '2026-02-01'),
  (3, 'Banjarnegara', 'Longsor', 'Siaga 1', 150, '2026-02-02'),
  (4, 'Pati', 'Banjir', 'Siaga 2', 190, '2026-02-02'),
  (5, 'Pekalongan', 'Rob', 'Siaga 1', 85, '2026-02-03'),
  (6, 'Wonosobo', 'Longsor', 'Siaga 2', 60, '2026-02-03'),
  (7, 'Grobogan', 'Banjir', 'Siaga 1', 310, '2026-02-04'),
  (8, 'Cilacap', 'Angin Kencang', 'Siaga 2', 45, '2026-02-04');

INSERT INTO shelters (shelter_id, shelter_name, district, capacity, occupancy) VALUES
  (1, 'Posko Balai Desa Karanganyar', 'Demak', 200, 220),
  (2, 'Posko GOR Kudus', 'Kudus', 300, 280),
  (3, 'Posko SD Negeri 2 Karangkobar', 'Banjarnegara', 120, 130),
  (4, 'Posko Masjid Agung Grobogan', 'Grobogan', 250, 250),
  (5, 'Posko Gedung Serbaguna Pati', 'Pati', 200, 140);

INSERT INTO aid_logs (aid_id, shelter_id, aid_type, packages) VALUES
  (1, 1, 'Sembako', 150),
  (2, 1, 'Obat-obatan', 40),
  (3, 2, 'Sembako', 200),
  (4, 3, 'Sembako', 90),
  (5, 4, 'Selimut', 120),
  (6, 5, 'Obat-obatan', 30);
`,
    schemaPreview: [
      {
        tableName: 'disaster_reports',
        description: 'Laporan kejadian bencana per wilayah di Jawa Tengah',
        columns: [
          { name: 'report_id', type: 'INTEGER', key: 'PK' },
          { name: 'district', type: 'TEXT' },
          { name: 'disaster_type', type: 'TEXT' },
          { name: 'alert_status', type: 'TEXT' },
          { name: 'evacuees', type: 'INTEGER' },
          { name: 'report_date', type: 'TEXT' },
        ],
      },
      {
        tableName: 'shelters',
        description: 'Data posko pengungsian beserta kapasitas & jumlah penghuni saat ini',
        columns: [
          { name: 'shelter_id', type: 'INTEGER', key: 'PK' },
          { name: 'shelter_name', type: 'TEXT' },
          { name: 'district', type: 'TEXT' },
          { name: 'capacity', type: 'INTEGER' },
          { name: 'occupancy', type: 'INTEGER' },
        ],
      },
      {
        tableName: 'aid_logs',
        description: 'Log penyaluran bantuan logistik ke tiap posko',
        columns: [
          { name: 'aid_id', type: 'INTEGER', key: 'PK' },
          { name: 'shelter_id', type: 'INTEGER', key: 'FK' },
          { name: 'aid_type', type: 'TEXT' },
          { name: 'packages', type: 'INTEGER' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-bpbd-1',
        orderIndex: 1,
        title: 'Wilayah Prioritas Siaga 1',
        difficulty: 'beginner',
        topics: ['WHERE', 'AND', 'ORDER BY'],
        requesterName: 'Pak Hendro',
        requesterRole: 'Koordinator Pusdalops BPBD',
        ticketMessage:
          "Tolong tarik daftar wilayah (`district`) dan jumlah pengungsi (`evacuees`) dari `disaster_reports` yang statusnya `'Siaga 1'` DAN jumlah pengungsinya lebih dari 100 jiwa, urutkan dari pengungsi terbanyak!",
        expectedColumnsNote: '2 kolom: district, evacuees (urut DESC)',
        solutionSql:
          "SELECT district, evacuees FROM disaster_reports WHERE alert_status = 'Siaga 1' AND evacuees > 100 ORDER BY evacuees DESC;",
        hints: [
          "Saring dua kondisi sekaligus: alert_status = 'Siaga 1' AND evacuees > 100",
          'Urutkan dengan ORDER BY evacuees DESC;',
        ],
        explanationMd:
          'Filter gabungan `WHERE ... AND ...` dengan `ORDER BY DESC` membantu tim tanggap darurat langsung memprioritaskan daerah paling terdampak.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 100,
        helperChips: ['disaster_reports', "alert_status = 'Siaga 1'", 'evacuees > 100', 'ORDER BY DESC'],
      },
      {
        id: 'job-bpbd-2',
        orderIndex: 2,
        title: 'Total Pengungsi per Jenis Bencana',
        difficulty: 'intermediate',
        topics: ['GROUP BY', 'SUM', 'ORDER BY'],
        requesterName: 'Bu Rina',
        requesterRole: 'Kepala Bidang Kedaruratan',
        ticketMessage:
          'Untuk laporan gubernur sore ini, hitung total warga mengungsi (`SUM(evacuees)`) untuk setiap jenis bencana (`disaster_type`) di `disaster_reports`, urutkan dari yang paling besar!',
        expectedColumnsNote: '2 kolom: disaster_type, total_evacuees (urut DESC)',
        solutionSql:
          'SELECT disaster_type, SUM(evacuees) AS total_evacuees FROM disaster_reports GROUP BY disaster_type ORDER BY total_evacuees DESC;',
        hints: [
          'Kelompokkan berdasarkan disaster_type menggunakan GROUP BY.',
          'Jumlahkan evacuees dengan SUM(evacuees) lalu urutkan DESC.',
        ],
        explanationMd:
          'Agregasi per kategori bencana menunjukkan bahwa Banjir menyumbang proporsi pengungsi terbesar (1.200 jiwa).',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 130,
        helperChips: ['disaster_type', 'SUM(evacuees)', 'GROUP BY', 'ORDER BY DESC'],
      },
      {
        id: 'job-bpbd-3',
        orderIndex: 3,
        title: 'Audit Posko Penuh Tanpa Obat-obatan',
        difficulty: 'advanced',
        topics: ['LEFT JOIN', 'IS NULL', 'WHERE'],
        requesterName: 'dr. Bagus',
        requesterRole: 'Tim Medis Tanggap Darurat',
        ticketMessage:
          "Kritis! Cari `shelter_name` dari `shelters` yang kapasitasnya sudah penuh/melebihi kapasitas (`occupancy >= capacity`) DAN **belum pernah menerima** bantuan `'Obat-obatan'` di `aid_logs`!",
        expectedColumnsNote: '1 kolom: shelter_name',
        solutionSql:
          "SELECT s.shelter_name FROM shelters s LEFT JOIN aid_logs a ON s.shelter_id = a.shelter_id AND a.aid_type = 'Obat-obatan' WHERE s.occupancy >= s.capacity AND a.aid_id IS NULL;",
        hints: [
          "Gunakan LEFT JOIN aid_logs a ON s.shelter_id = a.shelter_id AND a.aid_type = 'Obat-obatan'",
          'Saring di WHERE: s.occupancy >= s.capacity AND a.aid_id IS NULL;',
        ],
        explanationMd:
          'Anti-Join (`LEFT JOIN ... WHERE a.aid_id IS NULL`) menemukan 2 posko penuh (SDN 2 Karangkobar & Masjid Agung Grobogan) yang belum tersentuh pengiriman obat!',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 180,
        helperChips: ['LEFT JOIN aid_logs', "a.aid_type = 'Obat-obatan'", 'occupancy >= capacity', 'a.aid_id IS NULL'],
      },
    ],
  },

  // =========================================================================
  // 2. RSUD HARAPAN SEHAT — KESEHATAN & MANAJEMEN RUMAH SAKIT
  // =========================================================================
  {
    id: 'job-rsud',
    slug: 'rsud-harapan-sehat',
    organization: 'RSUD Harapan Sehat',
    city: 'Yogyakarta',
    sector: 'kesehatan',
    sectorLabel: 'Kesehatan',
    accentColor: '#B8F229',
    summary:
      'Analisis beban kunjungan poliklinik, rata-rata lama rawat inap (ALOS), dan deteksi pasien readmission untuk peningkatan mutu layanan.',
    datasetContext:
      'Tim Rekam Medis RSUD Harapan Sehat membutuhkan ringkasan data kunjungan pasien bulan berjalan guna mengoptimalkan jadwal dokter & kapasitas kamar.',
    setupSql: `
CREATE TABLE clinics (
  clinic_id INTEGER PRIMARY KEY,
  clinic_name TEXT NOT NULL
);

CREATE TABLE patients (
  patient_id INTEGER PRIMARY KEY,
  patient_name TEXT NOT NULL,
  age INTEGER NOT NULL
);

CREATE TABLE visits (
  visit_id INTEGER PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES patients(patient_id),
  clinic_id INTEGER NOT NULL REFERENCES clinics(clinic_id),
  stay_days INTEGER NOT NULL,
  status TEXT NOT NULL
);

INSERT INTO clinics (clinic_id, clinic_name) VALUES
  (1, 'Poli Jantung'),
  (2, 'Poli Anak'),
  (3, 'Poli Penyakit Dalam'),
  (4, 'IGD');

INSERT INTO patients (patient_id, patient_name, age) VALUES
  (1, 'Bpk. Slamet', 58),
  (2, 'Ibu Kartini', 62),
  (3, 'Ananda Rafa', 7),
  (4, 'Sdr. Dimas', 29),
  (5, 'Ibu Lestari', 45),
  (6, 'Bpk. Wahyu', 51);

INSERT INTO visits (visit_id, patient_id, clinic_id, stay_days, status) VALUES
  (1, 1, 1, 5, 'Discharged'),
  (2, 1, 1, 4, 'Discharged'),
  (3, 2, 3, 6, 'Discharged'),
  (4, 3, 2, 2, 'Discharged'),
  (5, 4, 4, 1, 'Discharged'),
  (6, 5, 3, 4, 'Discharged'),
  (7, 5, 3, 3, 'Admitted'),
  (8, 6, 1, 7, 'Discharged'),
  (9, 3, 2, 3, 'Discharged');
`,
    schemaPreview: [
      {
        tableName: 'clinics',
        description: 'Daftar poliklinik / unit layanan RSUD',
        columns: [
          { name: 'clinic_id', type: 'INTEGER', key: 'PK' },
          { name: 'clinic_name', type: 'TEXT' },
        ],
      },
      {
        tableName: 'patients',
        description: 'Master data pasien',
        columns: [
          { name: 'patient_id', type: 'INTEGER', key: 'PK' },
          { name: 'patient_name', type: 'TEXT' },
          { name: 'age', type: 'INTEGER' },
        ],
      },
      {
        tableName: 'visits',
        description: 'Catatan kunjungan & lama rawat inap (hari)',
        columns: [
          { name: 'visit_id', type: 'INTEGER', key: 'PK' },
          { name: 'patient_id', type: 'INTEGER', key: 'FK' },
          { name: 'clinic_id', type: 'INTEGER', key: 'FK' },
          { name: 'stay_days', type: 'INTEGER' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-rsud-1',
        orderIndex: 1,
        title: 'Beban Kunjungan per Poliklinik',
        difficulty: 'beginner',
        topics: ['INNER JOIN', 'COUNT', 'GROUP BY'],
        requesterName: 'dr. Amalia',
        requesterRole: 'Manajer Pelayanan Medis',
        ticketMessage:
          'Gabungkan `clinics` dan `visits` untuk menampilkan `clinic_name` dan jumlah total kunjungan (`COUNT(*)`), diurutkan dari yang paling ramai (jika seri urutkan `clinic_name ASC`)!',
        expectedColumnsNote: '2 kolom: clinic_name, total_visits',
        solutionSql:
          'SELECT c.clinic_name, COUNT(*) AS total_visits FROM clinics c INNER JOIN visits v ON c.clinic_id = v.clinic_id GROUP BY c.clinic_name ORDER BY total_visits DESC, c.clinic_name ASC;',
        hints: [
          'JOIN clinics c dan visits v pada c.clinic_id = v.clinic_id.',
          'Tambahkan GROUP BY c.clinic_name ORDER BY total_visits DESC, c.clinic_name ASC;',
        ],
        explanationMd:
          'Menghitung volume kunjungan per unit membantu manajemen mengatur rasio perawat dan dokter jaga.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 110,
        helperChips: ['INNER JOIN visits', 'COUNT(*)', 'GROUP BY', 'ORDER BY DESC, clinic_name ASC'],
      },
      {
        id: 'job-rsud-2',
        orderIndex: 2,
        title: 'Rata-Rata Lama Rawat Inap (ALOS)',
        difficulty: 'intermediate',
        topics: ['INNER JOIN', 'WHERE', 'AVG', 'ROUND'],
        requesterName: 'Bu Santi',
        requesterRole: 'Kepala Rekam Medis',
        ticketMessage:
          "Hitung rata-rata lama rawat inap (`ROUND(AVG(v.stay_days), 2)`) per `clinic_name` khusus untuk pasien yang sudah pulang (`v.status = 'Discharged'`), urut dari ALOS terlama!",
        expectedColumnsNote: '2 kolom: clinic_name, avg_stay_days (urut DESC)',
        solutionSql:
          "SELECT c.clinic_name, ROUND(AVG(v.stay_days), 2) AS avg_stay_days FROM clinics c INNER JOIN visits v ON c.clinic_id = v.clinic_id WHERE v.status = 'Discharged' GROUP BY c.clinic_name ORDER BY avg_stay_days DESC;",
        hints: [
          "Filter dulu WHERE v.status = 'Discharged' sebelum menghitung rata-rata.",
          'Hitung ROUND(AVG(v.stay_days), 2) dikelompokkan per c.clinic_name.',
        ],
        explanationMd:
          'ALOS (*Average Length of Stay*) hanya dihitung dari pasien yang sudah pulang (`Discharged`) agar pasien yang masih dirawat tidak membiaskan angka.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.1 },
        xpReward: 140,
        helperChips: ["v.status = 'Discharged'", 'ROUND(AVG(v.stay_days), 2)', 'GROUP BY', 'ORDER BY DESC'],
      },
      {
        id: 'job-rsud-3',
        orderIndex: 3,
        title: 'Deteksi Pasien Readmission',
        difficulty: 'advanced',
        topics: ['INNER JOIN', 'GROUP BY', 'HAVING COUNT'],
        requesterName: 'dr. Amalia',
        requesterRole: 'Manajer Pelayanan Medis',
        ticketMessage:
          'Untuk evaluasi mutu perawatan, tampilkan `patient_name` dan jumlah kunjungannya (`COUNT(*)`) bagi pasien yang tercatat masuk perawatan **lebih dari 1 kali**!',
        expectedColumnsNote: '2 kolom: patient_name, visit_count',
        solutionSql:
          'SELECT p.patient_name, COUNT(*) AS visit_count FROM patients p INNER JOIN visits v ON p.patient_id = v.patient_id GROUP BY p.patient_name HAVING COUNT(*) > 1;',
        hints: [
          'JOIN patients p dengan visits v pada patient_id.',
          'Kelompokkan per p.patient_name lalu saring dengan HAVING COUNT(*) > 1;',
        ],
        explanationMd:
          'Analisis *readmission* (`HAVING COUNT(*) > 1`) adalah indikator klinis penting untuk memantau pasien yang perlu tindak lanjut intensif.',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 160,
        helperChips: ['INNER JOIN visits', 'GROUP BY p.patient_name', 'HAVING COUNT(*) > 1'],
      },
    ],
  },

  // =========================================================================
  // 3. TRANSNUSANTARA LOGISTICS — TRANSPORTASI & SLA PENGIRIMAN
  // =========================================================================
  {
    id: 'job-logistik',
    slug: 'transnusantara-logistics',
    organization: 'TransNusantara Logistics',
    city: 'Surabaya',
    sector: 'logistik',
    sectorLabel: 'Transportasi & Logistik',
    accentColor: '#FF9F1C',
    summary:
      'Audit keterlambatan pengiriman antar-pulau, hitung persentase ketepatan waktu (On-Time Rate) tiap gudang, dan ranking performa sopir.',
    datasetContext:
      'Divisi Operasional Armada TransNusantara memantau kepatuhan SLA kargo dari hub Surabaya, Jakarta, dan Makassar.',
    setupSql: `
CREATE TABLE warehouses (
  warehouse_id INTEGER PRIMARY KEY,
  warehouse_city TEXT NOT NULL
);

CREATE TABLE drivers (
  driver_id INTEGER PRIMARY KEY,
  driver_name TEXT NOT NULL
);

CREATE TABLE shipments (
  shipment_code TEXT PRIMARY KEY,
  warehouse_id INTEGER NOT NULL REFERENCES warehouses(warehouse_id),
  driver_id INTEGER NOT NULL REFERENCES drivers(driver_id),
  route TEXT NOT NULL,
  weight_kg INTEGER NOT NULL,
  sla_hours INTEGER NOT NULL,
  actual_hours INTEGER NOT NULL,
  status TEXT NOT NULL
);

INSERT INTO warehouses (warehouse_id, warehouse_city) VALUES
  (1, 'Surabaya'),
  (2, 'Jakarta'),
  (3, 'Makassar');

INSERT INTO drivers (driver_id, driver_name) VALUES
  (1, 'Agus Santoso'),
  (2, 'Bambang Tri'),
  (3, 'Dedi Kurniawan'),
  (4, 'Heri Wibowo');

INSERT INTO shipments VALUES
  ('TN-001', 1, 1, 'Surabaya-Makassar', 1200, 48, 44, 'Delivered'),
  ('TN-002', 1, 2, 'Surabaya-Makassar', 950, 48, 55, 'Delivered'),
  ('TN-003', 1, 1, 'Surabaya-Makassar', 1500, 48, 60, 'Delivered'),
  ('TN-004', 2, 3, 'Jakarta-Surabaya', 800, 24, 22, 'Delivered'),
  ('TN-005', 2, 3, 'Jakarta-Bandung', 600, 12, 10, 'Delivered'),
  ('TN-006', 2, 4, 'Jakarta-Surabaya', 1100, 24, 30, 'Delivered'),
  ('TN-007', 3, 2, 'Makassar-Manado', 700, 36, 34, 'Delivered'),
  ('TN-008', 3, 4, 'Makassar-Balikpapan', 900, 36, 32, 'In Transit');
`,
    schemaPreview: [
      {
        tableName: 'warehouses',
        description: 'Hub gudang utama',
        columns: [
          { name: 'warehouse_id', type: 'INTEGER', key: 'PK' },
          { name: 'warehouse_city', type: 'TEXT' },
        ],
      },
      {
        tableName: 'drivers',
        description: 'Daftar pengemudi armada kargo',
        columns: [
          { name: 'driver_id', type: 'INTEGER', key: 'PK' },
          { name: 'driver_name', type: 'TEXT' },
        ],
      },
      {
        tableName: 'shipments',
        description: 'Log pengiriman beserta target SLA (jam) vs aktual (jam)',
        columns: [
          { name: 'shipment_code', type: 'TEXT', key: 'PK' },
          { name: 'warehouse_id', type: 'INTEGER', key: 'FK' },
          { name: 'driver_id', type: 'INTEGER', key: 'FK' },
          { name: 'route', type: 'TEXT' },
          { name: 'weight_kg', type: 'INTEGER' },
          { name: 'sla_hours', type: 'INTEGER' },
          { name: 'actual_hours', type: 'INTEGER' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-logistik-1',
        orderIndex: 1,
        title: 'Audit Keterlambatan Rute Makassar',
        difficulty: 'beginner',
        topics: ['WHERE', 'AND', '>'],
        requesterName: 'Pak Anton',
        requesterRole: 'Operations Manager',
        ticketMessage:
          "Klien mengeluh soal keterlambatan rute `'Surabaya-Makassar'`. Tarik `shipment_code` dan `actual_hours` dari `shipments` untuk rute tersebut yang terlambat (`actual_hours > sla_hours`)!",
        expectedColumnsNote: '2 kolom: shipment_code, actual_hours',
        solutionSql:
          "SELECT shipment_code, actual_hours FROM shipments WHERE route = 'Surabaya-Makassar' AND actual_hours > sla_hours;",
        hints: [
          'Kamu bisa membandingkan dua kolom langsung di SQL: actual_hours > sla_hours.',
          "Gabungkan dengan route = 'Surabaya-Makassar'.",
        ],
        explanationMd:
          'Membandingkan kolom `actual_hours > sla_hours` secara langsung di SQL memungkinkan deteksi pelanggaran SLA otomatis.',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 110,
        helperChips: ['shipments', "route = 'Surabaya-Makassar'", 'actual_hours > sla_hours'],
      },
      {
        id: 'job-logistik-2',
        orderIndex: 2,
        title: 'On-Time Rate (%) per Gudang',
        difficulty: 'intermediate',
        topics: ['INNER JOIN', 'CASE WHEN', 'ROUND'],
        requesterName: 'Bu Mega',
        requesterRole: 'VP Supply Chain',
        ticketMessage:
          'Hitung persentase pengiriman tepat waktu (`actual_hours <= sla_hours`) per `warehouse_city` (skala 0–100, dibulatkan 2 desimal) dari seluruh pengiriman di `shipments`!',
        expectedColumnsNote: '2 kolom: warehouse_city, on_time_pct',
        solutionSql:
          'SELECT w.warehouse_city, ROUND(100.0 * SUM(CASE WHEN s.actual_hours <= s.sla_hours THEN 1 ELSE 0 END) / COUNT(*), 2) AS on_time_pct FROM warehouses w INNER JOIN shipments s ON w.warehouse_id = s.warehouse_id GROUP BY w.warehouse_city;',
        hints: [
          'Hitung jumlah tepat waktu dengan SUM(CASE WHEN s.actual_hours <= s.sla_hours THEN 1 ELSE 0 END).',
          'Kalikan 100.0 lalu bagi COUNT(*), bungkus dengan ROUND(..., 2).',
        ],
        explanationMd:
          'Mengalikan dengan `100.0` (bukan integer `100`) di PostgreSQL mencegah pembagian integer terpotong menjadi 0.',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.1 },
        xpReward: 170,
        helperChips: ['100.0 * SUM(CASE WHEN ...)', 'COUNT(*)', 'ROUND(..., 2)', 'GROUP BY'],
      },
      {
        id: 'job-logistik-3',
        orderIndex: 3,
        title: 'Ranking Top 3 Armada Kargo',
        difficulty: 'advanced',
        topics: ['CTE', 'RANK() OVER', 'INNER JOIN'],
        requesterName: 'Pak Anton',
        requesterRole: 'Operations Manager',
        ticketMessage:
          "Berikan bonus untuk 3 sopir dengan total tonase (`SUM(weight_kg)`) terbesar pada pengiriman berstatus `'Delivered'`! Tampilkan `driver_name`, `total_kg`, dan `RANK() OVER (ORDER BY total_kg DESC)`!",
        expectedColumnsNote: '3 kolom: driver_name, total_kg, rank_num (Top 3)',
        solutionSql:
          "WITH totals AS (SELECT d.driver_name, SUM(s.weight_kg) AS total_kg FROM drivers d INNER JOIN shipments s ON d.driver_id = s.driver_id WHERE s.status = 'Delivered' GROUP BY d.driver_name) SELECT driver_name, total_kg, RANK() OVER (ORDER BY total_kg DESC) AS rank_num FROM totals LIMIT 3;",
        hints: [
          "Buat CTE totals: JOIN drivers & shipments, filter WHERE s.status = 'Delivered', SUM(s.weight_kg) AS total_kg.",
          'Tambahkan RANK() OVER (ORDER BY total_kg DESC) AS rank_num dan LIMIT 3.',
        ],
        explanationMd:
          'Filter `Delivered` memastikan kargo yang masih `In Transit` belum masuk perhitungan bonus bulanan.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 190,
        helperChips: ['WITH totals AS (...)', "s.status = 'Delivered'", 'RANK() OVER', 'LIMIT 3'],
      },
    ],
  },

  // =========================================================================
  // 4. DINAS LINGKUNGAN HIDUP (DLH) BANDUNG — KUALITAS UDARA & BANK SAMPAH
  // =========================================================================
  {
    id: 'job-dlh',
    slug: 'dlh-kota-bandung',
    organization: 'DLH Kota Bandung',
    city: 'Bandung',
    sector: 'lingkungan',
    sectorLabel: 'Lingkungan Hidup',
    accentColor: '#34D399',
    summary:
      'Pantau indeks kualitas udara (AQI) dari sensor kota, bandingkan polusi antar zona, dan evaluasi kinerja bank sampah daur ulang plastik.',
    datasetContext:
      'Dinas Lingkungan Hidup Kota Bandung memantau sensor IoT kualitas udara di berbagai zona serta laporan bulanan bank sampah masyarakat.',
    setupSql: `
CREATE TABLE sensors (
  sensor_id INTEGER PRIMARY KEY,
  location_name TEXT NOT NULL,
  zone TEXT NOT NULL
);

CREATE TABLE air_readings (
  reading_id INTEGER PRIMARY KEY,
  sensor_id INTEGER NOT NULL REFERENCES sensors(sensor_id),
  aqi_score INTEGER NOT NULL,
  recorded_date TEXT NOT NULL
);

CREATE TABLE waste_banks (
  bank_id INTEGER PRIMARY KEY,
  bank_name TEXT NOT NULL,
  district TEXT NOT NULL,
  recycled_kg INTEGER NOT NULL
);

INSERT INTO sensors VALUES
  (1, 'Cibaduyut Timur', 'Industri'),
  (2, 'Gedebage Raya', 'Industri'),
  (3, 'Dago Pakar', 'Taman Kota'),
  (4, 'Taman Lansia', 'Taman Kota'),
  (5, 'Antapani Tengah', 'Permukiman');

INSERT INTO air_readings VALUES
  (1, 1, 168, '2026-03-01'),
  (2, 1, 154, '2026-03-02'),
  (3, 2, 175, '2026-03-01'),
  (4, 3, 42, '2026-03-01'),
  (5, 4, 55, '2026-03-02'),
  (6, 5, 112, '2026-03-01'),
  (7, 5, 158, '2026-03-02');

INSERT INTO waste_banks VALUES
  (1, 'Bank Sampah Hijau Mandiri', 'Coblong', 840),
  (2, 'Bank Sampah Bersih Jaya', 'Antapani', 620),
  (3, 'Bank Sampah Bumi Asri', 'Buahbatu', 950),
  (4, 'Bank Sampah Siliwangi', 'Bandung Wetan', 410),
  (5, 'Bank Sampah Mekar Lestari', 'Arcamanik', 780);
`,
    schemaPreview: [
      {
        tableName: 'sensors',
        description: 'Titik lokasi sensor udara IoT per zona',
        columns: [
          { name: 'sensor_id', type: 'INTEGER', key: 'PK' },
          { name: 'location_name', type: 'TEXT' },
          { name: 'zone', type: 'TEXT' },
        ],
      },
      {
        tableName: 'air_readings',
        description: 'Pembacaan indeks kualitas udara (AQI)',
        columns: [
          { name: 'reading_id', type: 'INTEGER', key: 'PK' },
          { name: 'sensor_id', type: 'INTEGER', key: 'FK' },
          { name: 'aqi_score', type: 'INTEGER' },
          { name: 'recorded_date', type: 'TEXT' },
        ],
      },
      {
        tableName: 'waste_banks',
        description: 'Laporan total plastik terdaur ulang (kg) per bank sampah',
        columns: [
          { name: 'bank_id', type: 'INTEGER', key: 'PK' },
          { name: 'bank_name', type: 'TEXT' },
          { name: 'district', type: 'TEXT' },
          { name: 'recycled_kg', type: 'INTEGER' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-dlh-1',
        orderIndex: 1,
        title: 'Peringatan Udara Tidak Sehat (AQI > 150)',
        difficulty: 'beginner',
        topics: ['INNER JOIN', 'WHERE', 'ORDER BY'],
        requesterName: 'Teh Nisa',
        requesterRole: 'Analis Kualitas Udara DLH',
        ticketMessage:
          'Gabungkan `sensors` dan `air_readings` untuk menampilkan `location_name` dan `aqi_score` pada catatan dengan `aqi_score > 150`, urutkan dari AQI tertinggi!',
        expectedColumnsNote: '2 kolom: location_name, aqi_score (urut DESC)',
        solutionSql:
          'SELECT s.location_name, a.aqi_score FROM sensors s INNER JOIN air_readings a ON s.sensor_id = a.sensor_id WHERE a.aqi_score > 150 ORDER BY a.aqi_score DESC;',
        hints: [
          'JOIN sensors s dengan air_readings a pada sensor_id.',
          'Tambahkan WHERE a.aqi_score > 150 ORDER BY a.aqi_score DESC;',
        ],
        explanationMd:
          'Deteksi ambang batas AQI > 150 langsung memicu peringatan dini kualitas udara untuk warga setempat.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 110,
        helperChips: ['INNER JOIN air_readings', 'a.aqi_score > 150', 'ORDER BY DESC'],
      },
      {
        id: 'job-dlh-2',
        orderIndex: 2,
        title: 'Rata-Rata Polusi per Zona Kota',
        difficulty: 'intermediate',
        topics: ['INNER JOIN', 'AVG', 'GROUP BY'],
        requesterName: 'Pak Dadan',
        requesterRole: 'Kepala Seksi Pemantauan',
        ticketMessage:
          'Hitung rata-rata `aqi_score` (`ROUND(AVG(a.aqi_score), 1)`) untuk setiap `zone` (Industri, Permukiman, Taman Kota), urutkan dari zona dengan polusi tertinggi!',
        expectedColumnsNote: '2 kolom: zone, avg_aqi (urut DESC)',
        solutionSql:
          'SELECT s.zone, ROUND(AVG(a.aqi_score), 1) AS avg_aqi FROM sensors s INNER JOIN air_readings a ON s.sensor_id = a.sensor_id GROUP BY s.zone ORDER BY avg_aqi DESC;',
        hints: [
          'JOIN sensors dan air_readings, lalu GROUP BY s.zone.',
          'Gunakan ROUND(AVG(a.aqi_score), 1) AS avg_aqi ORDER BY avg_aqi DESC;',
        ],
        explanationMd:
          'Perbandingan antar zona membuktikan secara data bahwa ruang terbuka hijau (`Taman Kota`, rata-rata AQI 48.5) jauh lebih bersih daripada `Industri` (165.7).',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.1 },
        xpReward: 140,
        helperChips: ['s.zone', 'ROUND(AVG(a.aqi_score), 1)', 'GROUP BY s.zone', 'ORDER BY DESC'],
      },
      {
        id: 'job-dlh-3',
        orderIndex: 3,
        title: 'Bank Sampah Berkinerja Di Atas Rata-Rata',
        difficulty: 'advanced',
        topics: ['Subquery', 'AVG', 'ORDER BY'],
        requesterName: 'Pak Dadan',
        requesterRole: 'Kepala Seksi Pemantauan',
        ticketMessage:
          'Kami ingin memberi penghargaan untuk bank sampah teladan! Dari `waste_banks`, tampilkan `bank_name` dan `recycled_kg` yang total daur ulangnya **di atas rata-rata** seluruh bank sampah, urut terbesar!',
        expectedColumnsNote: '2 kolom: bank_name, recycled_kg (urut DESC)',
        solutionSql:
          'SELECT bank_name, recycled_kg FROM waste_banks WHERE recycled_kg > (SELECT AVG(recycled_kg) FROM waste_banks) ORDER BY recycled_kg DESC;',
        hints: [
          'Bandingkan recycled_kg terhadap subquery rata-rata: (SELECT AVG(recycled_kg) FROM waste_banks).',
          'Urutkan dengan ORDER BY recycled_kg DESC;',
        ],
        explanationMd:
          'Rata-rata seluruh bank sampah adalah 720 kg, sehingga 3 bank sampah (Bumi Asri, Hijau Mandiri, Mekar Lestari) berhak mendapat penghargaan.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 165,
        helperChips: ['waste_banks', 'recycled_kg >', '(SELECT AVG(recycled_kg) FROM waste_banks)', 'ORDER BY DESC'],
      },
    ],
  },

  // =========================================================================
  // 5. KOPI NUSANTARA SUPPLY — INVENTORI & VALUASI GUDANG
  // =========================================================================
  {
    id: 'job-inventori',
    slug: 'kopi-nusantara-supply',
    organization: 'Kopi Nusantara Supply',
    city: 'Medan',
    sector: 'inventori',
    sectorLabel: 'Bisnis & Inventori',
    accentColor: '#A78BFA',
    summary:
      'Cek barang stok kritis di gudang, hitung total valuasi aset inventori per daerah asal supplier, dan rekonsiliasi mutasi barang masuk/keluar.',
    datasetContext:
      'Distributor biji kopi dan peralatan kafe Kopi Nusantara perlu menjaga stok tetap aman dan memantau nilai aset gudang secara akurat.',
    setupSql: `
CREATE TABLE suppliers (
  supplier_id INTEGER PRIMARY KEY,
  supplier_name TEXT NOT NULL,
  origin_region TEXT NOT NULL
);

CREATE TABLE inventory_items (
  item_id INTEGER PRIMARY KEY,
  item_name TEXT NOT NULL,
  supplier_id INTEGER NOT NULL REFERENCES suppliers(supplier_id),
  stock_qty INTEGER NOT NULL,
  reorder_level INTEGER NOT NULL,
  unit_cost INTEGER NOT NULL
);

CREATE TABLE stock_movements (
  move_id INTEGER PRIMARY KEY,
  item_id INTEGER NOT NULL REFERENCES inventory_items(item_id),
  move_type TEXT NOT NULL,
  qty INTEGER NOT NULL
);

INSERT INTO suppliers VALUES
  (1, 'Koperasi Gayo Sejahtera', 'Aceh'),
  (2, 'Tani Toraja Makmur', 'Sulawesi'),
  (3, 'Roastery Kintamani', 'Bali');

INSERT INTO inventory_items VALUES
  (1, 'Arabika Gayo 1kg', 1, 18, 25, 120000),
  (2, 'Robusta Sidikalang 1kg', 1, 60, 30, 85000),
  (3, 'Toraja Sapan 1kg', 2, 12, 20, 140000),
  (4, 'Toraja Kalosi 1kg', 2, 40, 20, 130000),
  (5, 'Kintamani Honey 1kg', 3, 20, 20, 135000);

INSERT INTO stock_movements VALUES
  (1, 1, 'IN', 50),
  (2, 1, 'OUT', 32),
  (3, 2, 'IN', 80),
  (4, 2, 'OUT', 20),
  (5, 3, 'IN', 40),
  (6, 3, 'OUT', 28);
`,
    schemaPreview: [
      {
        tableName: 'suppliers',
        description: 'Daftar pemasok biji kopi nusantara',
        columns: [
          { name: 'supplier_id', type: 'INTEGER', key: 'PK' },
          { name: 'supplier_name', type: 'TEXT' },
          { name: 'origin_region', type: 'TEXT' },
        ],
      },
      {
        tableName: 'inventory_items',
        description: 'Stok gudang saat ini, batas reorder & harga pokok per unit',
        columns: [
          { name: 'item_id', type: 'INTEGER', key: 'PK' },
          { name: 'item_name', type: 'TEXT' },
          { name: 'supplier_id', type: 'INTEGER', key: 'FK' },
          { name: 'stock_qty', type: 'INTEGER' },
          { name: 'reorder_level', type: 'INTEGER' },
          { name: 'unit_cost', type: 'INTEGER' },
        ],
      },
      {
        tableName: 'stock_movements',
        description: 'Riwayat barang masuk (IN) dan keluar (OUT)',
        columns: [
          { name: 'move_id', type: 'INTEGER', key: 'PK' },
          { name: 'item_id', type: 'INTEGER', key: 'FK' },
          { name: 'move_type', type: 'TEXT' },
          { name: 'qty', type: 'INTEGER' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-inv-1',
        orderIndex: 1,
        title: 'Daftar Barang Stok Kritis',
        difficulty: 'beginner',
        topics: ['WHERE', '<='],
        requesterName: 'Bang Rizky',
        requesterRole: 'Warehouse Supervisor',
        ticketMessage:
          'Tarik `item_name` dan `stock_qty` dari `inventory_items` untuk semua barang yang stoknya sudah menyentuh atau di bawah batas pesan ulang (`stock_qty <= reorder_level`)!',
        expectedColumnsNote: '2 kolom: item_name, stock_qty',
        solutionSql:
          'SELECT item_name, stock_qty FROM inventory_items WHERE stock_qty <= reorder_level;',
        hints: [
          'Bandingkan dua kolom langsung: stock_qty <= reorder_level.',
          'Ambil kolom item_name, stock_qty dari inventory_items.',
        ],
        explanationMd:
          'Query peringatan *low-stock* (`stock_qty <= reorder_level`) mencegah kehabisan stok (*stockout*) sebelum pesanan klien datang.',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 100,
        helperChips: ['inventory_items', 'stock_qty <= reorder_level'],
      },
      {
        id: 'job-inv-2',
        orderIndex: 2,
        title: 'Valuasi Aset Gudang per Daerah',
        difficulty: 'intermediate',
        topics: ['INNER JOIN', 'SUM', 'Aritmetika'],
        requesterName: 'Bu Clara',
        requesterRole: 'Finance Controller',
        ticketMessage:
          'Untuk neraca keuangan bulanan, gabungkan `suppliers` dan `inventory_items` untuk menghitung total valuasi stok (`SUM(i.stock_qty * i.unit_cost)`) per `origin_region`, urut dari terbesar!',
        expectedColumnsNote: '2 kolom: origin_region, total_value (urut DESC)',
        solutionSql:
          'SELECT s.origin_region, SUM(i.stock_qty * i.unit_cost) AS total_value FROM suppliers s INNER JOIN inventory_items i ON s.supplier_id = i.supplier_id GROUP BY s.origin_region ORDER BY total_value DESC;',
        hints: [
          'Kalikan stok dan harga pokok di dalam SUM: SUM(i.stock_qty * i.unit_cost).',
          'Kelompokkan per s.origin_region dan urutkan DESC.',
        ],
        explanationMd:
          'Ekspresi aritmetika `stock_qty * unit_cost` di dalam `SUM()` adalah rumus baku penghitungan valuasi inventori.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 145,
        helperChips: ['SUM(i.stock_qty * i.unit_cost)', 'INNER JOIN', 'GROUP BY s.origin_region', 'ORDER BY DESC'],
      },
      {
        id: 'job-inv-3',
        orderIndex: 3,
        title: 'Rekonsiliasi Net Mutasi Stok',
        difficulty: 'advanced',
        topics: ['INNER JOIN', 'CASE WHEN', 'SUM'],
        requesterName: 'Bang Rizky',
        requesterRole: 'Warehouse Supervisor',
        ticketMessage:
          "Dari `inventory_items` dan `stock_movements`, hitung selisih bersih mutasi stok (`IN` bernilai positif `+qty`, `OUT` bernilai negatif `-qty`) per `item_name`, urutkan dari net stok terbesar!",
        expectedColumnsNote: '2 kolom: item_name, net_qty (urut DESC)',
        solutionSql:
          "SELECT i.item_name, SUM(CASE WHEN m.move_type = 'IN' THEN m.qty ELSE -m.qty END) AS net_qty FROM inventory_items i INNER JOIN stock_movements m ON i.item_id = m.item_id GROUP BY i.item_name ORDER BY net_qty DESC;",
        hints: [
          "Gunakan CASE WHEN m.move_type = 'IN' THEN m.qty ELSE -m.qty END di dalam SUM(...).",
          'JOIN inventory_items dengan stock_movements, GROUP BY i.item_name, ORDER BY net_qty DESC.',
        ],
        explanationMd:
          'Pola `SUM(CASE WHEN type = \'IN\' THEN qty ELSE -qty END)` juga digunakan untuk menghitung saldo kas/ledger keuangan!',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 180,
        helperChips: ["CASE WHEN m.move_type = 'IN' THEN m.qty ELSE -m.qty END", 'SUM(...)', 'GROUP BY', 'ORDER BY DESC'],
      },
    ],
  },

  // =========================================================================
  // 6. NUSAEDU LEARNING — PENDIDIKAN & RETENSI KURSUS ONLINE
  // =========================================================================
  {
    id: 'job-edtech',
    slug: 'nusaedu-learning',
    organization: 'NusaEdu Learning',
    city: 'Jakarta',
    sector: 'pendidikan',
    sectorLabel: 'Pendidikan & EdTech',
    accentColor: '#38BDF8',
    summary:
      'Ukur jumlah lulusan per kelas online, temukan kursus dengan rata-rata nilai kuis terbaik, dan tampilkan peraih nilai #1 di tiap kursus.',
    datasetContext:
      'Tim Kurikulum NusaEdu mengevaluasi efektivitas kelas bootcamp data & teknologi berdasarkan kelulusan serta skor kuis akhir peserta.',
    setupSql: `
CREATE TABLE courses (
  course_id INTEGER PRIMARY KEY,
  course_title TEXT NOT NULL
);

CREATE TABLE enrollments (
  enroll_id INTEGER PRIMARY KEY,
  student_name TEXT NOT NULL,
  course_id INTEGER NOT NULL REFERENCES courses(course_id),
  status TEXT NOT NULL
);

CREATE TABLE quiz_scores (
  score_id INTEGER PRIMARY KEY,
  student_name TEXT NOT NULL,
  course_id INTEGER NOT NULL REFERENCES courses(course_id),
  score INTEGER NOT NULL
);

INSERT INTO courses VALUES
  (1, 'SQL Dasar'),
  (2, 'Python Data'),
  (3, 'Dashboard BI');

INSERT INTO enrollments VALUES
  (1, 'Arif', 1, 'completed'),
  (2, 'Bella', 1, 'completed'),
  (3, 'Candra', 1, 'completed'),
  (4, 'Dinda', 2, 'completed'),
  (5, 'Eza', 2, 'in_progress'),
  (6, 'Fina', 2, 'completed'),
  (7, 'Gilang', 3, 'completed'),
  (8, 'Hana', 3, 'dropped');

INSERT INTO quiz_scores VALUES
  (1, 'Arif', 1, 88),
  (2, 'Bella', 1, 96),
  (3, 'Candra', 1, 84),
  (4, 'Dinda', 2, 94),
  (5, 'Fina', 2, 86),
  (6, 'Gilang', 3, 91),
  (7, 'Hana', 3, 72);
`,
    schemaPreview: [
      {
        tableName: 'courses',
        description: 'Daftar kursus bootcamp NusaEdu',
        columns: [
          { name: 'course_id', type: 'INTEGER', key: 'PK' },
          { name: 'course_title', type: 'TEXT' },
        ],
      },
      {
        tableName: 'enrollments',
        description: 'Status kepesertaan kelas (completed / in_progress / dropped)',
        columns: [
          { name: 'enroll_id', type: 'INTEGER', key: 'PK' },
          { name: 'student_name', type: 'TEXT' },
          { name: 'course_id', type: 'INTEGER', key: 'FK' },
          { name: 'status', type: 'TEXT' },
        ],
      },
      {
        tableName: 'quiz_scores',
        description: 'Nilai ujian akhir peserta per kursus',
        columns: [
          { name: 'score_id', type: 'INTEGER', key: 'PK' },
          { name: 'student_name', type: 'TEXT' },
          { name: 'course_id', type: 'INTEGER', key: 'FK' },
          { name: 'score', type: 'INTEGER' },
        ],
      },
    ],
    tickets: [
      {
        id: 'job-edu-1',
        orderIndex: 1,
        title: 'Jumlah Lulusan per Kursus',
        difficulty: 'beginner',
        topics: ['INNER JOIN', 'WHERE', 'COUNT'],
        requesterName: 'Kak Bintang',
        requesterRole: 'Head of Curriculum',
        ticketMessage:
          "Gabungkan `courses` dan `enrollments` untuk menghitung jumlah peserta yang lulus (`e.status = 'completed'`) per `course_title`, urut dari lulusan terbanyak!",
        expectedColumnsNote: '2 kolom: course_title, graduates (urut DESC)',
        solutionSql:
          "SELECT c.course_title, COUNT(*) AS graduates FROM courses c INNER JOIN enrollments e ON c.course_id = e.course_id WHERE e.status = 'completed' GROUP BY c.course_title ORDER BY graduates DESC;",
        hints: [
          "JOIN courses dan enrollments, lalu saring WHERE e.status = 'completed'.",
          'Kelompokkan per c.course_title dan urutkan DESC.',
        ],
        explanationMd:
          'Menghitung peserta berstatus `completed` menunjukkan kursus mana yang tingkat penyelesaiannya paling sehat.',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 110,
        helperChips: ['INNER JOIN enrollments', "e.status = 'completed'", 'COUNT(*)', 'ORDER BY DESC'],
      },
      {
        id: 'job-edu-2',
        orderIndex: 2,
        title: 'Kursus dengan Rata-Rata Skor Tertinggi',
        difficulty: 'intermediate',
        topics: ['INNER JOIN', 'AVG', 'ORDER BY', 'LIMIT'],
        requesterName: 'Kak Bintang',
        requesterRole: 'Head of Curriculum',
        ticketMessage:
          'Dari `courses` dan `quiz_scores`, tampilkan **1 kursus teratas** (`course_title` dan `ROUND(AVG(q.score), 2)`) dengan rata-rata nilai kuis paling tinggi!',
        expectedColumnsNote: '2 kolom: course_title, avg_score (1 baris teratas)',
        solutionSql:
          'SELECT c.course_title, ROUND(AVG(q.score), 2) AS avg_score FROM courses c INNER JOIN quiz_scores q ON c.course_id = q.course_id GROUP BY c.course_title ORDER BY avg_score DESC LIMIT 1;',
        hints: [
          'JOIN courses c dan quiz_scores q pada course_id, hitung ROUND(AVG(q.score), 2).',
          'Urutkan DESC lalu ambil 1 baris dengan LIMIT 1.',
        ],
        explanationMd:
          'Kursus `Python Data` meraih rata-rata skor tertinggi (90.00).',
        gradingConfig: { orderSensitive: true, strictColumnNames: false, floatTolerance: 0.1 },
        xpReward: 140,
        helperChips: ['ROUND(AVG(q.score), 2)', 'GROUP BY', 'ORDER BY DESC', 'LIMIT 1'],
      },
      {
        id: 'job-edu-3',
        orderIndex: 3,
        title: 'Lulusan Terbaik #1 di Tiap Kursus',
        difficulty: 'advanced',
        topics: ['ROW_NUMBER()', 'PARTITION BY', 'CTE'],
        requesterName: 'Bu Tiara',
        requesterRole: 'Director of Learning',
        ticketMessage:
          'Kami mau cetak sertifikat *Best Student*! Gunakan `ROW_NUMBER() OVER (PARTITION BY c.course_title ORDER BY q.score DESC)` untuk menampilkan `course_title`, `student_name`, dan `score` bagi juara #1 di setiap kursus!',
        expectedColumnsNote: '3 kolom: course_title, student_name, score',
        solutionSql:
          'WITH ranked AS (SELECT c.course_title, q.student_name, q.score, ROW_NUMBER() OVER (PARTITION BY c.course_title ORDER BY q.score DESC) AS rn FROM courses c INNER JOIN quiz_scores q ON c.course_id = q.course_id) SELECT course_title, student_name, score FROM ranked WHERE rn = 1;',
        hints: [
          'Buat CTE ranked yang men-JOIN courses & quiz_scores lalu hitung ROW_NUMBER() OVER (PARTITION BY c.course_title ORDER BY q.score DESC) AS rn.',
          'Di query akhir pilih course_title, student_name, score WHERE rn = 1;',
        ],
        explanationMd:
          'Bella (SQL Dasar, 96), Dinda (Python Data, 94), dan Gilang (Dashboard BI, 91) otomatis terpilih sebagai *Best Student* tiap kelas!',
        gradingConfig: { orderSensitive: false, strictColumnNames: false, floatTolerance: 0.01 },
        xpReward: 190,
        helperChips: ['WITH ranked AS', 'ROW_NUMBER() OVER', 'PARTITION BY c.course_title', 'WHERE rn = 1'],
      },
    ],
  },
];
