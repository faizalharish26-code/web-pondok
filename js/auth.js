// Navigation & Permission definitions (direct access without login)

const Auth = (() => {
  const DEFAULT_USER = {
    id: 'kepala',
    name: 'Pengurus Pondok',
    title: 'Pengelola SIMPONDOK',
    icon: '🕌'
  };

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

  function getNavItems() {
    return NAV_ITEMS;
  }

  function getCurrentUser() {
    return DEFAULT_USER;
  }

  function canAccessModule() {
    return true;
  }

  function canEditModule() {
    return true;
  }

  return {
    getNavItems,
    getCurrentUser,
    canAccessModule,
    canEditModule
  };
})();
