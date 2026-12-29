// Multi-role Authentication & RBAC definition for all 10 Pondok roles

const Auth = (() => {
  const SESSION_KEY = 'simpondok_session_v1';

  const ROLES = [
    {
      id: 'kepala',
      username: 'kepala',
      password: 'pondok123',
      name: 'KH. Ahmad Fauzan, M.Pd',
      title: 'Kepala Pondok',
      shortTitle: 'Kepala Pondok',
      icon: '🕌',
      color: 'emerald',
      defaultRoute: 'kepala',
      description: 'Pengawasan menyeluruh, persetujuan anggaran/izin, & pengumuman resmi'
    },
    {
      id: 'sekretaris',
      username: 'sekretaris',
      password: 'pondok123',
      name: 'Ust. Abdullah Hakim',
      title: 'Sekretaris Umum',
      shortTitle: 'Sekretaris',
      icon: '📋',
      color: 'sky',
      defaultRoute: 'sekretaris',
      description: 'Data induk santri, kamar asrama, pengurus, surat & agenda pondok'
    },
    {
      id: 'bendahara',
      username: 'bendahara',
      password: 'pondok123',
      name: 'Ustzh. Siti Maryam, S.E',
      title: 'Bendahara Pondok',
      shortTitle: 'Bendahara',
      icon: '💰',
      color: 'amber',
      defaultRoute: 'bendahara',
      description: 'Syahriah santri, kas masuk/keluar, & realisasi anggaran biro'
    },
    {
      id: 'madin',
      username: 'madin',
      password: 'pondok123',
      name: 'Ust. M. Sholehuddin',
      title: 'Kepala Madrasah Diniyah',
      shortTitle: 'Madin',
      icon: '📖',
      color: 'teal',
      defaultRoute: 'madin',
      description: 'Kelas marhalah, jadwal kitab kuning, absensi, nilai & hafalan'
    },
    {
      id: 'keamanan',
      username: 'keamanan',
      password: 'pondok123',
      name: 'Ust. Hasan Basri',
      title: 'Biro Keamanan',
      shortTitle: 'Keamanan',
      icon: '🛡️',
      color: 'indigo',
      defaultRoute: 'keamanan',
      description: 'Izin pulang/keluar, catatan pelanggaran & takzir, piket & buku tamu'
    },
    {
      id: 'kesehatan',
      username: 'kesehatan',
      password: 'pondok123',
      name: 'Ns. Luthfiyah, S.Kep',
      title: 'Biro Kesehatan (Poskestren)',
      shortTitle: 'Kesehatan',
      icon: '🩺',
      color: 'rose',
      defaultRoute: 'kesehatan',
      description: 'Kunjungan sakit, rawat UKS, stok obat & rujukan klinik'
    },
    {
      id: 'konseling',
      username: 'konseling',
      password: 'pondok123',
      name: 'Ust. Farhan Nafis, S.Psi',
      title: 'Biro Konseling (BK)',
      shortTitle: 'Konseling',
      icon: '💬',
      color: 'violet',
      defaultRoute: 'konseling',
      description: 'Sesi bimbingan konseling santri, pembinaan & tindak lanjut'
    },
    {
      id: 'kebersihan',
      username: 'kebersihan',
      password: 'pondok123',
      name: 'Ust. Ridwan Kamil',
      title: 'Biro Kebersihan',
      shortTitle: 'Kebersihan',
      icon: '🧹',
      color: 'lime',
      defaultRoute: 'kebersihan',
      description: 'Inspeksi & skor kebersihan kamar, jadwal roan & piket area'
    },
    {
      id: 'laundry',
      username: 'laundry',
      password: 'pondok123',
      name: 'Mbak Rahma Aulia',
      title: 'Biro Laundry',
      shortTitle: 'Laundry',
      icon: '👕',
      color: 'cyan',
      defaultRoute: 'laundry',
      description: 'Penerimaan cucian santri, tracking cuci-setrika-siap ambil & tagihan'
    },
    {
      id: 'sarpras',
      username: 'sarpras',
      password: 'pondok123',
      name: 'Mas Teguh Santoso',
      title: 'Biro Sarpras',
      shortTitle: 'Sarpras',
      icon: '🔧',
      color: 'orange',
      defaultRoute: 'sarpras',
      description: 'Inventaris aset, laporan kerusakan, peminjaman & pengajuan pengadaan'
    }
  ];

  // Navigation items for sidebar; Kepala Pondok has access to all modules.
  // Other roles get full access to their own module + shared overview/direktori santri (read-only if not Sekretaris).
  const NAV_ITEMS = [
    { id: 'kepala', label: 'Kepala Pondok', icon: '🕌', group: 'Pimpinan & Inti' },
    { id: 'sekretaris', label: 'Sekretaris', icon: '📋', group: 'Pimpinan & Inti' },
    { id: 'bendahara', label: 'Bendahara', icon: '💰', group: 'Pimpinan & Inti' },
    { id: 'madin', label: 'Madrasah Diniyah', icon: '📖', group: 'Pendidikan' },
    { id: 'keamanan', label: 'Biro Keamanan', icon: '🛡️', group: 'Biro Pelayanan' },
    { id: 'kesehatan', label: 'Biro Kesehatan', icon: '🩺', group: 'Biro Pelayanan' },
    { id: 'konseling', label: 'Biro Konseling', icon: '💬', group: 'Biro Pelayanan' },
    { id: 'kebersihan', label: 'Biro Kebersihan', icon: '🧹', group: 'Biro Pelayanan' },
    { id: 'laundry', label: 'Biro Laundry', icon: '👕', group: 'Biro Pelayanan' },
    { id: 'sarpras', label: 'Biro Sarpras', icon: '🔧', group: 'Biro Pelayanan' }
  ];

  function getRoles() {
    return ROLES;
  }

  function getNavItems() {
    return NAV_ITEMS;
  }

  function getCurrentUser() {
    try {
      const roleId = localStorage.getItem(SESSION_KEY);
      if (!roleId) return null;
      return ROLES.find((r) => r.id === roleId) || null;
    } catch {
      return null;
    }
  }

  function canAccessModule(moduleId, user = getCurrentUser()) {
    if (!user) return false;
    if (user.id === 'kepala') return true;
    // Every role can view their own module, plus read-only Kepala/Pengumuman or Sekretaris Santri directory?
    // Keep clean RBAC: each non-kepala role accesses their primary module + Direktori Santri & Pengumuman via sekretaris/info or full switcher.
    // Even better: allow non-kepala roles to access their own module AND view Pengumuman/Direktori Santri (read-only tab inside Sekretaris) if needed,
    // while keeping sidebar focused or clearly badged! Let's let non-kepala users access their own module + Direktori Santri (sekretaris read-only) so RBAC feels real,
    // and use the Quick Role Switcher in the header to jump across all 10 roles!
    if (user.id === moduleId) return true;
    if (moduleId === 'sekretaris') return true; // read-only directory access for cross-biro reference
    return false;
  }

  function canEditModule(moduleId, user = getCurrentUser()) {
    if (!user) return false;
    if (user.id === 'kepala') return true;
    return user.id === moduleId;
  }

  function login(username, password) {
    const clean = (username || '').trim().toLowerCase();
    const role = ROLES.find((r) => r.username === clean || r.id === clean);
    if (!role) {
      return { ok: false, message: 'Username/peran tidak ditemukan. Coba: kepala, sekretaris, bendahara, madin, keamanan, kesehatan, konseling, kebersihan, laundry, sarpras.' };
    }
    if (password !== role.password) {
      return { ok: false, message: 'Kata sandi salah. Kata sandi demo default adalah: pondok123' };
    }
    localStorage.setItem(SESSION_KEY, role.id);
    return { ok: true, user: role };
  }

  function quickLogin(roleId) {
    const role = ROLES.find((r) => r.id === roleId);
    if (!role) return;
    localStorage.setItem(SESSION_KEY, role.id);
    App.onAuthChanged(role.defaultRoute);
    UI.toast(`Masuk sebagai ${role.title}`, 'success');
  }

  function switchRole(roleId) {
    const role = ROLES.find((r) => r.id === roleId);
    if (!role) return;
    localStorage.setItem(SESSION_KEY, role.id);
    App.onAuthChanged(role.defaultRoute);
    UI.toast(`Beralih ke peran: ${role.title}`, 'info');
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    App.onAuthChanged(null);
  }

  return {
    getRoles,
    getNavItems,
    getCurrentUser,
    canAccessModule,
    canEditModule,
    login,
    quickLogin,
    switchRole,
    logout
  };
})();
