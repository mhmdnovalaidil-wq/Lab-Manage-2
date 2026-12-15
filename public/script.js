/**
 * LabManage - Sistem Manajemen Lab Komputer v3.0
 * Application Logic, RBAC, Auto-Sync Engine & Interactive Visual Matrix
 */

const legacyComputers = [
  { id: 1, name: "PC-01", spec: "Core i5 • 8GB RAM • SSD 256GB", condition: "Baik", status: "Tersedia" },
  { id: 2, name: "PC-02", spec: "Core i5 • 8GB RAM • SSD 256GB", condition: "Baik", status: "Digunakan" },
  { id: 3, name: "PC-03", spec: "Core i3 • 4GB RAM • SSD 128GB", condition: "Perlu Perawatan", status: "Tersedia" },
  { id: 4, name: "PC-04", spec: "Core i5 • 8GB RAM • SSD 256GB", condition: "Rusak", status: "Rusak" },
  { id: 5, name: "PC-05", spec: "Core i5 • 8GB RAM • SSD 512GB", condition: "Baik", status: "Tersedia" }
];

const seed = {
  computers: [
    ...legacyComputers,
    ...Array.from({ length: 45 }, (_, index) => {
      let id = index + 6;
      let status = id <= 37 ? "Tersedia" : id <= 46 ? "Digunakan" : "Rusak";
      return {
        id,
        name: `PC-${String(id).padStart(2, "0")}`,
        spec: "Core i5 • 8GB RAM • SSD 256GB",
        condition: status === "Rusak" ? "Rusak" : "Baik",
        status
      };
    })
  ],
  schedules: [
    { id: 1, date: new Date().toISOString().slice(0, 10), time: "08:00 - 10:00", className: "X PPLG 1", subject: "Pemrograman Dasar", teacher: "Budi Santoso, S.Kom." },
    { id: 2, date: new Date().toISOString().slice(0, 10), time: "10:30 - 12:30", className: "XI PPLG 2", subject: "Basis Data", teacher: "Siti Rahma, S.Kom." },
    { id: 3, date: "2026-10-17", time: "08:00 - 10:00", className: "X TKJ 1", subject: "Jaringan Komputer", teacher: "Andi Wijaya, S.Kom." },
    { id: 4, date: "2026-10-17", time: "10:30 - 12:30", className: "XI TKJ 2", subject: "Administrasi Sistem Jaringan", teacher: "Wahyu Pratama, S.Kom." }
  ],
  borrows: [
    { id: 1, applicant: "Budi Santoso", className: "XI PPLG 1", date: new Date().toISOString().slice(0, 10), time: "13:00 - 15:00", purpose: "Praktik basis data", pcs: 24, status: "Disetujui" },
    { id: 2, applicant: "Siti Rahma", className: "X PPLG 2", date: "2026-10-17", time: "08:00 - 10:00", purpose: "Praktik HTML & CSS", pcs: 20, status: "Menunggu" }
  ],
  damages: [
    { id: 1, computer: "PC-04", type: "Monitor", desc: "Layar tidak menyala", date: "2026-09-20", status: "Diproses" }
  ],
  inventory: [
    { id: 1, name: "Keyboard", category: "Periferal", qty: 25, condition: "Baik", location: "Lab Komputer 1" },
    { id: 2, name: "Mouse", category: "Periferal", qty: 25, condition: "Baik", location: "Lab Komputer 1" },
    { id: 3, name: "Proyektor", category: "Elektronik", qty: 2, condition: "Baik", location: "Ruang Lab" },
    { id: 4, name: "Printer", category: "Elektronik", qty: 1, condition: "Baik", location: "Ruang Admin" }
  ],
  history: [
    { id: 1, date: "2026-09-19", className: "XI PPLG 2", person: "Siti Rahma", purpose: "Praktik Basis Data", pcs: 24 },
    { id: 2, date: "2026-09-18", className: "X PPLG 1", person: "Budi Santoso", purpose: "Pemrograman Dasar", pcs: 20 }
  ]
};

function load(k) {
  try {
    let stored = JSON.parse(localStorage.getItem("lab_" + k) || "null");
    if (k === "computers" && Array.isArray(stored) && JSON.stringify(stored) === JSON.stringify(legacyComputers)) {
      localStorage.setItem("lab_computers", JSON.stringify(seed.computers));
      return seed.computers.map(x => ({ ...x }));
    }
    const curToday = new Date().toISOString().slice(0, 10);
    if (k === "schedules" && Array.isArray(stored) && stored.length > 0 && stored.some(s => s.date === "2026-09-22")) {
      stored.forEach((s, idx) => {
        if (idx < 2) s.date = curToday;
        else if (s.date === "2026-09-23") s.date = "2026-10-17";
      });
      localStorage.setItem("lab_schedules", JSON.stringify(stored));
      return stored;
    }
    return stored || (seed[k] ? seed[k].map(x => ({ ...x })) : []);
  } catch (e) {
    console.warn("Storage load error:", e);
    return seed[k] ? seed[k].map(x => ({ ...x })) : [];
  }
}

let computers = load("computers");
let schedules = load("schedules");
let borrows = load("borrows");
let damages = load("damages");
let inventory = load("inventory");
let history = load("history");
let activeGridFilter = "all";

/* --------------------------------------------------------------------------
   Backend MySQL API Integration & Offline-First Sync
   -------------------------------------------------------------------------- */
const API_BASE = '/api';

async function fetchAllData() {
  try {
    const res = await fetch(`${API_BASE}/all`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success) {
      computers = json.computers || [];
      schedules = json.schedules || [];
      borrows = json.borrows || [];
      damages = json.damages || [];
      inventory = json.inventory || [];
      history = json.history || [];

      save("computers", computers);
      save("schedules", schedules);
      save("borrows", borrows);
      save("damages", damages);
      save("inventory", inventory);
      save("history", history);

      updateDbStatus(true);
      refresh();
      return true;
    }
  } catch (err) {
    updateDbStatus(false);
  }
  return false;
}

