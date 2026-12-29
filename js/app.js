// Main Application Router & Shell Controller (Direct Dashboard Access)

const App = (() => {
  const ROUTE_KEY = 'simpondok_active_route';
  let currentRoute = 'kepala';

  const MODULES = {
    kepala: {
      title: 'Dashboard Kepala Pondok',
      subtitle: 'Pengawasan terpadu 9 unit/biro, persetujuan anggaran, pengumuman, & pengaturan pondok',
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
    Store.get();

    document.getElementById('modal-root').addEventListener('click', (e) => {
      if (e.target.id === 'modal-root') UI.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.closeModal();
    });

    try {
      const saved = localStorage.getItem(ROUTE_KEY);
      if (saved && MODULES[saved]) currentRoute = saved;
    } catch {}

    refreshHeaderMeta();
    renderSidebar();
    renderCurrentModule();
  }

  function refreshHeaderMeta() {
    const db = Store.get();
    document.getElementById('sidebar-pondok-name').textContent = db.meta.pondokName || 'Pondok Pesantren Sunan Kali Jaga';
    document.getElementById('topbar-tahun-ajaran').textContent = `TA ${db.meta.tahunAjaran || '2026/2027'}`;
  }

  function onAuthChanged(targetRoute) {
    if (targetRoute && MODULES[targetRoute]) {
      currentRoute = targetRoute;
    }
    refreshHeaderMeta();
    renderSidebar();
    renderCurrentModule();
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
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
                  const active = currentRoute === item.id;
                  return `
                    <button onclick="App.navigate('${item.id}')"
                      class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-emerald-950 shadow-sm'
                          : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                      }">
                      <span>${item.icon}</span>
                      <span class="truncate">${UI.esc(item.label)}</span>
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
    if (!MODULES[route]) return;
    currentRoute = route;
    try {
      localStorage.setItem(ROUTE_KEY, route);
    } catch {}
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
