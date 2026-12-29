// Modul Bendahara: Pembayaran Syahriah Santri, Buku Kas Masuk/Keluar, Realisasi Anggaran Biro

const BendaharaModule = (() => {
  let activeTab = 'syahriah';
  let filterStatus = 'Semua';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function setFilterStatus(val) {
    filterStatus = val;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('bendahara');

    const totalMasuk = db.transaksiKas.filter((t) => t.jenis === 'Pemasukan').reduce((a, b) => a + Number(b.nominal), 0);
    const totalKeluar = db.transaksiKas.filter((t) => t.jenis === 'Pengeluaran').reduce((a, b) => a + Number(b.nominal), 0);
    const syahriahLunas = db.syahriah.filter((s) => s.status === 'Lunas').length;
    const tunggakanNominal = db.syahriah.filter((s) => s.status !== 'Lunas').reduce((a, b) => a + Number(b.nominal), 0);

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Saldo Kas Aktif', value: Store.formatRupiah(totalMasuk - totalKeluar), sub: 'Kas tunai & bank pondok', icon: '🏦', accent: 'emerald' })}
        ${UI.statCard({ label: 'Total Pemasukan', value: Store.formatRupiah(totalMasuk), sub: 'Syahriah & infaq', icon: '📈', accent: 'sky' })}
        ${UI.statCard({ label: 'Total Pengeluaran', value: Store.formatRupiah(totalKeluar), sub: 'Operasional & bisyarah', icon: '📉', accent: 'amber' })}
        ${UI.statCard({ label: 'Syahriah Lunas', value: `${syahriahLunas} / ${db.syahriah.length}`, sub: `Belum lunas: ${Store.formatRupiah(tunggakanNominal)}`, icon: '💳', accent: 'rose' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'syahriah', label: 'Syahriah / SPP Santri', icon: '💳', count: db.syahriah.length },
        { id: 'kas', label: 'Kas Masuk & Keluar', icon: '📒', count: db.transaksiKas.length },
        { id: 'anggaran', label: 'Anggaran Disetujui Kepala', icon: '📑', count: db.approvals.filter((a) => a.nominal > 0).length }
      ],
      activeTab,
      'BendaharaModule.setTab'
    );

    let body = '';
    if (activeTab === 'syahriah') body = renderSyahriah(db, canEdit);
    if (activeTab === 'kas') body = renderKas(db, canEdit);
    if (activeTab === 'anggaran') body = renderAnggaran(db, canEdit);

    return `${stats}${tabNav}${body}`;
  }

  function renderSyahriah(db, canEdit) {
    const rows = db.syahriah.filter((s) => filterStatus === 'Semua' || s.status === filterStatus);
    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
        <select onchange="BendaharaModule.setFilterStatus(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          ${['Semua', 'Lunas', 'Cicilan', 'Belum Lunas'].map((st) => `<option ${filterStatus === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
        ${canEdit ? `<button onclick="BendaharaModule.openSyahriahModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Buat Tagihan Syahriah</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nama Santri', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</span>` },
          { label: 'Periode', key: 'bulan' },
          { label: 'Nominal', align: 'right', render: (r) => `<span class="font-semibold">${Store.formatRupiah(r.nominal)}</span>` },
          { label: 'Tgl Bayar & Metode', render: (r) => `<span class="text-xs text-slate-600">${UI.esc(r.tanggalBayar)} (${UI.esc(r.metode)})</span>` },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.status !== 'Lunas'
              ? `<button onclick="BendaharaModule.lunaskan('${r.id}')" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Tandai Lunas</button>`
              : `<span class="text-xs text-slate-400">Terverifikasi</span>`
          }
        ],
        rows
      })}
    `;
  }

  function renderKas(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Buku Kas Pondok</h3>
        ${canEdit ? `<button onclick="BendaharaModule.openKasModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Catat Transaksi Kas</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Jenis', render: (r) => UI.badge(r.jenis, r.jenis === 'Pemasukan' ? 'emerald' : 'rose') },
          { label: 'Kategori', key: 'kategori' },
          { label: 'Uraian', render: (r) => `<span class="font-medium text-slate-800">${UI.esc(r.uraian)}</span>` },
          { label: 'Nominal', align: 'right', render: (r) => `<span class="font-bold ${r.jenis === 'Pemasukan' ? 'text-emerald-700' : 'text-rose-700'}">${r.jenis === 'Pemasukan' ? '+' : '-'} ${Store.formatRupiah(r.nominal)}</span>` }
        ],
        rows: db.transaksiKas
      })}
    `;
  }

  function renderAnggaran(db, canEdit) {
    const items = db.approvals.filter((a) => a.nominal > 0);
    return `
      <div class="mb-4">
        <h3 class="text-base font-bold text-slate-900">Pengajuan Anggaran Biro &amp; Pencairan</h3>
        <p class="text-xs text-slate-500">Anggaran yang sudah disetujui Kepala Pondok dapat langsung dicairkan ke Buku Kas.</p>
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Biro', key: 'biro' },
          { label: 'Perihal', render: (r) => `<div class="font-semibold">${UI.esc(r.judul)}</div><div class="text-xs text-slate-500">${UI.esc(r.keterangan)}</div>` },
          { label: 'Nominal', align: 'right', render: (r) => `<span class="font-bold">${Store.formatRupiah(r.nominal)}</span>` },
          { label: 'Status Kepala', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Realisasi',
            align: 'right',
            render: (r) => {
              if (r.dicairkan) return UI.badge('Sudah Dicairkan', 'emerald');
              if (canEdit && r.status === 'Disetujui') {
                return `<button onclick="BendaharaModule.cairkanAnggaran('${r.id}')" class="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer">Cairkan Kas</button>`;
              }
              return `<span class="text-xs text-slate-400">Menunggu Persetujuan</span>`;
            }
          }
        ],
        rows: items
      })}
    `;
  }

  function lunaskan(id) {
    let nama = '';
    let nominal = 0;
    Store.update((db) => {
      const item = db.syahriah.find((s) => s.id === id);
      if (item) {
        item.status = 'Lunas';
        item.tanggalBayar = Store.todayISO();
        item.metode = 'Tunai';
        nama = item.namaSantri;
        nominal = Number(item.nominal);
        db.transaksiKas.unshift({
          id: Store.nextId('KAS'),
          tanggal: Store.todayISO(),
          jenis: 'Pemasukan',
          kategori: 'Syahriah Santri',
          uraian: `Pelunasan Syahriah ${item.bulan} - ${nama}`,
          nominal
        });
      }
    });
    Store.addLog('Bendahara', `Menerima pelunasan syahriah ${nama} (${Store.formatRupiah(nominal)})`);
    UI.toast(`Syahriah ${nama} ditandai Lunas & masuk kas`, 'success');
    App.renderCurrentModule();
  }

  function cairkanAnggaran(approvalId) {
    let title = '';
    Store.update((db) => {
      const apr = db.approvals.find((a) => a.id === approvalId);
      if (apr && !apr.dicairkan) {
        apr.dicairkan = true;
        title = apr.judul;
        db.transaksiKas.unshift({
          id: Store.nextId('KAS'),
          tanggal: Store.todayISO(),
          jenis: 'Pengeluaran',
          kategori: `Anggaran ${apr.biro}`,
          uraian: `Pencairan: ${apr.judul}`,
          nominal: Number(apr.nominal)
        });
      }
    });
    Store.addLog('Bendahara', `Mencairkan anggaran: ${title}`);
    UI.toast('Anggaran dicairkan & tercatat di Buku Kas', 'success');
    App.renderCurrentModule();
  }

  function openSyahriahModal() {
    UI.openModal('Buat Tagihan Syahriah', `
      <form onsubmit="BendaharaModule.saveSyahriah(event)" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Santri</label>
          <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Bulan / Periode</label>
            <input name="bulan" required value="Januari 2027" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nominal (Rp)</label>
            <input name="nominal" type="number" required value="450000" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Belum Lunas</option><option>Lunas</option><option>Cicilan</option></select>
          <select name="metode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>-</option><option>Tunai</option><option>Transfer</option></select>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveSyahriah(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const santriId = fd.get('santriId');
    const santri = Store.get().santri.find((s) => s.id === santriId);
    const status = fd.get('status');
    Store.update((db) => {
      db.syahriah.unshift({
        id: Store.nextId('SYH'),
        santriId,
        namaSantri: santri ? santri.nama : '-',
        bulan: fd.get('bulan'),
        nominal: Number(fd.get('nominal')),
        status,
        tanggalBayar: status === 'Lunas' ? Store.todayISO() : '-',
        metode: fd.get('metode')
      });
    });
    UI.closeModal();
    UI.toast('Tagihan syahriah ditambahkan', 'success');
    App.renderCurrentModule();
  }

  function openKasModal() {
    UI.openModal('Catat Transaksi Kas', `
      <form onsubmit="BendaharaModule.saveKas(event)" class="space-y-3.5">
        <div class="grid grid-cols-2 gap-3">
          <select name="jenis" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Pemasukan</option><option>Pengeluaran</option></select>
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="kategori" required placeholder="Kategori (cth: Infaq, Dapur, Listrik)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="uraian" required placeholder="Uraian transaksi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="nominal" type="number" min="1000" required placeholder="Nominal (Rp)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Transaksi</button>
        </div>
      </form>
    `);
  }

  function saveKas(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const nominal = Number(fd.get('nominal'));
    Store.update((db) => {
      db.transaksiKas.unshift({
        id: Store.nextId('KAS'),
        tanggal: fd.get('tanggal'),
        jenis: fd.get('jenis'),
        kategori: fd.get('kategori'),
        uraian: fd.get('uraian'),
        nominal
      });
    });
    Store.addLog('Bendahara', `Mencatat ${fd.get('jenis')}: ${fd.get('uraian')} (${Store.formatRupiah(nominal)})`);
    UI.closeModal();
    UI.toast('Transaksi kas tercatat', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    setFilterStatus,
    lunaskan,
    cairkanAnggaran,
    openSyahriahModal,
    saveSyahriah,
    openKasModal,
    saveKas
  };
})();
