// Multi-role Authentication & RBAC definition for all 10 Pondok roles

const Auth = (() => {
  const SESSION_KEY = 'simpondok_session_v2';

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
    return Store.get().accounts || [];
  }

  function getNavItems() {
    return NAV_ITEMS;
  }

  function getCurrentUser() {
    try {
      const roleId = localStorage.getItem(SESSION_KEY);
      if (!roleId) return null;
      return getRoles().find((r) => r.id === roleId) || null;
    } catch {
      return null;
    }
  }

  function canAccessModule(moduleId, user = getCurrentUser()) {
    if (!user) return false;
    if (user.id === 'kepala') return true;
    if (user.id === moduleId) return true;
    if (moduleId === 'sekretaris') return true; // Direktori santri baca-saja untuk rujukan biro lain
    return false;
  }

  function canEditModule(moduleId, user = getCurrentUser()) {
    if (!user) return false;
    if (user.id === 'kepala') return true;
    return user.id === moduleId;
  }

  function login(username, password) {
    const clean = (username || '').trim().toLowerCase();
    const role = getRoles().find((r) => r.username.toLowerCase() === clean || r.id === clean);
    if (!role || role.password !== password) {
      return { ok: false, message: 'Username atau kata sandi tidak sesuai.' };
    }
    localStorage.setItem(SESSION_KEY, role.id);
    return { ok: true, user: role };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    App.onAuthChanged(null);
  }

  function openChangePasswordModal() {
    const user = getCurrentUser();
    if (!user) return;
    UI.openModal('Ubah Profil & Kata Sandi Akun', `
      <form onsubmit="Auth.saveOwnPassword(event)" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Tampilan Petugas</label>
          <input name="name" required value="${UI.esc(user.name)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Kata Sandi Lama</label>
          <input name="oldPassword" type="password" required class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Kata Sandi Baru</label>
          <input name="newPassword" type="password" required minlength="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Perubahan</button>
        </div>
      </form>
    `);
  }

  function saveOwnPassword(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const user = getCurrentUser();
    if (!user) return;
    if (fd.get('oldPassword') !== user.password) {
      UI.toast('Kata sandi lama tidak sesuai', 'error');
      return;
    }
    Store.update((db) => {
      const acc = db.accounts.find((a) => a.id === user.id);
      if (acc) {
        acc.name = fd.get('name');
        acc.password = fd.get('newPassword');
      }
    });
    UI.closeModal();
    App.onAuthChanged();
    UI.toast('Profil & kata sandi diperbarui', 'success');
  }

  return {
    getRoles,
    getNavItems,
    getCurrentUser,
    canAccessModule,
    canEditModule,
    login,
    logout,
    openChangePasswordModal,
    saveOwnPassword
  };
})();