function updateDbStatus(isOnline) {
  const dot = document.getElementById("dbStatusDot");
  const text = document.getElementById("dbStatusText");
  const pill = document.getElementById("dbStatusPill");
  if (text) text.textContent = isOnline ? "MySQL Aktif" : "Offline";
  if (dot) {
    dot.style.background = isOnline ? "#10b981" : "#f59e0b";
  }
  if (pill) {
    pill.title = isOnline ? "Database MySQL terhubung dan aktif" : "Bekerja dalam mode offline lokal";
  }
}

const rolePages = {
  admin: ["dashboard", "komputer", "jadwal", "peminjaman", "kerusakan", "inventaris", "riwayat", "laporan"],
  guru: ["dashboard", "jadwal", "peminjaman", "kerusakan", "inventaris", "riwayat"],
  user: ["dashboard", "komputer", "jadwal", "peminjaman", "kerusakan", "riwayat"]
};

/* --------------------------------------------------------------------------
   Role Configurations & RBAC Details
   -------------------------------------------------------------------------- */
const rolePasswords = {
  user: "siswa123",
  guru: "guru123",
  admin: "admintet"
};

function normalizeRole(r) {
  if (!r) return "user";
  let s = String(r).toLowerCase().trim();
  if (s === "siswa") return "user";
  return s;
}

function isValidPassword(role, pwd) {
  let norm = normalizeRole(role);
  let expected = rolePasswords[norm];
  if (!expected) return false;
  let entered = String(pwd || "").trim();
  return entered === expected || entered.toLowerCase() === expected.toLowerCase();
}

const roleDetails = {
  admin: {
    name: "Admin",
    title: "Administrator Lab",
    badgeClass: "role-admin",
    canManageMaster: true,
    canVerify: true,
    canDelete: true,
    welcomeText: "Kelola data lab, verifikasi peminjaman, dan pantau fasilitas laboratorium secara penuh.",
    notice: "Akses Administrator: Anda memiliki hak penuh untuk menambah, mengedit, memverifikasi status, dan menghapus seluruh data laboratorium."
  },
  guru: {
    name: "Guru",
    title: "Guru Pengajar",
    badgeClass: "role-guru",
    canManageMaster: false,
    canVerify: false,
    canDelete: false,
    welcomeText: "Lihat jadwal lab, ajukan peminjaman ruangan/komputer untuk KBM, dan laporkan kendala fasilitas.",
    notice: "Akses Guru: Anda dapat melihat jadwal & inventaris, mengajukan peminjaman lab untuk kelas, serta melaporkan kerusakan. Anda <strong>tidak dapat mengedit atau memverifikasi data</strong>."
  },
  user: {
    name: "Siswa",
    title: "Siswa",
    badgeClass: "role-user",
    canManageMaster: false,
    canVerify: false,
    canDelete: false,
    welcomeText: "Pantau ketersediaan komputer, periksa jadwal penggunaan lab, dan ajukan peminjaman perangkat mandiri.",
    notice: "Akses Siswa: Anda dapat melihat status komputer & jadwal lab, mengajukan peminjaman, serta melaporkan kerusakan. Anda <strong>tidak dapat mengedit atau memverifikasi data</strong>."
  }
};

function getActiveRole() {
  return normalizeRole(sessionStorage.getItem("lab_role") || "user");
}

function isAdmin() {
  return getActiveRole() === "admin";
}

function save(k, v) {
  try {
    localStorage.setItem("lab_" + k, JSON.stringify(v));
  } catch (e) {
    console.warn("Storage save error:", e);
  }
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}

function badge(s) {
  let c = {
    "Tersedia": "available",
    "Digunakan": "used",
    "Rusak": "broken",
    "Disetujui": "approved",
    "Menunggu": "pending",
    "Ditolak": "rejected",
    "Diproses": "process",
    "Selesai": "done",
    "Baik": "available",
    "Perlu Perawatan": "pending"
  }[s] || "pending";
  return `<span class="badge ${c}">${esc(s)}</span>`;
}

const titles = {
  dashboard: ["Dashboard", "Ringkasan kondisi laboratorium komputer."],
  komputer: ["Data Komputer", "Kelola perangkat komputer laboratorium."],
  jadwal: ["Jadwal Lab", "Jadwal penggunaan laboratorium."],
  peminjaman: ["Peminjaman", "Kelola pengajuan penggunaan laboratorium."],
  kerusakan: ["Laporan Kerusakan", "Catat dan pantau perbaikan perangkat."],
  inventaris: ["Inventaris", "Data perlengkapan laboratorium."],
  riwayat: ["Riwayat Penggunaan", "Catatan penggunaan laboratorium yang sudah selesai."],
  laporan: ["Laporan", "Ringkasan data laboratorium."]
};

/* --------------------------------------------------------------------------
   Synchronization Engine (Peminjaman -> Jadwal Lab & Riwayat)
   -------------------------------------------------------------------------- */

function syncBorrowToScheduleAndHistory(borrow) {
  let existingScheduleIdx = schedules.findIndex(s => s.borrowId == borrow.id);
  let existingHistoryIdx = history.findIndex(h => h.borrowId == borrow.id);

  if (borrow.status === "Disetujui") {
    let scheduleEntry = {
      id: existingScheduleIdx !== -1 ? schedules[existingScheduleIdx].id : (Date.now() + Math.floor(Math.random() * 1000)),
      date: borrow.date,
      time: borrow.time,
      className: borrow.className,
      subject: borrow.purpose || "Peminjaman Lab",
      teacher: `${borrow.applicant} (Peminjam)`,
      borrowId: borrow.id,
      isBorrow: true
    };

    if (existingScheduleIdx !== -1) {
      schedules[existingScheduleIdx] = scheduleEntry;
    } else {
      schedules.push(scheduleEntry);
    }

    let historyEntry = {
      id: existingHistoryIdx !== -1 ? history[existingHistoryIdx].id : (Date.now() + Math.floor(Math.random() * 1000) + 1),
      date: borrow.date,
      className: borrow.className,
      person: borrow.applicant,
      purpose: borrow.purpose || "Peminjaman Lab",
      pcs: Number(borrow.pcs) || 30,
      borrowId: borrow.id
    };

    if (existingHistoryIdx !== -1) {
      history[existingHistoryIdx] = historyEntry;
    } else {
      history.push(historyEntry);
    }
  } else {
    if (existingScheduleIdx !== -1) {
      schedules.splice(existingScheduleIdx, 1);
    }
    if (existingHistoryIdx !== -1) {
      history.splice(existingHistoryIdx, 1);
    }
  }
}

