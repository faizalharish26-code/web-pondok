// Main Application Router & Shell Controller

const App = (() => {
  let currentRoute = 'kepala';

  const MODULES = {
    kepala: {
      title: 'Dashboard Kepala Pondok',
      subtitle: 'Pengawasan terpadu 9 unit/biro, persetujuan anggaran, & pengumuman resmi',
      handler: () => KepalaModule.render()
    },
    sekretaris: {
      title: 'Kesekretariatan Pondok',
      subtitle: 'Data induk santri, asrama/kamar, pengurus, surat-menyurat, & agenda pondok',
      handler: () => SekretarisModule.render()
    },
    bendahara: {
      title: 'Bendahara & Keuangan',
      subtitle: 'Tagihan syahriah santri, buku kas masuk/keluar, & realisasi anggaran biro',
      handler: () => BendaharaModule.render()
    },
    madin: {
      title: 'Madrasah Diniyah (Madin)',
      subtitle: 'Kelas marhalah, jadwal kitab kuning, presensi santri, & nilai hafalan',
      handler: () => MadinModule.render()
    },
    keamanan: {
      title: 'Biro Keamanan',
      subtitle: 'Perizinan pulang/keluar pondok, pelanggaran & takzir, piket, & buku tamu',
      handler: () => KeamananModule.render()
    },
    kesehatan: {
      title: 'Biro Kesehatan (Poskestren)',
      subtitle: 'Rekam sakit santri, rawat UKS, stok obat, & rujukan klinik/rumah sakit',
      handler: () => KesehatanModule.render()
    },
    konseling: {
      title: 'Biro Konseling (BK)',
      subtitle: 'Jadwal sesi bimbingan konseling, catatan pembinaan, & tindak lanjut santri',
      handler: () => KonselingModule.render()
    },
    kebersihan: {
      title: 'Biro Kebersihan',
      subtitle: 'Inspeksi & peringkat kebersihan kamar asrama serta jadwal roan area umum',
      handler: () => KebersihanModule.render()
    },
    laundry: {
      title: 'Biro Laundry',
      subtitle: 'Penerimaan cucian santri, pelacakan proses cuci-setrika-ambil, & tagihan',
      handler: () => LaundryModule.render()
    },
    sarpras: {
      title: 'Biro Sarana & Prasarana',
      subtitle: 'Inventaris aset pondok, laporan kerusakan, peminjaman, & pengajuan pengadaan',
      handler: () => SarprasModule.render()
    }
  };

  function init() {
    Store.get(); // Initialize seed data if empty
    renderQuickLoginGrid();
    bindLoginForm();

    // Close modal on backdrop click or Escape key
    document.getElementById('modal-root').addEventListener('click', (e) => {
      if (e.target.id === 'modal-root') UI.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.closeModal();
    });

    const user = Auth.getCurrentUser();
    onAuthChanged(user ? user.defaultRoute : null);
  }

  function renderQuickLoginGrid() {
    const grid = document.getElementById('quick-login-grid');
    if (!grid) return;
    grid.innerHTML = Auth.getRoles()
      .map(
        (r) => `
      <button type="button" onclick="Auth.quickLogin('${r.id}')"
        class="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-300 transition text-left group cursor-pointer">
        <div class="text-lg mb-1">${r.icon}</div>
        <p class="text-xs font-bold text-slate-800 group-hover:text-emerald-800 truncate">${UI.esc(r.shortTitle)}</p>
        <p class="text-[10px] text-slate-400 font-mono truncate">${UI.esc(r.username)}</p>
      </button>
    `
      )
      .join('');
  }

  function bindLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('login-username').value;
      const password = document.getElementById('login-password').value;
      const errBox = document.getElementById('login-error');
      const res = Auth.login(username, password);
      if (!res.ok) {
        errBox.textContent = res.message;
        errBox.classList.remove('hidden');
        return;
      }
      errBox.classList.add('hidden');
      onAuthChanged(res.user.defaultRoute);
      UI.toast(`Selamat datang, ${res.user.name}`, 'success');
    });
  }

  function onAuthChanged(targetRoute) {
    const loginView = document.getElementById('login-view');
    const appView = document.getElementById('app-view');
    const user = Auth.getCurrentUser();

    if (!user) {
      loginView.classList.remove('hidden');
      appView.classList.add('hidden');
      return;
    }

    loginView.classList.add('hidden');
    appView.classList.remove('hidden');

    document.getElementById('sidebar-role-icon').textContent = user.icon;
    document.getElementById('sidebar-user-name').textContent = user.name;
    document.getElementById('sidebar-role-title').textContent = user.title;

    // Populate Quick Role Switcher dropdown
    const select = document.getElementById('quick-role-select');
    select.innerHTML = Auth.getRoles()
      .map((r) => `<option value="${r.id}" ${r.id === user.id ? 'selected' : ''}>${r.icon} ${r.shortTitle}</option>`)
      .join('');

    currentRoute = targetRoute && Auth.canAccessModule(targetRoute, user) ? targetRoute : user.defaultRoute;
    renderSidebar();
    renderCurrentModule();
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    const user = Auth.getCurrentUser();
    const items = Auth.getNavItems();
    const groups = [...new Set(items.map((i) => i.group))];

    nav.innerHTML = groups
      .map((grp) => {
        const groupItems = items.filter((i) => i.group === grp);
        return `
          <div class="mb-4">
            <p class="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400/80">${UI.esc(grp)}</p>
            <div class="space-y-1">
              ${groupItems
                .map((item) => {
                  const accessible = Auth.canAccessModule(item.id, user);
                  const active = currentRoute === item.id;
                  if (!accessible) {
                    return `
                      <button onclick="UI.toast('Gunakan Quick Role Switcher di kanan atas untuk masuk sebagai ${UI.esc(item.label)}', 'info')"
                        class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-emerald-100/40 hover:bg-white/5 transition cursor-pointer">
                        <span class="flex items-center gap-2.5"><span>${item.icon}</span><span>${UI.esc(item.label)}</span></span>
                        <span class="text-[10px]">🔒</span>
                      </button>
                    `;
                  }
                  const editable = Auth.canEditModule(item.id, user);
                  return `
                    <button onclick="App.navigate('${item.id}')"
                      class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-emerald-950 shadow-sm'
                          : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                      }">
                      <span class="flex items-center gap-2.5 truncate">
                        <span>${item.icon}</span>
                        <span class="truncate">${UI.esc(item.label)}</span>
                      </span>
                      ${!editable ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-white/15 ${active ? 'text-emerald-950' : 'text-emerald-200'}">Baca</span>` : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function navigate(route) {
    const user = Auth.getCurrentUser();
    if (!Auth.canAccessModule(route, user)) {
      UI.toast('Akses dibatasi. Beralih peran lewat dropdown di kanan atas.', 'warning');
      return;
    }
    currentRoute = route;
    toggleSidebar(false);
    renderSidebar();
    renderCurrentModule();
  }

  function renderCurrentModule() {
    const mod = MODULES[currentRoute] || MODULES.kepala;
    document.getElementById('topbar-title').textContent = mod.title;
    document.getElementById('topbar-subtitle').textContent = mod.subtitle;
    const main = document.getElementById('main-content');
    main.innerHTML = `<div class="animate-fade-up">${mod.handler()}</div>`;
  }

  function toggleSidebar(open) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    renderCurrentModule,
    onAuthChanged,
    toggleSidebar
  };
})();
