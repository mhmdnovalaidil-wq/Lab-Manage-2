<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>LabManage - Sistem Manajemen Lab Komputer</title>
  
  <!-- Google Fonts: Plus Jakarta Sans & Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  
  <!-- Stylesheets -->
  <link rel="stylesheet" href="{{ asset('style.css') }}?v={{ time() }}">
</head>
<body>
  <!-- Ambient Animated Orbs -->
  <div class="glow-orb orb-1"></div>
  <div class="glow-orb orb-2"></div>
  <div class="glow-orb orb-3"></div>

  <!-- Login Screen -->
  <section class="login-screen" id="loginScreen">
    <div class="login-panel">
      <div class="login-brand">
        <span class="login-brand-icon">💻</span>
        <span>
          <strong>LabManage</strong>
          <small>Manajemen Laboratorium Komputer</small>
        </span>
      </div>
      
      <span class="login-eyebrow">AUTENTIKASI PENGGUNA</span>
      <h1>Masuk ke LabManage</h1>
      <p class="login-copy">Pilih peran akun Anda dan masukkan kata sandi resmi untuk melanjutkan.</p>
      
      <!-- Interactive Role Cards -->
      <span class="role-cards-label">Pilih Peran</span>
      <div class="role-selector-cards" id="roleSelectorCards">
        <button type="button" class="role-card-btn" data-role="user">
          <strong>Siswa</strong>
          <small>Praktik Lab</small>
        </button>
        <button type="button" class="role-card-btn" data-role="guru">
          <strong>Guru</strong>
          <small>KBM & Kelas</small>
        </button>
        <button type="button" class="role-card-btn" data-role="admin">
          <strong>Admin</strong>
          <small>Pengelola Lab</small>
        </button>
      </div>

      <form id="loginForm">
        <label for="loginRole">Masuk sebagai</label>
        <select id="loginRole" name="role" required>
          <option value="" disabled selected>-- Pilih Peran Pengguna --</option>
          <option value="user">Siswa</option>
          <option value="guru">Guru</option>
          <option value="admin">Administrator (Admin)</option>
        </select>
        
        <label for="loginPassword">Kata sandi</label>
        <div class="password-field">
          <input id="loginPassword" name="password" type="password" placeholder="Masukkan kata sandi resmi..." autocomplete="current-password" required>
          <button class="password-toggle" id="togglePassword" type="button" aria-label="Tampilkan kata sandi" aria-pressed="false">Tampilkan</button>
        </div>
        
        <p class="login-error" id="loginError" role="alert" aria-live="polite"></p>
        <button class="login-submit" type="submit">
          <span>Masuk ke Sistem</span>
          <span>➔</span>
        </button>
      </form>
    </div>
  </section>

  <!-- Application Shell -->
  <div class="app" id="appShell" hidden>
    <!-- Sidebar -->
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-left">
          <div class="brand-icon">💻</div>
          <div>
            <strong>LabManage</strong>
            <small>Sistem Manajemen Lab</small>
          </div>
        </div>
        <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Tutup menu navigasi">✕</button>
      </div>
      <nav>
        <button class="nav-item active" data-page="dashboard"><span class="nav-icon">🏠</span> <span class="nav-text">Dashboard</span></button>
        <button class="nav-item" data-page="komputer"><span class="nav-icon">🖥️</span> <span class="nav-text">Data Komputer</span></button>
        <button class="nav-item" data-page="jadwal"><span class="nav-icon">📅</span> <span class="nav-text">Jadwal Lab</span></button>
        <button class="nav-item" data-page="peminjaman"><span class="nav-icon">📋</span> <span class="nav-text">Peminjaman</span></button>
        <button class="nav-item" data-page="kerusakan"><span class="nav-icon">🛠️</span> <span class="nav-text">Kerusakan</span></button>
        <button class="nav-item" data-page="inventaris"><span class="nav-icon">📦</span> <span class="nav-text">Inventaris</span></button>
        <button class="nav-item" data-page="riwayat"><span class="nav-icon">🕘</span> <span class="nav-text">Riwayat</span></button>
        <button class="nav-item" data-page="laporan"><span class="nav-icon">📊</span> <span class="nav-text">Laporan</span></button>
      </nav>
      <div class="sidebar-footer">
        SMK • Lab Komputer 1<br>
        <span>Versi 3.0 Pro</span>
      </div>
    </aside>

    <!-- Sidebar Backdrop Overlay for Mobile -->
    <div class="sidebar-overlay" id="sidebarOverlay" aria-hidden="true"></div>

    <!-- Main Content Area -->
    <main class="main">
      <!-- Topbar -->
      <header class="topbar">
        <div class="topbar-left">
          <button class="sidebar-toggle" id="sidebarToggle" type="button" aria-label="Buka menu navigasi" aria-expanded="false">
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
          </button>
          <div class="topbar-title-group">
            <h1 id="pageTitle">Dashboard</h1>
            <p id="pageSubtitle">Ringkasan kondisi laboratorium komputer.</p>
          </div>
        </div>
        <div class="top-actions">
          <div class="live-status-pill" id="dbStatusPill" title="Status Database MySQL">
            <span class="pulse-dot" id="dbStatusDot"></span>
            <span class="live-status-text" id="dbStatusText">MySQL</span>
          </div>
          <div class="live-status-pill">
            <span class="pulse-dot"></span>
            <span class="live-status-text">Lab 1 Online</span>
          </div>
          <span id="clock"></span>
          <span class="role-indicator" id="currentRole">Siswa</span>
          <button class="theme-btn" id="themeBtn" title="Mode gelap/terang" aria-label="Ubah mode tema">🌙</button>
          <button class="logout-btn" id="logoutBtn" type="button" aria-label="Keluar">
            <span class="logout-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </span>
            <span class="logout-text">Keluar</span>
          </button>
          <div class="topbar-logo-badge" title="SMK Negeri 1 Ciomas">
            <img src="{{ asset('school_logo.png') }}" alt="Logo SMK Negeri 1 Ciomas" class="school-logo-img" onerror="this.onerror=null;this.src='https://i.ibb.co.com/mCvL9KZ3/1630622969900.jpg';">
          </div>
        </div>
      </header>

      <!-- Role-Based Informational Banner -->
      <div id="roleNoticeBanner" class="role-notice"></div>

      <!-- Page: Dashboard -->
      <section id="dashboard" class="page active">
        <!-- Hero Welcome -->
        <div class="hero">
          <div>
            <h2>Selamat datang di LabManage</h2>
            <p id="heroWelcomeCopy">Kelola laboratorium komputer sekolah dengan lebih rapih, interaktif, dan terstruktur.</p>
          </div>
          <button class="primary" onclick="showPage('peminjaman')">+ Pengajuan Peminjaman</button>
        </div>

        <!-- Quick Actions Strip -->
        <div class="quick-actions-strip">
          <button type="button" class="quick-action-btn" onclick="openModal('borrow')">
            <span class="btn-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
            </span>
            <div>
              <strong>Pinjam Lab Cepat</strong>
              <small style="color:var(--text-secondary);display:block;font-size:11px">Pengajuan izin praktikum</small>
            </div>
          </button>
          <button type="button" class="quick-action-btn" onclick="openModal('damage')">
            <span class="btn-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </span>
            <div>
              <strong>Lapor Kerusakan</strong>
              <small style="color:var(--text-secondary);display:block;font-size:11px">Lapor monitor/keyboard/PC</small>
            </div>
          </button>
          <button type="button" class="quick-action-btn" onclick="filterLabGrid('Tersedia')">
            <span class="btn-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </span>
            <div>
              <strong>Cek PC Tersedia</strong>
              <small style="color:var(--text-secondary);display:block;font-size:11px">Unit siap pakai sekarang</small>
            </div>
          </button>
          <button type="button" class="quick-action-btn" onclick="showPage('jadwal')">
            <span class="btn-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </span>
            <div>
              <strong>Cek Jadwal KBM</strong>
              <small style="color:var(--text-secondary);display:block;font-size:11px">Lihat agenda harian lab</small>
            </div>
          </button>
        </div>
        
        <!-- Metrics Stats -->
        <div class="stats">
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </span>
            <div>
              <small>Total Komputer</small>
              <strong id="statComputer">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </span>
            <div>
              <small>Komputer Tersedia</small>
              <strong id="statAvailable">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </span>
            <div>
              <small>Komputer Rusak</small>
              <strong id="statBroken">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
            </span>
            <div>
              <small>Peminjaman Aktif</small>
              <strong id="statBorrow">0</strong>
            </div>
          </div>
        </div>

        <!-- Interactive Denah Visual Lab Komputer -->
        <div class="lab-visualizer-card">
          <div class="visualizer-top">
            <div class="visualizer-title">
              <h3>Denah Interaktif Lab Komputer (50 PC)</h3>
              <p>Visualisasi tata letak unit komputer secara real-time. Klik pada unit PC untuk inspeksi spesifikasi.</p>
            </div>
            <div class="visualizer-filters">
              <button class="filter-pill active" type="button" onclick="filterLabGrid('all')">Semua (50)</button>
              <button class="filter-pill" type="button" onclick="filterLabGrid('Tersedia')"><span class="status-indicator-dot dot-available"></span> Tersedia</button>
              <button class="filter-pill" type="button" onclick="filterLabGrid('Digunakan')"><span class="status-indicator-dot dot-used"></span> Digunakan</button>
              <button class="filter-pill" type="button" onclick="filterLabGrid('Rusak')"><span class="status-indicator-dot dot-broken"></span> Rusak</button>
            </div>
          </div>
          <div class="pc-matrix-grid" id="labGridContainer"></div>
        </div>
        
        <!-- Two Columns: Today's Schedule & Status Bars -->
        <div class="grid-2">
          <div class="card">
            <div class="card-head">
              <h3>Jadwal Hari Ini & Agenda Lab</h3>
              <button class="link-btn" onclick="showPage('jadwal')">Lihat semua ➔</button>
            </div>
            <div id="todaySchedule"></div>
          </div>
          <div class="card">
            <div class="card-head">
              <h3>Status Kesiapan Komputer</h3>
              <button class="link-btn" onclick="showPage('komputer')">Lihat Semua ➔</button>
            </div>
            <div id="statusBars"></div>
          </div>
        </div>
      </section>

      <!-- Page: Komputer -->
      <section id="komputer" class="page">
        <div class="toolbar">
          <div>
            <h2>Data Komputer</h2>
            <p>Kelola perangkat komputer laboratorium sekolah secara detail.</p>
          </div>
          <button class="primary admin-only" onclick="openModal('computer')">+ Tambah Komputer</button>
        </div>
        <div class="card">
          <div class="search">
            <input id="computerSearch" placeholder="Cari nomor, nama, spesifikasi, atau status komputer..." oninput="renderComputers()">
          </div>
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama/No. Komputer</th>
                  <th>Spesifikasi</th>
                  <th>Kondisi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="computerTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Jadwal -->
      <section id="jadwal" class="page">
        <div class="toolbar">
          <div>
            <h2>Jadwal Lab</h2>
            <p>Jadwal penggunaan laboratorium untuk kegiatan belajar mengajar.</p>
          </div>
          <button class="primary admin-only" onclick="openModal('schedule')">+ Tambah Jadwal</button>
        </div>
        <div class="card">
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Jam</th>
                  <th>Kelas</th>
                  <th>Mata Pelajaran</th>
                  <th>Guru</th>
                  <th class="admin-only">Aksi</th>
                </tr>
              </thead>
              <tbody id="scheduleTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Peminjaman -->
      <section id="peminjaman" class="page">
        <div class="toolbar">
          <div>
            <h2>Peminjaman Lab</h2>
            <p>Kelola pengajuan penggunaan laboratorium oleh siswa atau guru.</p>
          </div>
          <button class="primary" onclick="openModal('borrow')">+ Pengajuan Baru</button>
        </div>
        <div class="card">
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Pemohon</th>
                  <th>Kelas</th>
                  <th>Tanggal</th>
                  <th>Jam</th>
                  <th>Keperluan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="borrowTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Kerusakan -->
      <section id="kerusakan" class="page">
        <div class="toolbar">
          <div>
            <h2>Laporan Kerusakan</h2>
            <p>Catat dan pantau perbaikan perangkat komputer yang bermasalah.</p>
          </div>
          <button class="primary" onclick="openModal('damage')">+ Laporan Kerusakan</button>
        </div>
        <div class="card">
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Komputer</th>
                  <th>Jenis Kerusakan</th>
                  <th>Deskripsi Masalah</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="damageTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Inventaris -->
      <section id="inventaris" class="page">
        <div class="toolbar">
          <div>
            <h2>Inventaris</h2>
            <p>Data perlengkapan dan peralatan pendukung laboratorium.</p>
          </div>
          <button class="primary admin-only" onclick="openModal('inventory')">+ Tambah Barang</button>
        </div>
        <div class="card">
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Barang</th>
                  <th>Kategori</th>
                  <th>Jumlah</th>
                  <th>Kondisi</th>
                  <th>Lokasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="inventoryTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Riwayat -->
      <section id="riwayat" class="page">
        <div class="toolbar">
          <div>
            <h2>Riwayat Penggunaan</h2>
            <p>Catatan penggunaan laboratorium yang telah selesai dilaksanakan.</p>
          </div>
        </div>
        <div class="card">
          <div class="table-scroll-hint">⇄ Geser tabel ke samping untuk melihat detail</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Kelas</th>
                  <th>Guru / Pemohon</th>
                  <th>Keperluan</th>
                  <th>Jumlah PC</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="historyTable"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Page: Laporan -->
      <section id="laporan" class="page">
        <div class="toolbar">
          <div>
            <h2>Laporan Lab</h2>
            <p>Ringkasan dan rekapitulasi data laboratorium komputer.</p>
          </div>
          <button class="primary" onclick="window.print()">Cetak Dokumen</button>
        </div>
        <div class="stats report-stats">
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </span>
            <div>
              <small>Total Komputer</small>
              <strong id="repComputer">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
            </span>
            <div>
              <small>Jenis Inventaris</small>
              <strong id="repInventory">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </span>
            <div>
              <small>Laporan Kerusakan</small>
              <strong id="repDamage">0</strong>
            </div>
          </div>
          <div class="stat">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </span>
            <div>
              <small>Total Jadwal</small>
              <strong id="repSchedule">0</strong>
            </div>
          </div>
        </div>
        <div class="card">
          <h3 style="margin-bottom: 12px;">Ringkasan Operasional</h3>
          <div id="reportSummary"></div>
        </div>
      </section>
    </main>

    <!-- Mobile Bottom Navigation Bar (Thumb Friendly) -->
    <nav class="mobile-bottom-nav" id="mobileBottomNav" aria-label="Navigasi Cepat Mobile">
      <button type="button" class="mobile-nav-btn active" data-page="dashboard">
        <span class="b-icon">🏠</span>
        <span class="b-text">Beranda</span>
      </button>
      <button type="button" class="mobile-nav-btn" data-page="komputer" id="bNavKomputer">
        <span class="b-icon">🖥️</span>
        <span class="b-text">Komputer</span>
      </button>
      <button type="button" class="mobile-nav-btn" data-page="jadwal" id="bNavJadwal">
        <span class="b-icon">📅</span>
        <span class="b-text">Jadwal</span>
      </button>
      <button type="button" class="mobile-nav-btn" data-page="peminjaman">
        <span class="b-icon">📋</span>
        <span class="b-text">Pinjam</span>
      </button>
      <button type="button" class="mobile-nav-btn" id="mobileMenuOpenBtn" aria-label="Buka Menu Lengkap">
        <span class="b-icon">☰</span>
        <span class="b-text">Menu</span>
      </button>
    </nav>
  </div>

  <!-- Shared Modal Dialog -->
  <div class="modal" id="modal">
    <div class="modal-box">
      <div class="modal-head">
        <h3 id="modalTitle">Tambah Data</h3>
        <button type="button" onclick="closeModal()" aria-label="Tutup modal">×</button>
      </div>
      <form id="dataForm"></form>
    </div>
  </div>

  <!-- Toast Notification -->
  <div id="toast" role="alert" aria-live="assertive"></div>

  <!-- Application Script -->
  <script src="{{ asset('script.js') }}?v={{ time() }}"></script>
</body>
</html>