function syncAllApprovedBorrows() {
  if (localStorage.getItem("lab_seed_synced")) return;

  let changed = false;
  borrows.forEach(b => {
    if (b.status === "Disetujui") {
      let hasSchedule = schedules.some(s => s.borrowId == b.id);
      let hasHistory = history.some(h => h.borrowId == b.id);

      if (!hasSchedule) {
        schedules.push({
          id: Date.now() + Math.floor(Math.random() * 10000),
          date: b.date,
          time: b.time,
          className: b.className,
          subject: b.purpose || "Peminjaman Lab",
          teacher: `${b.applicant} (Peminjam)`,
          borrowId: b.id,
          isBorrow: true
        });
        changed = true;
      }

      if (!hasHistory) {
        history.push({
          id: Date.now() + Math.floor(Math.random() * 10000) + 1,
          date: b.date,
          className: b.className,
          person: b.applicant,
          purpose: b.purpose || "Peminjaman Lab",
          pcs: Number(b.pcs) || 30,
          borrowId: b.id
        });
        changed = true;
      }
    }
  });

  localStorage.setItem("lab_seed_synced", "true");
  if (changed) {
    save("schedules", schedules);
    save("history", history);
  }
}

syncAllApprovedBorrows();

/* --------------------------------------------------------------------------
   App Entry & Role UI Initialization
   -------------------------------------------------------------------------- */

function enterApp(role) {
  const roleCfg = roleDetails[role] || roleDetails.user;
  const roleEl = document.getElementById("currentRole");
  const loginEl = document.getElementById("loginScreen");
  const appEl = document.getElementById("appShell");
  const bannerEl = document.getElementById("roleNoticeBanner");
  const heroCopy = document.getElementById("heroWelcomeCopy");

  if (roleEl) {
    roleEl.className = `role-indicator ${roleCfg.badgeClass}`;
    roleEl.innerHTML = `<span class="role-name-text">${roleCfg.name}</span><span class="role-full-text"> (${role === 'admin' ? 'Akses Penuh' : 'Terbatas'})</span>`;
  }

  if (bannerEl) {
    bannerEl.className = `role-notice ${role !== 'admin' ? 'notice-restricted' : ''}`;
    bannerEl.innerHTML = `<div><strong>Mode Akses: ${roleCfg.title}</strong> — ${roleCfg.notice}</div>`;
  }

  if (heroCopy) {
    heroCopy.textContent = roleCfg.welcomeText;
  }

  document.body.classList.toggle("role-non-admin", role !== "admin");

  document.querySelectorAll(".admin-only").forEach(el => {
    el.style.display = role === "admin" ? "" : "none";
  });

  const allowedPages = rolePages[role] || rolePages.user;
  document.querySelectorAll(".nav-item").forEach(navBtn => {
    const page = navBtn.dataset.page;
    navBtn.style.display = allowedPages.includes(page) ? "" : "none";
  });

  const bNavKomputer = document.getElementById("bNavKomputer");
  const bNavJadwal = document.getElementById("bNavJadwal");
  if (bNavKomputer) bNavKomputer.style.display = allowedPages.includes("komputer") ? "" : "none";
  if (bNavJadwal) bNavJadwal.style.display = !allowedPages.includes("komputer") ? "" : "none";

  const activePage = document.querySelector(".page.active");
  if (activePage && !allowedPages.includes(activePage.id)) {
    showPage("dashboard");
  }

  if (loginEl) loginEl.hidden = true;
  if (appEl) appEl.hidden = false;
  refresh();
}

/* --------------------------------------------------------------------------
   Login Screen Interactions (Secure Manual Authentication)
   -------------------------------------------------------------------------- */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    let roleSelect = document.getElementById("loginRole");
    let rawRole = roleSelect ? roleSelect.value : "";
    let role = normalizeRole(rawRole);
    let passInput = document.getElementById("loginPassword");
    let password = passInput ? passInput.value.trim() : "";
    let errorEl = document.getElementById("loginError");

    if (!rawRole) {
      if (errorEl) errorEl.textContent = "Silakan pilih peran pengguna terlebih dahulu.";
      return;
    }

    if (!password) {
      if (errorEl) errorEl.textContent = "Silakan masukkan kata sandi resmi.";
      return;
    }

    if (!isValidPassword(role, password)) {
      if (errorEl) {
        errorEl.textContent = "Kata sandi tidak sesuai untuk peran tersebut.";
      }
      if (passInput) {
        passInput.value = "";
        passInput.focus();
      }
      return;
    }

    sessionStorage.setItem("lab_role", role);
    if (errorEl) errorEl.textContent = "";
    if (passInput) passInput.value = "";
    enterApp(role);
  });
}

// Role Cards Click Interaction: Highlights card & sets dropdown (never auto-fills/shows password)
document.querySelectorAll(".role-card-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    let rawRole = btn.dataset.role;
    let role = normalizeRole(rawRole);
    
    document.querySelectorAll(".role-card-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    let roleSelect = document.getElementById("loginRole");
    let passInput = document.getElementById("loginPassword");
    let errorEl = document.getElementById("loginError");

    if (roleSelect) roleSelect.value = rawRole || role;
    if (errorEl) errorEl.textContent = "";

    if (passInput) {
      passInput.value = "";
      passInput.focus();
    }
  });
});

// Sync Dropdown Select changes with Role Cards (never auto-fills/shows password)
const loginRoleSelect = document.getElementById("loginRole");
if (loginRoleSelect) {
  loginRoleSelect.addEventListener("change", e => {
    let val = normalizeRole(e.target.value);
    document.querySelectorAll(".role-card-btn").forEach(b => {
      b.classList.toggle("active", normalizeRole(b.dataset.role) === val);
    });
    let passInput = document.getElementById("loginPassword");
    let errorEl = document.getElementById("loginError");
    if (passInput) {
      passInput.value = "";
      passInput.focus();
    }
    if (errorEl) errorEl.textContent = "";
  });
}

