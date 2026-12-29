// Modul Biro Laundry: Penerimaan Cucian, Workflow Cuci-Setrika-Siap Ambil-Diambil, Kuota & Tagihan

const LaundryModule = (() => {
  let filterStatus = 'Semua';

  const FLOW = ['Diterima', 'Dicuci', 'Setrika', 'Siap Ambil', 'Diambil'];

  function setFilter(val) {
    filterStatus = val;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('laundry');

    const aktif = db.laundryOrder.filter((l) => l.status !== 'Diambil').length;
    const siap = db.laundryOrder.filter((l) => l.status === 'Siap Ambil').length;
    const totalKg = db.laundryOrder.reduce((a, b) => a + Number(b.beratKg), 0).toFixed(1);
    const belumBayar = db.laundryOrder.filter((l) => l.bayar === 'Belum Bayar').reduce((a, b) => a + Number(b.biaya), 0);

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Cucian Diproses', value: aktif, sub: 'Dalam antrean cuci & setrika', icon: '🫧', accent: 'sky' })}
        ${UI.statCard({ label: 'Siap Diambil', value: siap, sub: 'Menunggu diambil santri', icon: '🧺', accent: 'emerald' })}
        ${UI.statCard({ label: 'Total Berat', value: `${totalKg} kg`, sub: `Dari ${db.laundryOrder.length} nota cucian`, icon: '⚖️', accent: 'indigo' })}
        ${UI.statCard({ label: 'Tagihan Belum Lunas', value: Store.formatRupiah(belumBayar), sub: 'Di luar kuota bulanan', icon: '💵', accent: belumBayar > 0 ? 'amber' : 'emerald' })}
      </div>
    `;

    const toolbar = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
        <select onchange="LaundryModule.setFilter(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          ${['Semua', ...FLOW].map((st) => `<option ${filterStatus === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
        ${canEdit ? `<button onclick="LaundryModule.openOrderModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Terima Cucian Baru</button>` : ''}
      </div>
    `;

    const rows = db.laundryOrder.filter((l) => filterStatus === 'Semua' || l.status === filterStatus);

    const tableHtml = UI.table({
      columns: [
        { label: 'Nota & Tanggal', render: (r) => `<div class="font-mono text-xs font-bold text-slate-800">${UI.esc(r.id)}</div><div class="text-xs text-slate-500">${UI.esc(r.tanggal)}</div>` },
        { label: 'Santri & Kamar', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</div><div class="text-xs text-slate-500">${UI.esc(r.kamar)}</div>` },
        { label: 'Detail Cucian', render: (r) => `<div class="font-medium text-slate-800">${r.beratKg} kg • ${UI.esc(r.layanan)}</div><div class="text-xs text-slate-500">${UI.esc(r.catatan)}</div>` },
        { label: 'Biaya & Bayar', render: (r) => `<div class="font-semibold text-slate-800">${Store.formatRupiah(r.biaya)}</div><div class="mt-0.5">${UI.statusBadge(r.bayar)}</div>` },
        { label: 'Status Proses', render: (r) => UI.statusBadge(r.status) },
        {
          label: 'Aksi Workflow',
          align: 'right',
          render: (r) => {
            if (!canEdit) return '-';
            const idx = FLOW.indexOf(r.status);
            const nextStatus = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
            return `
              <div class="inline-flex gap-1.5">
                ${nextStatus ? `<button onclick="LaundryModule.advanceStatus('${r.id}', '${nextStatus}')" class="px-2.5 py-1 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold cursor-pointer">→ ${nextStatus}</button>` : `<span class="text-xs text-slate-400">Selesai</span>`}
                ${r.bayar === 'Belum Bayar' ? `<button onclick="LaundryModule.lunasi('${r.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Lunas</button>` : ''}
              </div>
            `;
          }
        }
      ],
      rows
    });

    return `${stats}${toolbar}${tableHtml}`;
  }

  function advanceStatus(id, nextStatus) {
    let label = id;
    Store.update((db) => {
      const o = db.laundryOrder.find((x) => x.id === id);
      if (o) {
        o.status = nextStatus;
        label = `${o.id} (${o.namaSantri})`;
      }
    });
    Store.addLog('Biro Laundry', `Status cucian ${label} diubah ke "${nextStatus}"`);
    UI.toast(`Status laundry: ${nextStatus}`, 'success');
    App.renderCurrentModule();
  }

  function lunasi(id) {
    Store.update((db) => {
      const o = db.laundryOrder.find((x) => x.id === id);
      if (o) o.bayar = 'Lunas';
    });
    UI.toast('Pembayaran laundry ditandai Lunas', 'success');
    App.renderCurrentModule();
  }

  function openOrderModal() {
    UI.openModal('Terima Cucian Santri', `
      <form onsubmit="LaundryModule.saveOrder(event)" class="space-y-3.5">
        <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Berat (kg)</label>
            <input name="beratKg" type="number" step="0.5" min="0.5" required value="3.0" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Jenis Layanan</label>
            <select name="layanan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option value="Cuci + Setrika">Cuci + Setrika (Rp 5.000/kg)</option>
              <option value="Cuci Kering">Cuci Kering (Rp 4.000/kg)</option>
              <option value="Setrika Saja">Setrika Saja (Rp 3.000/kg)</option>
            </select>
          </div>
        </div>
        <select name="bayar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
          <option>Kuota Bulanan</option><option>Lunas</option><option>Belum Bayar</option>
        </select>
        <input name="catatan" placeholder="Rincian pakaian / catatan khusus" value="-" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Buat Nota Laundry</button>
        </div>
      </form>
    `);
  }

  function saveOrder(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const santriId = fd.get('santriId');
    const s = Store.get().santri.find((x) => x.id === santriId);
    const berat = Number(fd.get('beratKg')) || 1;
    const layanan = fd.get('layanan');
    const rate = layanan === 'Cuci + Setrika' ? 5000 : layanan === 'Cuci Kering' ? 4000 : 3000;
    const biaya = Math.round(berat * rate);

    Store.update((db) => {
      db.laundryOrder.unshift({
        id: Store.nextId('LD'),
        tanggal: Store.todayISO(),
        santriId,
        namaSantri: s ? s.nama : '-',
        kamar: s ? s.kamar : '-',
        beratKg: berat,
        layanan,
        biaya,
        bayar: fd.get('bayar'),
        status: 'Diterima',
        catatan: fd.get('catatan')
      });
    });
    Store.addLog('Biro Laundry', `Menerima cucian ${s ? s.nama : '-'} (${berat} kg)`);
    UI.closeModal();
    UI.toast('Order laundry baru tercatat', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setFilter,
    advanceStatus,
    lunasi,
    openOrderModal,
    saveOrder
  };
})();
