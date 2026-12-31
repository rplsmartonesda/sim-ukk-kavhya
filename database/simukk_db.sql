-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 31 Des 2026 pada 08.38
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `simukk_db`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `assessments`
--

CREATE TABLE `assessments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `assessment_code` varchar(255) NOT NULL,
  `session_id` bigint(20) UNSIGNED NOT NULL,
  `participant_id` bigint(20) UNSIGNED NOT NULL,
  `package_id` bigint(20) UNSIGNED NOT NULL,
  `assessor_id` bigint(20) UNSIGNED NOT NULL,
  `assessor_slot` enum('PENILAI_1','PENILAI_2') NOT NULL,
  `attempt_number` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `main_passed_count` int(10) UNSIGNED NOT NULL,
  `supporting_passed_count` int(10) UNSIGNED NOT NULL,
  `conclusion` enum('SANGAT_KOMPETEN','KOMPETEN','CUKUP_KOMPETEN','BELUM_KOMPETEN') NOT NULL,
  `final_score` int(10) UNSIGNED NOT NULL,
  `status` enum('DRAFT','FINAL') NOT NULL DEFAULT 'DRAFT',
  `external_validation_status` enum('PENDING','VALIDATED','REVISED') NOT NULL DEFAULT 'PENDING',
  `external_correction_notes` text DEFAULT NULL,
  `external_validated_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `assessment_items`
--

CREATE TABLE `assessment_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `assessment_id` bigint(20) UNSIGNED NOT NULL,
  `element_id` bigint(20) UNSIGNED NOT NULL,
  `is_competent` tinyint(1) NOT NULL,
  `note_type` enum('NONE','POSITIVE','NEGATIVE') NOT NULL DEFAULT 'NONE',
  `note` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `classrooms`
--

CREATE TABLE `classrooms` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `major_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `academic_year` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `classrooms`
--

INSERT INTO `classrooms` (`id`, `major_id`, `name`, `academic_year`, `created_at`, `updated_at`) VALUES
(1, 1, 'XII TPM 1', '2025/2026', '2026-12-31 00:37:05', '2026-12-31 00:37:05'),
(2, 2, 'XII RPL 1', '2025/2026', '2026-12-31 00:37:05', '2026-12-31 00:37:05'),
(3, 3, 'XII TKR 1', '2025/2026', '2026-12-31 00:37:05', '2026-12-31 00:37:05');

-- --------------------------------------------------------

--
-- Struktur dari tabel `competency_elements`
--

CREATE TABLE `competency_elements` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `package_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('MAIN','SUPPORTING') NOT NULL,
  `sort_order` int(10) UNSIGNED NOT NULL,
  `description` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `competency_elements`
--

INSERT INTO `competency_elements` (`id`, `package_id`, `type`, `sort_order`, `description`, `created_at`, `updated_at`) VALUES
(1, 1, 'MAIN', 1, 'Mengikuti praktek-praktek kerja yang aman', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(2, 1, 'MAIN', 2, 'Mengikuti prosedur keadaan darurat', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(3, 1, 'MAIN', 3, 'Melaksanakan tanggung jawab pada kualitas pekerjaan sendiri', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(4, 1, 'MAIN', 4, 'Menggunakan bermacam-macam alat pengukur untuk mengukur/menentukan dimensi', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(5, 1, 'MAIN', 5, 'Menginterpretasikan gambar teknik', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(6, 1, 'MAIN', 6, 'Menyelesaikan pekerjaan dengan perkakas tangan', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(7, 1, 'MAIN', 7, 'Memelihara perkakas tangan', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(8, 1, 'MAIN', 8, 'Memasang alat potong dan perlengkapannya', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(9, 1, 'MAIN', 9, 'Melaksanakan proses pemesinan', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(10, 1, 'MAIN', 10, 'Mengukur benda kerja', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(11, 1, 'MAIN', 11, 'Membersihkan mesin', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(12, 1, 'SUPPORTING', 1, 'Melaporkan bahaya-bahaya ditempat kerja', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(13, 1, 'SUPPORTING', 2, 'Menerapkan standar prosedur kualitas ditempat kerja pada pekerjaan sendiri', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(14, 1, 'SUPPORTING', 3, 'Memelihara alat pengukur', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(15, 1, 'SUPPORTING', 4, 'Memilih gambar teknik', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(16, 1, 'SUPPORTING', 5, 'Menyiapkan Perkakas Tangan', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(17, 1, 'SUPPORTING', 6, 'Menentukan persyaratan pekerjaan', '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(18, 1, 'SUPPORTING', 7, 'Menentukan langkah pekerjaan', '2026-12-31 00:37:06', '2026-12-31 00:37:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `exam_sessions`
--

CREATE TABLE `exam_sessions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `session_name` varchar(255) NOT NULL,
  `package_id` bigint(20) UNSIGNED NOT NULL,
  `classroom_id` bigint(20) UNSIGNED NOT NULL,
  `internal_assessor_id` bigint(20) UNSIGNED NOT NULL,
  `external_assessor_id` bigint(20) UNSIGNED NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `external_present` tinyint(1) NOT NULL DEFAULT 1,
  `approval_status` enum('PENDING_VALIDATION','VALIDATED','REJECTED') NOT NULL DEFAULT 'PENDING_VALIDATION',
  `mapped_by` bigint(20) UNSIGNED NOT NULL,
  `approved_by` bigint(20) UNSIGNED DEFAULT NULL,
  `is_remedial` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `exam_session_participants`