function setPasswordVisibility(visible) {
  let input = document.getElementById("loginPassword");
  let button = document.getElementById("togglePassword");
  if (!input || !button) return;

  input.type = visible ? "text" : "password";
  button.textContent = visible ? "Sembunyikan" : "Tampilkan";
  button.setAttribute("aria-label", visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
  button.setAttribute("aria-pressed", String(visible));
}

const togglePasswordBtn = document.getElementById("togglePassword");
if (togglePasswordBtn) {
  togglePasswordBtn.addEventListener("click", () => {
    let input = document.getElementById("loginPassword");
    if (input) setPasswordVisibility(input.type === "password");
  });
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("lab_role");
    let appShell = document.getElementById("appShell");
    let loginScreen = document.getElementById("loginScreen");
    let form = document.getElementById("loginForm");
    let errorEl = document.getElementById("loginError");

    if (appShell) appShell.hidden = true;
    if (form) form.reset();
    document.querySelectorAll(".role-card-btn").forEach(b => b.classList.remove("active"));
    let roleSelect = document.getElementById("loginRole");
    if (roleSelect) roleSelect.value = "";
    let passInput = document.getElementById("loginPassword");
    if (passInput) passInput.value = "";
    setPasswordVisibility(false);
    if (errorEl) errorEl.textContent = "";
    if (loginScreen) loginScreen.hidden = false;
  });
}

const activeRole = sessionStorage.getItem("lab_role");
if (activeRole) {
  let norm = normalizeRole(activeRole);
  if (roleDetails[norm]) {
    enterApp(norm);
  }
}

/* --------------------------------------------------------------------------
   Mobile Drawer & Navigation Handlers
   -------------------------------------------------------------------------- */
function openMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const toggleBtn = document.getElementById("sidebarToggle");
  if (sidebar) sidebar.classList.add("open");
  if (overlay) overlay.classList.add("active");
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-expanded", "true");
    toggleBtn.classList.add("active");
  }
  document.body.classList.add("sidebar-open-lock");
}

function closeMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const toggleBtn = document.getElementById("sidebarToggle");
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("active");
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.classList.remove("active");
  }
  document.body.classList.remove("sidebar-open-lock");
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  if (sidebar && sidebar.classList.contains("open")) {
    closeMobileSidebar();
  } else {
    openMobileSidebar();
  }
}

const sidebarToggleBtn = document.getElementById("sidebarToggle");
if (sidebarToggleBtn) {
  sidebarToggleBtn.addEventListener("click", toggleMobileSidebar);
}

const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
if (sidebarCloseBtn) {
  sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
}

const sidebarOverlay = document.getElementById("sidebarOverlay");
if (sidebarOverlay) {
  sidebarOverlay.addEventListener("click", closeMobileSidebar);
}

const mobileMenuOpenBtn = document.getElementById("mobileMenuOpenBtn");
if (mobileMenuOpenBtn) {
  mobileMenuOpenBtn.addEventListener("click", openMobileSidebar);
}

function showPage(page) {
  const role = getActiveRole();
  const allowedPages = rolePages[role] || rolePages.user;
  if (!allowedPages.includes(page)) {
    page = "dashboard";
  }

  document.querySelectorAll(".page").forEach(x => x.classList.toggle("active", x.id === page));
  document.querySelectorAll(".nav-item").forEach(x => x.classList.toggle("active", x.dataset.page === page));
  document.querySelectorAll(".mobile-nav-btn").forEach(x => {
    if (x.dataset.page) {
      x.classList.toggle("active", x.dataset.page === page);
    }
  });

  let titleEl = document.getElementById("pageTitle");
  let subEl = document.getElementById("pageSubtitle");
  if (titleEl && titles[page]) titleEl.textContent = titles[page][0];
  if (subEl && titles[page]) subEl.textContent = titles[page][1];

  if (page === "dashboard") renderDashboard();
  if (page === "laporan") renderReport();

  // Close mobile sidebar drawer automatically on page switch
  closeMobileSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach(x => {
  x.onclick = () => showPage(x.dataset.page);
});

document.querySelectorAll(".mobile-nav-btn[data-page]").forEach(x => {
  x.onclick = () => showPage(x.dataset.page);
});

// Close sidebar or modal with Escape key
window.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeMobileSidebar();
    closeModal();
  }
});

/* --------------------------------------------------------------------------
   Interactive Denah Visual Lab Komputer (Interactive Visual Grid)
   -------------------------------------------------------------------------- */
function filterLabGrid(filter) {
  activeGridFilter = filter;
  document.querySelectorAll(".filter-pill").forEach(pill => {
    pill.classList.toggle("active", pill.textContent.includes(filter === "all" ? "Semua" : filter));
  });
  renderLabGrid();
}

function renderLabGrid() {
  const container = document.getElementById("labGridContainer");
  if (!container) return;

  let filtered = computers;
  if (activeGridFilter !== "all") {
    filtered = computers.filter(c => c.status === activeGridFilter);
  }

  container.innerHTML = filtered.map(c => {
    let statusClass = "status-" + c.status.toLowerCase();
    return `
      <div class="pc-node ${statusClass}" title="${c.name}: ${c.spec} (${c.status})" onclick="inspectPC(${c.id})">
        <span class="pc-led"></span>
        <span class="pc-screen-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        </span>
        <span class="pc-name">${esc(c.name)}</span>
      </div>
    `;
  }).join("") || `<p style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:20px">Tidak ada komputer dengan status ini.</p>`;
}

function inspectPC(id) {
  let c = computers.find(x => x.id == id);
  if (!c) return;
  toast(`${c.name} | ${c.spec} | Kondisi: ${c.condition} | Status: ${c.status}`);
}

/* --------------------------------------------------------------------------
   Render Functions
   -------------------------------------------------------------------------- */

