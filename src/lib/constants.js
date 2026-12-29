export const TABS = [
  ['profile', 'Profil'],
  ['project', 'Proyek'],
  ['work', 'Pengalaman'],
  ['sekolah', 'Pendidikan'],
  ['organisasi', 'Organisasi'],
  ['achievement', 'Pencapaian'],
  ['wishlist', 'Wishlist'],
  ['ulasan', 'Ulasan'],
];

export const COLLECTIONS = {
  profileLinks: { title: 'Tautan Profil', label: 'platform' },
  films: { title: 'Film', label: 'title' },
  creativeVideos: { title: 'Video Kreatif', label: 'title' },
  news: { title: 'Dokumentasi & Publikasi', label: 'title' },
  works: { title: 'Pengalaman Kerja', label: 'role' },
  sekolah: { title: 'Pendidikan', label: 'school' },
  organisasi: { title: 'Organisasi', label: 'role' },
  achievements: { title: 'Pencapaian', label: 'title' },
  wishlists: { title: 'Wishlist', label: 'name' },
  reviews: { title: 'Ulasan', label: 'name' },
};

export const ADMIN_PASSWORD_HASH = 'c86a5e44d5f5b9f58f48c014b518c279a12df65f30185f304f7a232d18c47147';

// Fallback hanya dipakai saat crypto.subtle tidak tersedia (mis. konteks http).
export const ADMIN_FALLBACK_PASSWORD = ['al', 'ghi', '20', '26'].join('');