--

CREATE TABLE `exam_session_participants` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `session_id` bigint(20) UNSIGNED NOT NULL,
  `participant_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `majors`
--

CREATE TABLE `majors` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `majors`
--

INSERT INTO `majors` (`id`, `code`, `name`, `created_at`, `updated_at`) VALUES
(1, 'TP', 'Teknik Pemesinan', '2026-12-31 00:37:05', '2026-12-31 00:37:05'),
(2, 'RPL', 'Rekayasa Perangkat Lunak', '2026-12-31 00:37:05', '2026-12-31 00:37:05'),
(3, 'TKR', 'Teknik Kendaraan Ringan', '2026-12-31 00:37:05', '2026-12-31 00:37:05');

-- --------------------------------------------------------

--
-- Struktur dari tabel `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0000_01_01_000000_create_majors_table', 1),
(2, '0001_01_01_000000_create_users_table', 1),
(3, '0001_01_01_000001_create_cache_table', 1),
(4, '0001_01_01_000002_create_jobs_table', 1),
(5, '2026_12_28_130638_create_personal_access_tokens_table', 1),
(6, '2026_12_28_131749_create_classrooms_table', 1),
(7, '2026_12_28_131830_create_ukk_packages_table', 1),
(8, '2026_12_28_131858_create_competency_elements_table', 1),
(9, '2026_12_28_131940_create_participants_table', 1),
(10, '2026_12_28_131950_create_exam_sessions_table', 1),
(11, '2026_12_28_132033_create_exam_session_participants_table', 1),
(12, '2026_12_28_132103_create_assessments_table', 1),
(13, '2026_12_28_132155_create_assessment_items_table', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `participants`
--

CREATE TABLE `participants` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nisn` varchar(255) NOT NULL,
  `absen_no` int(10) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `classroom_id` bigint(20) UNSIGNED NOT NULL,
  `package_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `participants`
--

INSERT INTO `participants` (`id`, `nisn`, `absen_no`, `name`, `classroom_id`, `package_id`, `created_at`, `updated_at`) VALUES
(1, '0081234567', 1, 'Budi Santoso', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(2, '0081234568', 2, 'Citra Lestari', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(3, '0081234569', 3, 'Dimas Pratama', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(4, '0081234570', 4, 'Eko Saputra', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(5, '0081234571', 5, 'Fajar Nugroho', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(6, '0081234572', 6, 'Gilang Ramadhan', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(7, '0081234573', 7, 'Hadi Wibowo', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(8, '0081234574', 8, 'Indra Kurniawan', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(9, '0081234575', 9, 'Joko Susilo', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(10, '0081234576', 10, 'Kevin Ardiansyah', 1, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `ukk_packages`
--

CREATE TABLE `ukk_packages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `major_id` bigint(20) UNSIGNED NOT NULL,
  `academic_year` varchar(255) NOT NULL,
  `package_code` varchar(255) NOT NULL,
  `competency_code` varchar(255) NOT NULL,
  `task_title` varchar(255) NOT NULL,
  `duration_hours` int(10) UNSIGNED NOT NULL,
  `min_passing_score` int(10) UNSIGNED NOT NULL DEFAULT 61,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `ukk_packages`
--

INSERT INTO `ukk_packages` (`id`, `major_id`, `academic_year`, `package_code`, `competency_code`, `task_title`, `duration_hours`, `min_passing_score`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, '2025/2026', 'P4-25/26', 'KM25.2.1.1', 'Operator Mesin Bubut', 7, 61, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('KURIKULUM','KAPRODI','ASSESSOR') NOT NULL,
  `assessor_type` enum('INTERNAL','EXTERNAL') DEFAULT NULL,
  `major_id` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `username`, `password`, `role`, `assessor_type`, `major_id`, `created_at`, `updated_at`) VALUES
(1, 'Waka Kurikulum', 'kurikulum', '$2y$12$JD6B/dUXPim1J6FKSxfshujK3bMHYhAQ444x0H0WCwszqpQ5R8DNC', 'KURIKULUM', NULL, NULL, '2026-12-31 00:37:05', '2026-12-31 00:37:05'),
(2, 'Kaprodi Pemesinan', 'kaprodi_tp', '$2y$12$BYc7M5HLFAKmlR6oQx2UDec3oIo9xg/rQOJh8ZTeiqORiD7.N.a2.', 'KAPRODI', NULL, 1, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(3, 'Drs. Hendra (Internal)', 'penilai1', '$2y$12$kdX4J8wiafFYYnImDX8iK.Tw3zERGANjYn0rsn14yUtlbddL3fEz.', 'ASSESSOR', 'INTERNAL', NULL, '2026-12-31 00:37:06', '2026-12-31 00:37:06'),
(4, 'Ir. Wijaya (DUDI)', 'penilai2', '$2y$12$nqLJsRcie09qCeoXtBGzOumHNwCpqQ.3iKDaXdahzz6/vlS56ilhG', 'ASSESSOR', 'EXTERNAL', NULL, '2026-12-31 00:37:06', '2026-12-31 00:37:06');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `assessments`
--
ALTER TABLE `assessments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `assessment_slot_unique` (`session_id`,`participant_id`,`attempt_number`,`assessor_slot`),
  ADD UNIQUE KEY `assessments_assessment_code_unique` (`assessment_code`),
  ADD KEY `assessments_participant_id_foreign` (`participant_id`),
  ADD KEY `assessments_package_id_foreign` (`package_id`),
  ADD KEY `assessments_assessor_id_foreign` (`assessor_id`);

--
-- Indeks untuk tabel `assessment_items`
--
ALTER TABLE `assessment_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `assessment_items_assessment_id_element_id_unique` (`assessment_id`,`element_id`),
  ADD KEY `assessment_items_element_id_foreign` (`element_id`);

--
-- Indeks untuk tabel `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Indeks untuk tabel `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Indeks untuk tabel `classrooms`
--
ALTER TABLE `classrooms`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `classrooms_name_unique` (`name`),
  ADD KEY `classrooms_major_id_foreign` (`major_id`);

--
-- Indeks untuk tabel `competency_elements`
--
ALTER TABLE `competency_elements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `competency_elements_package_id_foreign` (`package_id`);

--
-- Indeks untuk tabel `exam_sessions`
--
ALTER TABLE `exam_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `exam_sessions_package_id_foreign` (`package_id`),
  ADD KEY `exam_sessions_classroom_id_foreign` (`classroom_id`),
  ADD KEY `exam_sessions_internal_assessor_id_foreign` (`internal_assessor_id`),
  ADD KEY `exam_sessions_external_assessor_id_foreign` (`external_assessor_id`),
  ADD KEY `exam_sessions_mapped_by_foreign` (`mapped_by`),
  ADD KEY `exam_sessions_approved_by_foreign` (`approved_by`);

--
-- Indeks untuk tabel `exam_session_participants`
--
ALTER TABLE `exam_session_participants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `exam_session_participants_session_id_participant_id_unique` (`session_id`,`participant_id`),
  ADD KEY `exam_session_participants_participant_id_foreign` (`participant_id`);

--
-- Indeks untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indeks untuk tabel `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indeks untuk tabel `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `majors`
--
ALTER TABLE `majors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `majors_code_unique` (`code`);

--
-- Indeks untuk tabel `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `participants`
--
ALTER TABLE `participants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `participants_nisn_unique` (`nisn`),
  ADD KEY `participants_classroom_id_foreign` (`classroom_id`),
  ADD KEY `participants_package_id_foreign` (`package_id`);

--
-- Indeks untuk tabel `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indeks untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indeks untuk tabel `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indeks untuk tabel `ukk_packages`
--
ALTER TABLE `ukk_packages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ukk_packages_major_id_foreign` (`major_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_username_unique` (`username`),
  ADD KEY `users_major_id_foreign` (`major_id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `assessments`
--
ALTER TABLE `assessments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `assessment_items`
--
ALTER TABLE `assessment_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `classrooms`
--
ALTER TABLE `classrooms`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `competency_elements`
--
ALTER TABLE `competency_elements`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `exam_sessions`
--
ALTER TABLE `exam_sessions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `exam_session_participants`
--
ALTER TABLE `exam_session_participants`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `majors`
--
ALTER TABLE `majors`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT untuk tabel `participants`
--
ALTER TABLE `participants`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `ukk_packages`
--
ALTER TABLE `ukk_packages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `assessments`
--
ALTER TABLE `assessments`
  ADD CONSTRAINT `assessments_assessor_id_foreign` FOREIGN KEY (`assessor_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `assessments_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `ukk_packages` (`id`),
  ADD CONSTRAINT `assessments_participant_id_foreign` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`),
  ADD CONSTRAINT `assessments_session_id_foreign` FOREIGN KEY (`session_id`) REFERENCES `exam_sessions` (`id`);

--
-- Ketidakleluasaan untuk tabel `assessment_items`
--
ALTER TABLE `assessment_items`
  ADD CONSTRAINT `assessment_items_assessment_id_foreign` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `assessment_items_element_id_foreign` FOREIGN KEY (`element_id`) REFERENCES `competency_elements` (`id`);

--
-- Ketidakleluasaan untuk tabel `classrooms`
--
ALTER TABLE `classrooms`
  ADD CONSTRAINT `classrooms_major_id_foreign` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`);

--
-- Ketidakleluasaan untuk tabel `competency_elements`
--
ALTER TABLE `competency_elements`
  ADD CONSTRAINT `competency_elements_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `ukk_packages` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `exam_sessions`
--
ALTER TABLE `exam_sessions`
  ADD CONSTRAINT `exam_sessions_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `exam_sessions_classroom_id_foreign` FOREIGN KEY (`classroom_id`) REFERENCES `classrooms` (`id`),
  ADD CONSTRAINT `exam_sessions_external_assessor_id_foreign` FOREIGN KEY (`external_assessor_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `exam_sessions_internal_assessor_id_foreign` FOREIGN KEY (`internal_assessor_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `exam_sessions_mapped_by_foreign` FOREIGN KEY (`mapped_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `exam_sessions_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `ukk_packages` (`id`);

--
-- Ketidakleluasaan untuk tabel `exam_session_participants`
--
ALTER TABLE `exam_session_participants`
  ADD CONSTRAINT `exam_session_participants_participant_id_foreign` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`),
  ADD CONSTRAINT `exam_session_participants_session_id_foreign` FOREIGN KEY (`session_id`) REFERENCES `exam_sessions` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `participants`
--
ALTER TABLE `participants`
  ADD CONSTRAINT `participants_classroom_id_foreign` FOREIGN KEY (`classroom_id`) REFERENCES `classrooms` (`id`),
  ADD CONSTRAINT `participants_package_id_foreign` FOREIGN KEY (`package_id`) REFERENCES `ukk_packages` (`id`);

--
-- Ketidakleluasaan untuk tabel `ukk_packages`
--
ALTER TABLE `ukk_packages`
  ADD CONSTRAINT `ukk_packages_major_id_foreign` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`);

--
-- Ketidakleluasaan untuk tabel `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_major_id_foreign` FOREIGN KEY (`major_id`) REFERENCES `majors` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
