// Modul Kepala Pondok: Dashboard Eksekutif, Persetujuan Lintas Biro, Pengumuman Resmi, Log & Pengaturan Akun

const KepalaModule = (() => {
  let activeTab = 'overview';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('kepala');

    const totalSantri = db.santri.length;
    const santriAktif = db.santri.filter((s) => s.status === 'Aktif').length;
    const santriIzin = db.santri.filter((s) => s.status === 'Izin Pulang').length;
    const santriSakit = db.santri.filter((s) => s.status === 'Sakit').length;

    const totalMasuk = db.transaksiKas.filter((t) => t.jenis === 'Pemasukan').reduce((a, b) => a + Number(b.nominal), 0);
    const totalKeluar = db.transaksiKas.filter((t) => t.jenis === 'Pengeluaran').reduce((a, b) => a + Number(b.nominal), 0);
    const pendingApprovals = db.approvals.filter((a) => a.status === 'Menunggu').length;

    const headerStats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Total Santri', value: totalSantri, sub: `${santriAktif} Aktif • ${santriIzin} Izin • ${santriSakit} Sakit`, icon: '👥', accent: 'emerald' })}
        ${UI.statCard({ label: 'Saldo Kas Pondok', value: Store.formatRupiah(totalMasuk - totalKeluar), sub: `Masuk ${Store.formatRupiah(totalMasuk)}`, icon: '💰', accent: 'amber' })}
        ${UI.statCard({ label: 'Antrean Persetujuan', value: pendingApprovals, sub: 'Pengajuan anggaran & izin khusus', icon: '✍️', accent: pendingApprovals > 0 ? 'rose' : 'emerald' })}
        ${UI.statCard({ label: 'Kesehatan & Laundry', value: `${db.kesehatanKunjungan.filter((k) => k.status === 'Rawat UKS').length} UKS`, sub: `${db.laundryOrder.filter((l) => l.status === 'Siap Ambil').length} laundry siap ambil`, icon: '🏥', accent: 'sky' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'overview', label: 'Ringkasan Pondok', icon: '📊' },
        { id: 'approvals', label: 'Persetujuan Biro', icon: '✍️', count: pendingApprovals },
        { id: 'announcements', label: 'Pengumuman Resmi', icon: '📢', count: db.announcements.length },
        { id: 'logs', label: 'Log Aktivitas', icon: '🕒', count: db.logs.length },
        { id: 'settings', label: 'Pengaturan & Akun', icon: '⚙️' }
      ],
      activeTab,
      'KepalaModule.setTab'
    );

    let body = '';
    if (activeTab === 'overview') body = renderOverview(db);
    if (activeTab === 'approvals') body = renderApprovals(db, canEdit);
    if (activeTab === 'announcements') body = renderAnnouncements(db, canEdit);
    if (activeTab === 'logs') body = renderLogs(db);
    if (activeTab === 'settings') body = renderSettings(db, canEdit);

    return `${headerStats}${tabNav}${body}`;
  }

  function renderOverview(db) {
    const avgKebersihan = db.kebersihanInspeksi.length
      ? Math.round(db.kebersihanInspeksi.reduce((a, b) => a + b.totalSkor, 0) / db.kebersihanInspeksi.length)
      : 0;

    const biroCards = [
      { route: 'sekretaris', title: 'Sekretaris', icon: '📋', metric: `${db.kamar.length} Kamar • ${db.surat.length} Surat`, detail: `${db.agenda.length} agenda terjadwal` },
      { route: 'bendahara', title: 'Bendahara', icon: '💰', metric: `${db.syahriah.filter((s) => s.status === 'Lunas').length}/${db.syahriah.length} Lunas`, detail: 'Syahriah santri' },
      { route: 'madin', title: 'Madin', icon: '📖', metric: `${db.madinKelas.length} Kelas Marhalah`, detail: `${db.madinJadwal.length} jadwal kitab aktif` },
      { route: 'keamanan', title: 'Biro Keamanan', icon: '🛡️', metric: `${db.keamananIzin.filter((i) => i.status === 'Sedang Di Luar').length} Izin Di Luar`, detail: `${db.keamananPelanggaran.filter((p) => p.status === 'Proses').length} kasus takzir berjalan` },
      { route: 'kesehatan', title: 'Biro Kesehatan', icon: '🩺', metric: `${db.kesehatanKunjungan.filter((k) => k.status === 'Rawat UKS').length} Rawat UKS`, detail: `${db.kesehatanObat.filter((o) => o.stok <= o.minStok).length} stok obat menipis` },
      { route: 'konseling', title: 'Biro Konseling', icon: '💬', metric: `${db.konselingSesi.length} Sesi BK`, detail: `${db.konselingSesi.filter((k) => k.status === 'Pemantauan').length} dalam pemantauan` },
      { route: 'kebersihan', title: 'Biro Kebersihan', icon: '🧹', metric: `Rata-rata ${avgKebersihan} Poin`, detail: `${db.kebersihanPiket.length} area piket harian` },
      { route: 'laundry', title: 'Biro Laundry', icon: '👕', metric: `${db.laundryOrder.filter((l) => l.status !== 'Diambil').length} Cucian Aktif`, detail: `${db.laundryOrder.filter((l) => l.status === 'Siap Ambil').length} siap diambil santri` },
      { route: 'sarpras', title: 'Biro Sarpras', icon: '🔧', metric: `${db.sarprasKerusakan.filter((k) => k.status !== 'Selesai').length} Kerusakan Aktif`, detail: `${db.sarprasAset.length} jenis aset tercatat` }
    ];

    const annHtml = db.announcements.length
      ? db.announcements.slice(0, 3).map((a) => `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <div class="flex items-center justify-between gap-2 mb-1">
              ${UI.statusBadge(a.prioritas)}
              <span class="text-[11px] text-slate-400">${UI.esc(a.tanggal)}</span>
            </div>
            <p class="text-xs font-bold text-slate-800">${UI.esc(a.judul)}</p>
            <p class="text-xs text-slate-600 mt-1 line-clamp-2">${UI.esc(a.isi)}</p>
          </div>
        `).join('')
      : '<p class="text-xs text-slate-400 py-3">Belum ada pengumuman resmi.</p>';

    const agendaHtml = db.agenda.length
      ? db.agenda.slice(0, 3).map((ag) => `
          <div class="flex items-start gap-3 text-xs border-l-2 border-emerald-500 pl-3 py-0.5">
            <div>
              <p class="font-bold text-slate-800">${UI.esc(ag.kegiatan)}</p>
              <p class="text-slate-500 mt-0.5">${UI.esc(ag.tanggal)} • ${UI.esc(ag.waktu)} (${UI.esc(ag.tempat)})</p>
            </div>
          </div>
        `).join('')
      : '<p class="text-xs text-slate-400 py-2">Belum ada agenda terjadwal.</p>';

    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-slate-900">Monitoring Kinerja 9 Unit &amp; Biro</h3>
            <span class="text-xs text-slate-500">Klik kartu untuk membuka modul</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            ${biroCards.map((c) => `
              <button onclick="App.navigate('${c.route}')"
                class="text-left bg-white rounded-2xl border border-slate-200/80 p-4 hover:border-emerald-400 hover:shadow-md transition group cursor-pointer">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xl">${c.icon}</span>
                  <span class="text-xs font-semibold text-emerald-700 opacity-0 group-hover:opacity-100 transition">Buka →</span>
                </div>
                <p class="text-sm font-bold text-slate-900">${c.title}</p>
                <p class="text-xs font-semibold text-emerald-700 mt-1">${UI.esc(c.metric)}</p>
                <p class="text-[11px] text-slate-500 mt-0.5">${UI.esc(c.detail)}</p>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-bold text-slate-900">📢 Pengumuman Terbaru</h3>
              <button onclick="KepalaModule.setTab('announcements')" class="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">Kelola</button>
            </div>
            <div class="space-y-3">${annHtml}</div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <h3 class="text-sm font-bold text-slate-900 mb-3">📅 Agenda Terdekat</h3>
            <div class="space-y-2.5">${agendaHtml}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderApprovals(db, canEdit) {
    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 class="text-base font-bold text-slate-900">Antrean Persetujuan Kepala Pondok</h3>
          <p class="text-xs text-slate-500">Pengajuan dari Biro Sarpras, Biro Kesehatan, Biro Keamanan, dan unit lainnya.</p>
        </div>
        ${canEdit ? `<button onclick="KepalaModule.openApprovalModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Buat Memo / Pengajuan</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Pengaju / Biro', render: (r) => `<span class="font-semibold text-slate-800">${UI.esc(r.biro)}</span><div class="text-xs text-slate-500">${UI.esc(r.kategori)}</div>` },
          { label: 'Perihal & Keterangan', render: (r) => `<div class="font-semibold text-slate-900">${UI.esc(r.judul)}</div><div class="text-xs text-slate-500 max-w-md">${UI.esc(r.keterangan)}</div>${r.catatanKepala ? `<div class="text-[11px] text-emerald-700 mt-1">Catatan: ${UI.esc(r.catatanKepala)}</div>` : ''}` },
          { label: 'Nominal', align: 'right', render: (r) => r.nominal > 0 ? `<span class="font-semibold">${Store.formatRupiah(r.nominal)}</span>` : '-' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.status === 'Menunggu'
              ? `<div class="inline-flex gap-1.5">
                  <button onclick="KepalaModule.decideApproval('${r.id}', 'Disetujui')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Setujui</button>
                  <button onclick="KepalaModule.decideApproval('${r.id}', 'Ditolak')" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">Tolak</button>
                </div>`
              : `<span class="text-xs text-slate-400">Selesai</span>`
          }
        ],
        rows: db.approvals
      })}
    `;
  }

  function renderAnnouncements(db, canEdit) {
    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 class="text-base font-bold text-slate-900">Papan Pengumuman Resmi Pondok</h3>
          <p class="text-xs text-slate-500">Instruksi pimpinan yang tampil untuk seluruh pengurus &amp; biro.</p>
        </div>
        ${canEdit ? `<button onclick="KepalaModule.openAnnouncementModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Terbitkan Pengumuman</button>` : ''}
      </div>
      ${db.announcements.length === 0 ? `
        <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p class="text-3xl mb-2">📢</p>
          <p class="text-sm font-semibold text-slate-600">Belum ada pengumuman resmi diterbitkan.</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${db.announcements.map((a) => `
            <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  ${UI.statusBadge(a.prioritas)}
                  <span class="text-xs text-slate-400">${UI.esc(a.tanggal)} • Target: ${UI.esc(a.target)}</span>
                </div>
                <h4 class="text-base font-bold text-slate-900">${UI.esc(a.judul)}</h4>
                <p class="text-sm text-slate-600 mt-2 leading-relaxed">${UI.esc(a.isi)}</p>
              </div>
              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Oleh: ${UI.esc(a.author)}</span>
                ${canEdit ? `<button onclick="KepalaModule.deleteAnnouncement('${a.id}')" class="text-rose-600 hover:underline font-semibold cursor-pointer">Hapus</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  function renderLogs(db) {
    return UI.table({
      columns: [
        { label: 'Waktu', key: 'waktu' },
        { label: 'Aktor / Unit', render: (r) => UI.badge(r.aktor, 'emerald') },
        { label: 'Aktivitas Tercatat', key: 'aksi' }
      ],
      rows: db.logs,
      emptyText: 'Belum ada log aktivitas.'
    });
  }

  function renderSettings(db, canEdit) {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h3 class="text-base font-bold text-slate-900 mb-3">Identitas Pondok</h3>
          <form onsubmit="KepalaModule.savePondokMeta(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Pondok Pesantren</label>
              <input name="pondokName" required value="${UI.esc(db.meta.pondokName)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Tahun Ajaran</label>
              <input name="tahunAjaran" required value="${UI.esc(db.meta.tahunAjaran)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            ${canEdit ? `<button type="submit" class="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">Simpan Identitas</button>` : ''}
          </form>

          <div class="mt-6 pt-5 border-t border-slate-200">
            <h4 class="text-xs font-bold uppercase tracking-wider text-rose-700 mb-2">Zona Pemeliharaan Data</h4>
            <p class="text-xs text-slate-500 mb-3">Gunakan Ekspor JSON di sidebar sebelum mengosongkan data.</p>
            <button onclick="UI.confirmReset()" class="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer">
              Kosongkan Seluruh Data
            </button>
          </div>
        </div>

        <div class="lg:col-span-2">
          <h3 class="text-base font-bold text-slate-900 mb-3">Manajemen Akun Unit &amp; Biro</h3>
          ${UI.table({
            columns: [
              { label: 'Unit / Jabatan', render: (r) => `<div class="font-bold text-slate-900">${r.icon} ${UI.esc(r.title)}</div><div class="text-xs text-slate-500">${UI.esc(r.name)}</div>` },
              { label: 'Username', render: (r) => `<code class="px-2 py-0.5 rounded bg-slate-100 text-xs font-semibold">${UI.esc(r.username)}</code>` },
              {
                label: 'Aksi',
                align: 'right',
                render: (r) => canEdit
                  ? `<button onclick="KepalaModule.openEditAccountModal('${r.id}')" class="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">Atur Akun / Sandi</button>`
                  : '-'
              }
            ],
            rows: db.accounts
          })}
        </div>
      </div>
    `;
  }

  function savePondokMeta(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.update((db) => {
      db.meta.pondokName = fd.get('pondokName');
      db.meta.tahunAjaran = fd.get('tahunAjaran');
    });
    Store.addLog('Kepala Pondok', 'Memperbarui identitas pondok & tahun ajaran');
    App.onAuthChanged('kepala');
    UI.toast('Identitas pondok diperbarui', 'success');
  }

  function openEditAccountModal(accId) {
    const acc = Store.get().accounts.find((a) => a.id === accId);
    if (!acc) return;
    UI.openModal(`Pengaturan Akun: ${acc.title}`, `
      <form onsubmit="KepalaModule.saveAccount(event, '${accId}')" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Pengurus / Petugas</label>
          <input name="name" required value="${UI.esc(acc.name)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Username Login</label>
          <input name="username" required value="${UI.esc(acc.username)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Kata Sandi Baru (kosongkan jika tidak diubah)</label>
          <input name="password" type="password" placeholder="Isi kata sandi baru..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Akun</button>
        </div>
      </form>
    `);
  }

  function saveAccount(e, accId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.update((db) => {
      const acc = db.accounts.find((a) => a.id === accId);
      if (acc) {
        acc.name = fd.get('name');
        acc.username = fd.get('username').trim().toLowerCase();
        const pw = fd.get('password');
        if (pw) acc.password = pw;
      }
    });
    UI.closeModal();
    App.onAuthChanged('kepala');
    UI.toast('Akun unit berhasil diperbarui', 'success');
  }

  function decideApproval(id, status) {
    const item = Store.get().approvals.find((a) => a.id === id);
    if (!item) return;
    UI.openModal(`${status === 'Disetujui' ? 'Setujui' : 'Tolak'} Pengajuan`, `
      <form onsubmit="KepalaModule.submitDecision(event, '${id}', '${status}')" class="space-y-4">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <p class="font-bold text-slate-900">${UI.esc(item.judul)}</p>
          <p class="text-slate-600 mt-1">${UI.esc(item.biro)} • ${item.nominal > 0 ? Store.formatRupiah(item.nominal) : 'Non-finansial'}</p>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Catatan Kepala Pondok</label>
          <textarea name="catatan" rows="3" placeholder="Arahan atau alasan keputusan..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl ${status === 'Disetujui' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-rose-600 hover:bg-rose-700'} text-white text-sm font-semibold cursor-pointer">Konfirmasi ${status}</button>
        </div>
      </form>
    `);
  }

  function submitDecision(e, id, status) {
    e.preventDefault();
    const catatan = new FormData(e.target).get('catatan') || '';
    let approvedItem = null;
    Store.update((db) => {
      const target = db.approvals.find((a) => a.id === id);
      if (target) {
        target.status = status;
        target.catatanKepala = catatan;
        approvedItem = target;
      }
    });
    if (approvedItem) {
      Store.addLog('Kepala Pondok', `${status} pengajuan "${approvedItem.judul}" (${approvedItem.biro})`);
    }
    UI.closeModal();
    UI.toast(`Pengajuan ${status.toLowerCase()}`, status === 'Disetujui' ? 'success' : 'warning');
    App.renderCurrentModule();
  }

  function openApprovalModal() {
    UI.openModal('Buat Pengajuan / Memo', `
      <form onsubmit="KepalaModule.saveApproval(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Judul Pengajuan</label>
          <input name="judul" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" placeholder="cth: Renovasi Atap Mushola Putri" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Unit / Biro</label>
            <input name="biro" required value="Kepala Pondok" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nominal Anggaran (Rp)</label>
            <input name="nominal" type="number" min="0" value="0" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Keterangan</label>
          <textarea name="keterangan" rows="3" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveApproval(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.update((db) => {
      db.approvals.unshift({
        id: Store.nextId('APR'),
        judul: fd.get('judul'),
        biro: fd.get('biro'),
        kategori: 'Instruksi Pimpinan',
        nominal: Number(fd.get('nominal')) || 0,
        keterangan: fd.get('keterangan'),
        status: 'Menunggu',
        tanggal: Store.todayISO(),
        pengaju: fd.get('biro'),
        catatanKepala: ''
      });
    });
    UI.closeModal();
    UI.toast('Pengajuan berhasil ditambahkan', 'success');
    App.renderCurrentModule();
  }

  function openAnnouncementModal() {
    UI.openModal('Terbitkan Pengumuman Resmi', `
      <form onsubmit="KepalaModule.saveAnnouncement(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Judul Pengumuman</label>
          <input name="judul" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Target</label>
            <select name="target" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option>Semua Peran</option>
              <option>Semua Biro</option>
              <option>Madrasah Diniyah</option>
              <option>Wali Santri</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Prioritas</label>
            <select name="prioritas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option>Normal</option>
              <option>Tinggi</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Isi Pengumuman</label>
          <textarea name="isi" rows="4" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Terbitkan</button>
        </div>
      </form>
    `);
  }

  function saveAnnouncement(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const user = Auth.getCurrentUser();
    Store.update((db) => {
      db.announcements.unshift({
        id: Store.nextId('ANN'),
        judul: fd.get('judul'),
        isi: fd.get('isi'),
        target: fd.get('target'),
        prioritas: fd.get('prioritas'),
        author: `${user.name} (${user.title})`,
        tanggal: Store.todayISO()
      });
    });
    Store.addLog('Kepala Pondok', `Menerbitkan pengumuman: ${fd.get('judul')}`);
    UI.closeModal();
    UI.toast('Pengumuman resmi diterbitkan', 'success');
    App.renderCurrentModule();
  }

  function deleteAnnouncement(id) {
    Store.update((db) => {
      db.announcements = db.announcements.filter((a) => a.id !== id);
    });
    UI.toast('Pengumuman dihapus', 'info');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    savePondokMeta,
    openEditAccountModal,
    saveAccount,
    decideApproval,
    submitDecision,
    openApprovalModal,
    saveApproval,
    openAnnouncementModal,
    saveAnnouncement,
    deleteAnnouncement
  };
})();