function renderComputers() {
  let q = (document.getElementById("computerSearch")?.value || "").toLowerCase();
  let a = computers.filter(x => Object.values(x).join(" ").toLowerCase().includes(q));
  let tableEl = document.getElementById("computerTable");
  if (!tableEl) return;

  const admin = isAdmin();
  tableEl.innerHTML = a.map((x, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${esc(x.name)}</strong></td>
      <td>${esc(x.spec)}</td>
      <td>${badge(x.condition)}</td>
      <td>${badge(x.status)}</td>
      <td class="actions">
        ${admin ? `
          <button class="small-btn" onclick="editItem('computer', ${x.id})">Edit</button>
          <button class="small-btn delete" onclick="removeItem('computers', ${x.id}, 'Komputer')">Hapus</button>
        ` : `
          <span class="readonly-pill">${esc(x.status)}</span>
        `}
      </td>
    </tr>
  `).join("") || emptyRow(6, "Belum ada data komputer.");
}

function renderSchedules() {
  let tableEl = document.getElementById("scheduleTable");
  if (!tableEl) return;

  const admin = isAdmin();
  tableEl.innerHTML = schedules.slice().sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).map(x => {
    let isFromBorrow = Boolean(x.borrowId);
    let subjectDisplay = isFromBorrow 
      ? `<strong>${esc(x.subject)}</strong> <span class="badge available" style="font-size:10.5px;padding:2px 7px;margin-left:4px">Peminjaman</span>`
      : `<strong>${esc(x.subject)}</strong>`;

    return `
      <tr>
        <td>${esc(x.date)}</td>
        <td>${esc(x.time)}</td>
        <td><strong>${esc(x.className)}</strong></td>
        <td>${subjectDisplay}</td>
        <td>${esc(x.teacher)}</td>
        ${admin ? `
        <td class="actions">
          ${isFromBorrow ? `
            <button class="small-btn" onclick="showPage('peminjaman')" title="Lihat pengajuan peminjaman">Detail Pinjam</button>
          ` : `
            <button class="small-btn" onclick="editItem('schedule', ${x.id})">Edit</button>
          `}
          <button class="small-btn delete" onclick="removeItem('schedules', ${x.id}, 'Jadwal')">Hapus</button>
        </td>
        ` : ``}
      </tr>
    `;
  }).join("") || emptyRow(admin ? 6 : 5, "Belum ada jadwal.");
}

function renderBorrows() {
  let tableEl = document.getElementById("borrowTable");
  if (!tableEl) return;

  const admin = isAdmin();
  tableEl.innerHTML = borrows.slice().sort((a, b) => b.id - a.id).map(x => `
    <tr>
      <td><strong>${esc(x.applicant)}</strong></td>
      <td>${esc(x.className)}</td>
      <td>${esc(x.date)}</td>
      <td>${esc(x.time)}</td>
      <td>${esc(x.purpose)} <small style="display:block;color:#64748b">(${x.pcs || 30} PC)</small></td>
      <td>${badge(x.status)}</td>
      <td class="actions">
        ${admin ? `
          ${x.status === "Menunggu" ? `
            <button class="small-btn btn-approve" title="Setujui dan masukkan ke Jadwal & Riwayat" onclick="verifyBorrow(${x.id}, 'Disetujui')">Setujui</button>
            <button class="small-btn btn-reject" title="Tolak pengajuan peminjaman" onclick="verifyBorrow(${x.id}, 'Ditolak')">Tolak</button>
          ` : `
            <button class="small-btn" title="Ubah status peminjaman" onclick="cycleBorrow(${x.id})">Ubah Status</button>
          `}
          <button class="small-btn delete" onclick="removeItem('borrows', ${x.id}, 'Peminjaman')">Hapus</button>
        ` : `
          <span class="readonly-pill">
            ${x.status === "Menunggu" ? "Menunggu Verifikasi" : x.status === "Disetujui" ? "Disetujui" : "Ditolak"}
          </span>
        `}
      </td>
    </tr>
  `).join("") || emptyRow(7, "Belum ada pengajuan.");
}

function renderDamages() {
  let tableEl = document.getElementById("damageTable");
  if (!tableEl) return;

  const admin = isAdmin();
  tableEl.innerHTML = damages.map(x => `
    <tr>
      <td><strong>${esc(x.computer)}</strong></td>
      <td>${esc(x.type)}</td>
      <td>${esc(x.desc)}</td>
      <td>${esc(x.date)}</td>
      <td>${badge(x.status)}</td>
      <td class="actions">
        ${admin ? `
          <button class="small-btn" title="Ubah status perbaikan" onclick="cycleDamage(${x.id})">Ubah Status</button>
          <button class="small-btn delete" onclick="removeItem('damages', ${x.id}, 'Laporan')">Hapus</button>
        ` : `
          <span class="readonly-pill">
            ${x.status === "Diproses" ? "Sedang Ditangani" : "Selesai"}
          </span>
        `}
      </td>
    </tr>
  `).join("") || emptyRow(6, "Belum ada laporan kerusakan.");
}

function renderInventory() {
  let tableEl = document.getElementById("inventoryTable");
  if (!tableEl) return;

  const admin = isAdmin();
  tableEl.innerHTML = inventory.map(x => `
    <tr>
      <td><strong>${esc(x.name)}</strong></td>
      <td>${esc(x.category)}</td>
      <td>${x.qty}</td>
      <td>${badge(x.condition)}</td>
      <td>${esc(x.location)}</td>
      <td class="actions">
        ${admin ? `
          <button class="small-btn" onclick="editItem('inventory', ${x.id})">Edit</button>
          <button class="small-btn delete" onclick="removeItem('inventory', ${x.id}, 'Barang')">Hapus</button>
        ` : `
          <span class="readonly-pill">Tersedia</span>
        `}
      </td>
    </tr>
  `).join("") || emptyRow(6, "Belum ada inventaris.");
}

function renderHistory() {
  let tableEl = document.getElementById("historyTable");
  if (!tableEl) return;

  const adminH = isAdmin();
  tableEl.innerHTML = history.slice().sort((a, b) => b.date.localeCompare(a.date)).map(x => `
    <tr>
      <td>${esc(x.date)}</td>
      <td><strong>${esc(x.className)}</strong></td>
      <td>${esc(x.person)}</td>
      <td>${esc(x.purpose)}</td>
      <td><span class="badge available">${x.pcs || 30} PC</span></td>
      <td class="actions">
        ${adminH ? `<button class="small-btn delete" onclick="removeItem('history', ${x.id}, 'Riwayat')">Hapus</button>` : `<span class="readonly-pill">Tercatat</span>`}
      </td>
    </tr>
  `).join("") || emptyRow(6, "Belum ada riwayat.");
}

function emptyRow(n, t) {
  return `<tr><td colspan="${n}" style="text-align:center;color:#94a3b8;padding:28px">${t}</td></tr>`;
}

function renderDashboard() {
  let total = computers.length;
  let avail = computers.filter(x => x.status === "Tersedia").length;
  let broken = computers.filter(x => x.status === "Rusak").length;
  let active = borrows.filter(x => x.status === "Disetujui" || x.status === "Menunggu").length;

  let elComp = document.getElementById("statComputer");
  let elAvail = document.getElementById("statAvailable");
  let elBroken = document.getElementById("statBroken");
  let elBorrow = document.getElementById("statBorrow");

  if (elComp) elComp.textContent = total;
  if (elAvail) elAvail.textContent = avail;
  if (elBroken) elBroken.textContent = broken;
  if (elBorrow) elBorrow.textContent = active;

  renderLabGrid();

  let today = new Date().toISOString().slice(0, 10);
  let sortedSchedules = schedules.slice().sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  let todayEl = document.getElementById("todaySchedule");
  if (todayEl) {
    if (sortedSchedules.length === 0) {
      todayEl.innerHTML = "<p style='color:#94a3b8;font-size:13px;padding:12px 0;text-align:center'>Belum ada jadwal lab terdaftar.</p>";
    } else {
      todayEl.innerHTML = sortedSchedules.map(x => {
        let isToday = (x.date === today);
        let isFromBorrow = Boolean(x.borrowId);
        let dateBadge = isToday
          ? `<span class="badge available" style="font-size:10.5px;padding:2px 8px">Hari Ini (${esc(x.date)})</span>`
          : `<span class="badge" style="font-size:10.5px;padding:2px 8px;background:var(--surface-2);color:var(--text-secondary);border:1px solid var(--border)">${esc(x.date)}</span>`;
        let borrowBadge = isFromBorrow
          ? `<span class="badge available" style="font-size:10px;padding:2px 7px">Peminjaman</span>`
          : ``;

        return `
          <div class="schedule-item ${isToday ? 'today-highlight' : ''}">
            <div class="schedule-item-top">
              <div class="schedule-badges">
                ${dateBadge}
                <span class="schedule-time">${esc(x.time)}</span>
                ${borrowBadge}
              </div>
              <span class="schedule-class-pill">${esc(x.className)}</span>
            </div>
            <strong>${esc(x.subject)}</strong>
            <small>Guru: ${esc(x.teacher)}</small>
          </div>
        `;
      }).join("");
    }
  }

  let used = computers.filter(x => x.status === "Digunakan").length;
  let barsEl = document.getElementById("statusBars");
  if (barsEl) {
    barsEl.innerHTML = `${bar("Tersedia", avail, total)}${bar("Digunakan", used, total)}${bar("Rusak", broken, total)}`;
  }
}

function bar(label, n, total) {
  let p = total ? Math.round((n / total) * 100) : 0;
  return `
    <div class="bar-row">
      <div class="bar-label">
        <span>${label}</span>
        <b>${n} (${p}%)</b>
      </div>
      <div class="bar">
        <i style="width:${p}%"></i>
      </div>
    </div>
  `;
}

function renderReport() {
  let repComp = document.getElementById("repComputer");
  let repInv = document.getElementById("repInventory");
  let repDam = document.getElementById("repDamage");
  let repSch = document.getElementById("repSchedule");
  let repSum = document.getElementById("reportSummary");

  if (repComp) repComp.textContent = computers.length;
  if (repInv) repInv.textContent = inventory.length;
  if (repDam) repDam.textContent = damages.length;
  if (repSch) repSch.textContent = schedules.length;

  if (repSum) {
    repSum.innerHTML = `
      <p style="line-height:2;color:var(--text-secondary)">
        Laboratorium memiliki <b>${computers.length}</b> unit komputer, <b>${inventory.length}</b> jenis inventaris perlengkapan, 
        <b>${schedules.length}</b> jadwal kegiatan, dan <b>${damages.length}</b> catatan laporan kerusakan. 
        Peminjaman lab aktif atau menunggu: <b>${borrows.filter(x => x.status !== "Ditolak").length}</b> berkas.
      </p>
    `;
  }
}

/* --------------------------------------------------------------------------
   Modal & Mutation Functions
   -------------------------------------------------------------------------- */

function openModal(type, id = null) {
  const admin = isAdmin();

  if (id && !admin) {
    toast("Akses Ditolak: Hanya Admin yang dapat mengedit data.");
    return;
  }

  if (!admin && (type === "computer" || type === "schedule" || type === "inventory")) {
    toast("Akses Ditolak: Hanya Admin yang dapat menambah data master lab.");
    return;
  }

  let configs = {
    computer: {
      title: id ? "Edit Komputer" : "Tambah Komputer",
      fields: [
        ["name", "Nomor Komputer", "text"],
        ["spec", "Spesifikasi", "text"],
        ["condition", "Kondisi", "select:Baik|Perlu Perawatan|Rusak"],
        ["status", "Status", "select:Tersedia|Digunakan|Rusak"]
      ]
    },
    schedule: {
      title: id ? "Edit Jadwal" : "Tambah Jadwal",
      fields: [
        ["date", "Tanggal", "date"],
        ["time", "Jam", "text"],
        ["className", "Kelas", "text"],
        ["subject", "Mata Pelajaran", "text"],
        ["teacher", "Guru", "text"]
      ]
    },
    borrow: {
      title: id ? "Edit Peminjaman" : "Pengajuan Peminjaman Lab",
      fields: admin ? [
        ["applicant", "Nama Pemohon", "text"],
        ["className", "Kelas", "text"],
        ["date", "Tanggal", "date"],
        ["time", "Jam", "text"],
        ["pcs", "Jumlah PC Digunakan", "number"],
        ["purpose", "Keperluan", "textarea"],
        ["status", "Status Verifikasi", "select:Menunggu|Disetujui|Ditolak"]
      ] : [
        ["applicant", "Nama Pemohon", "text"],
        ["className", "Kelas", "text"],
        ["date", "Tanggal", "date"],
        ["time", "Jam", "text"],
        ["pcs", "Jumlah PC Digunakan", "number"],
        ["purpose", "Keperluan", "textarea"]
      ]
    },
    damage: {
      title: id ? "Edit Laporan Kerusakan" : "Laporan Kerusakan Perangkat",
      fields: admin ? [
        ["computer", "Komputer", "text"],
        ["type", "Jenis Kerusakan", "text"],
        ["desc", "Deskripsi Masalah", "textarea"],
        ["date", "Tanggal", "date"],
        ["status", "Status Penanganan", "select:Diproses|Selesai"]
      ] : [
        ["computer", "Komputer", "text"],
        ["type", "Jenis Kerusakan", "text"],
        ["desc", "Deskripsi Masalah", "textarea"],
        ["date", "Tanggal", "date"]
      ]
    },
    inventory: {
      title: id ? "Edit Inventaris" : "Tambah Inventaris",
      fields: [
        ["name", "Nama Barang", "text"],
        ["category", "Kategori", "text"],
        ["qty", "Jumlah", "number"],
        ["condition", "Kondisi", "select:Baik|Perlu Perawatan|Rusak"],
        ["location", "Lokasi", "text"]
      ]
    }
  };

  let c = configs[type];
  if (!c) return;

  let pool = { computer: computers, schedule: schedules, borrow: borrows, damage: damages, inventory: inventory }[type];
  let item = id ? pool.find(x => x.id == id) || {} : {};

  let titleEl = document.getElementById("modalTitle");
  if (titleEl) titleEl.textContent = c.title;

  let formEl = document.getElementById("dataForm");
  if (!formEl) return;

  let roleHintHtml = "";
  if (!admin && type === "borrow") {
    roleHintHtml = `<div class="form-hint">Pengajuan peminjaman akan otomatis berstatus <strong>Menunggu</strong> verifikasi dari Administrator Lab. Setelah disetujui, jadwal dan riwayat akan otomatis tercatat.</div>`;
  } else if (!admin && type === "damage") {
    roleHintHtml = `<div class="form-hint warning">Laporan kerusakan akan diteruskan ke Administrator & Teknisi Lab dengan status awal <strong>Diproses</strong>.</div>`;
  }

  formEl.innerHTML = `
    ${roleHintHtml}
    <div class="form-grid">
      ${c.fields.map(f => {
        let [key, label, t] = f;
        let input = "";
        let val = item[key] !== undefined ? item[key] : (key === "pcs" ? 30 : "");
        if (t.startsWith("select:")) {
          let opts = t.slice(7).split("|");
          input = `
            <select name="${key}" required>
              ${opts.map(o => `<option value="${o}" ${String(val) === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>
          `;
        } else if (t === "textarea") {
          input = `<textarea name="${key}" required>${esc(val)}</textarea>`;
        } else {
          input = `<input name="${key}" type="${t}" value="${esc(val)}" required>`;
        }
        return `<div class="field ${t === "textarea" ? "full" : ""}"><label>${label}</label>${input}</div>`;
      }).join("")}
    </div>
    <div class="form-actions">
      <button type="button" class="secondary" onclick="closeModal()">Batal</button>
      <button type="submit" class="primary">${id ? "Simpan Perubahan" : "Kirim Data"}</button>
    </div>
  `;

  formEl.onsubmit = e => {
    e.preventDefault();
    let data = Object.fromEntries(new FormData(e.target));
    if (data.qty !== undefined) data.qty = Number(data.qty);
    if (data.pcs !== undefined) data.pcs = Number(data.pcs) || 30;

    if (!admin) {
      if (type === "borrow") {
        data.status = "Menunggu";
      } else if (type === "damage") {
        data.status = "Diproses";
      }
    }

    let map = {
      computer: ["computers", computers],
      schedule: ["schedules", schedules],
      borrow: ["borrows", borrows],
      damage: ["damages", damages],
      inventory: ["inventory", inventory]
    }[type];

    let targetId = id ? id : Date.now();
    data.id = targetId;

    if (id) {
      let i = map[1].findIndex(x => x.id == id);
      if (i !== -1) map[1][i] = data;
    } else {
      map[1].push(data);
    }

    if (type === "borrow") {
      syncBorrowToScheduleAndHistory(data);
      save("schedules", schedules);
      save("history", history);
    }

    save(map[0], map[1]);
    closeModal();
    refresh();

    // Async sync with MySQL backend
    const endpointMap = {
      computer: "/api/computers",
      schedule: "/api/schedules",
      borrow: "/api/borrows",
      damage: "/api/damages",
      inventory: "/api/inventory"
    };
    const apiUrl = id ? `${endpointMap[type]}/${id}` : endpointMap[type];
    const apiMethod = id ? "PUT" : "POST";
    fetch(apiUrl, {
      method: apiMethod,
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(() => fetchAllData())
    .catch(err => console.warn("API sync fallback to local:", err));

    if (type === "borrow" && data.status === "Disetujui") {
      toast("Peminjaman disetujui! Otomatis masuk ke Jadwal Lab dan Riwayat Penggunaan.");
    } else if (type === "borrow" && data.status === "Menunggu") {
      toast("Pengajuan peminjaman berhasil dikirim. Menunggu verifikasi Admin.");
    } else {
      toast(id ? "Data berhasil diperbarui" : "Data berhasil disimpan");
    }
  };

  let modalEl = document.getElementById("modal");
  if (modalEl) modalEl.classList.add("show");
}

function closeModal() {
  let modalEl = document.getElementById("modal");
  if (modalEl) modalEl.classList.remove("show");
}

function editItem(type, id) {
  if (!isAdmin()) {
    toast("Akses Ditolak: Hanya Admin yang memiliki izin mengedit data.");
    return;
  }
  openModal(type, id);
}

function removeItem(key, id, label) {
  if (!isAdmin()) {
    toast("Akses Ditolak: Hanya Admin yang memiliki izin menghapus data.");
    return;
  }

  let storeMap = {
    computers: computers,
    schedules: schedules,
    borrows: borrows,
    damages: damages,
    inventory: inventory,
    history: history
  };

  let list = storeMap[key];
  if (!list) return;

  let idx = list.findIndex(x => String(x.id) === String(id) || x.id == id);
  if (idx === -1) {
    toast(`Data ${label || ""} tidak ditemukan.`);
    return;
  }

  if (!confirm(`Apakah Anda yakin ingin menghapus data ${label || "ini"}?`)) {
    return;
  }

  let removedItem = list[idx];

  if (key === "borrows") {
    let targetId = removedItem.id;
    schedules = schedules.filter(s => String(s.borrowId) !== String(targetId) && s.borrowId != targetId);
    history = history.filter(h => String(h.borrowId) !== String(targetId) && h.borrowId != targetId);
    save("schedules", schedules);
    save("history", history);
  } else if (key === "schedules") {
    if (removedItem && removedItem.borrowId) {
      let b = borrows.find(x => String(x.id) === String(removedItem.borrowId) || x.id == removedItem.borrowId);
      if (b) {
        b.status = "Ditolak";
        save("borrows", borrows);
      }
      history = history.filter(h => String(h.borrowId) !== String(removedItem.borrowId) && h.borrowId != removedItem.borrowId);
      save("history", history);
    }
  }

  list.splice(idx, 1);
  save(key, list);
  refresh();

  // Async delete from MySQL backend
  const apiEndpointKey = {
    computers: "/api/computers",
    schedules: "/api/schedules",
    borrows: "/api/borrows",
    damages: "/api/damages",
    inventory: "/api/inventory",
    history: "/api/history"
  };
  if (apiEndpointKey[key]) {
    fetch(`${apiEndpointKey[key]}/${id}`, {
      method: "DELETE",
      headers: { "Accept": "application/json" }
    })
    .then(() => fetchAllData())
    .catch(err => console.warn("API delete fallback:", err));
  }

  toast(`${label || "Data"} berhasil dihapus`);
}

function verifyBorrow(id, targetStatus) {
  if (!isAdmin()) {
    toast("Akses Ditolak: Hanya Admin yang dapat memverifikasi peminjaman.");
    return;
  }
  let borrow = borrows.find(item => item.id == id);
  if (!borrow) return;

  borrow.status = targetStatus;
  syncBorrowToScheduleAndHistory(borrow);

  save("borrows", borrows);
  save("schedules", schedules);
  save("history", history);
  refresh();

  fetch(`/api/borrows/${id}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ status: targetStatus })
  })
  .then(() => fetchAllData())
  .catch(err => console.warn("API verify fallback:", err));

  if (targetStatus === "Disetujui") {
    toast(`Peminjaman disetujui! Data otomatis muncul pada Jadwal Lab & Riwayat Penggunaan.`);
  } else {
    toast(`Peminjaman ditolak.`);
  }
}

function cycleBorrow(id) {
  if (!isAdmin()) {
    toast("Akses Ditolak: Siswa dan Guru tidak memiliki izin memverifikasi peminjaman.");
    return;
  }
  let x = borrows.find(item => item.id == id);
  if (!x) return;
  let st = ["Menunggu", "Disetujui", "Ditolak"];
  let i = st.indexOf(x.status);
  x.status = st[(i + 1) % st.length];

  syncBorrowToScheduleAndHistory(x);

  save("borrows", borrows);
  save("schedules", schedules);
  save("history", history);
  refresh();

  fetch(`/api/borrows/${id}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ status: x.status })
  })
  .then(() => fetchAllData())
  .catch(err => console.warn("API verify fallback:", err));

  if (x.status === "Disetujui") {
    toast(`Status: Disetujui. Otomatis masuk ke Jadwal Lab & Riwayat!`);
  } else if (x.status === "Ditolak") {
    toast(`Status: Ditolak. Dihapus dari Jadwal Lab & Riwayat.`);
  } else {
    toast(`Status: Menunggu Verifikasi.`);
  }
}

function cycleDamage(id) {
  if (!isAdmin()) {
    toast("Akses Ditolak: Siswa dan Guru tidak memiliki izin memverifikasi status kerusakan.");
    return;
  }
  let x = damages.find(item => item.id == id);
  if (!x) return;
  x.status = x.status === "Diproses" ? "Selesai" : "Diproses";
  save("damages", damages);
  refresh();

  fetch(`/api/damages/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ status: x.status })
  })
  .then(() => fetchAllData())
  .catch(err => console.warn("API damage status fallback:", err));

  toast(`Status perbaikan diubah menjadi: ${x.status}`);
}

function refresh() {
  renderComputers();
  renderSchedules();
  renderBorrows();
  renderDamages();
  renderInventory();
  renderHistory();
  renderDashboard();
  renderReport();
}

function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) return;
  t.innerHTML = `<span>${msg}</span>`;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3200);
}

// Theme handling
const themeBtn = document.getElementById("themeBtn");
if (themeBtn) {
  const savedTheme = localStorage.getItem("lab_theme");
  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
    themeBtn.textContent = "☀️";
  } else {
    themeBtn.textContent = "🌙";
  }

  themeBtn.onclick = () => {
    let isDark = document.documentElement.classList.toggle("dark");
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("lab_theme", isDark ? "dark" : "light");
    toast(isDark ? "Mode Gelap (Cyber Dark) diaktifkan" : "Mode Terang (Clean Light) diaktifkan");
  };
}

// Real-time Indonesian clock
function updateClock() {
  const clockEl = document.getElementById("clock");
  if (clockEl) {
    clockEl.textContent = new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }
}
setInterval(updateClock, 1000);
updateClock();

// Initial load: Fast render local cache & sync with MySQL API
refresh();
fetchAllData();
