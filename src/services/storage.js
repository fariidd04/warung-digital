import AsyncStorage from '@react-native-async-storage/async-storage';
import DEFAULT_ADMIN_ACCOUNT from '../constants/adminAccount';

// Semua key AsyncStorage dikumpulkan di satu tempat agar rapi
export const KEYS = {
  USER_SESSION: '@warung:user_session',
  PRODUCTS: '@warung:products',
  TRANSACTIONS: '@warung:transactions',
  ADMIN_ACCOUNT: '@warung:admin_account',
  BUYER_ACCOUNTS: '@warung:buyer_accounts',
  // Penanda supaya migrasi "tambah 5 produk contoh baru" hanya jalan sekali,
  // tidak menghapus/menimpa produk yang sudah pernah diubah pengguna.
  PRODUCTS_SEED_V2_APPLIED: '@warung:products_seed_v2_applied',
};

// ---- Generic helpers ----
async function save(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.log('Storage save error:', e);
    return false;
  }
}

async function load(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw != null ? JSON.parse(raw) : null;
  } catch (e) {
    console.log('Storage load error:', e);
    return null;
  }
}

async function remove(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (e) {
    console.log('Storage remove error:', e);
    return false;
  }
}

// ---- User session (data domain #1) ----
export async function saveSession(user) {
  return save(KEYS.USER_SESSION, user);
}
export async function getSession() {
  return load(KEYS.USER_SESSION);
}
export async function clearSession() {
  return remove(KEYS.USER_SESSION);
}

// ---- Data dummy awal (mengisi katalog saat pertama kali dibuka) ----
// Setiap produk dilengkapi kategori, deskripsi singkat, dan gambar placeholder
// berwarna CERAH (via placehold.co) supaya katalog terlihat lebih menarik dan
// jelas terlihat — baik di kartu Katalog maupun saat produk dibuka di halaman
// Detail (keduanya memakai URL gambar yang sama, jadi perubahan di sini
// otomatis berlaku di kedua tempat).
const DUMMY_PRODUCTS = [
  {
    id: 'seed-1',
    name: 'Indomie Goreng Spesial',
    category: 'Makanan Instan',
    description:
      'Mi instan goreng favorit keluarga Indonesia, gurih dengan bumbu khas dan kerupuk bawang. Cocok untuk stok camilan cepat saji warungmu.',
    price: 3500,
    stock: 40,
    image: 'https://placehold.co/600x600/FB923C/FFFFFF/png?text=Indomie%0AGoreng',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    name: 'Aqua Botol 600ml',
    category: 'Minuman',
    description:
      'Air mineral kemasan botol yang segar dan higienis, pilihan utama pelanggan untuk melepas dahaga kapan saja.',
    price: 4000,
    stock: 25,
    image: 'https://placehold.co/600x600/7DD3FC/0C4A6E/png?text=Aqua%0A600ml',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-3',
    name: 'Kopi Kapal Api Sachet',
    category: 'Minuman',
    description:
      'Kopi hitam sachet dengan aroma kuat dan rasa nikmat khas Kapal Api, teman setia begadang maupun ngobrol santai.',
    price: 1500,
    stock: 60,
    image: 'https://placehold.co/600x600/FBBF24/451A03/png?text=Kopi%0AKapal+Api',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-4',
    name: 'Teh Pucuk Harum 350ml',
    category: 'Minuman',
    description:
      'Teh melati asli dengan aroma harum dan rasa segar tidak berlebihan manis, pas diminum siang maupun malam hari.',
    price: 5000,
    stock: 18,
    image: 'https://placehold.co/600x600/4ADE80/052E16/png?text=Teh+Pucuk%0AHarum',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-5',
    name: 'Gula Pasir Premium 1kg',
    category: 'Sembako',
    description:
      'Gula pasir putih bersih kualitas premium, butiran halus dan mudah larut, kebutuhan pokok dapur setiap hari.',
    price: 15000,
    stock: 12,
    image: 'https://placehold.co/600x600/FDE047/451A03/png?text=Gula+Pasir%0APremium',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-6',
    name: 'Minyak Goreng 1L',
    category: 'Sembako',
    description:
      'Minyak goreng kemasan pouch, jernih dan tidak mudah berbusa, pas untuk menggoreng kebutuhan masak harian.',
    price: 17000,
    stock: 20,
    image: 'https://placehold.co/600x600/FACC15/451A03/png?text=Minyak%0AGoreng',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-7',
    name: 'Sabun Mandi Batang',
    category: 'Kebutuhan Rumah Tangga',
    description:
      'Sabun batang dengan busa lembut dan aroma segar tahan lama, menjaga kulit tetap bersih sepanjang hari.',
    price: 3000,
    stock: 35,
    image: 'https://placehold.co/600x600/5EEAD4/134E4A/png?text=Sabun%0AMandi',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-8',
    name: 'Telur Ayam 1kg',
    category: 'Bahan Pokok',
    description:
      'Telur ayam segar pilihan dengan cangkang bersih dan kuning telur pekat, cocok untuk stok lauk sehari-hari.',
    price: 28000,
    stock: 15,
    image: 'https://placehold.co/600x600/FDBA74/431407/png?text=Telur%0AAyam',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-9',
    name: 'Biskuit Roma Kelapa',
    category: 'Makanan Ringan',
    description:
      'Biskuit renyah dengan taburan kelapa manis gurih, camilan legendaris favorit segala usia untuk teman santai.',
    price: 9000,
    stock: 22,
    image: 'https://placehold.co/600x600/FDE68A/451A03/png?text=Biskuit%0ARoma',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-10',
    name: 'Sampo Sachet',
    category: 'Kebutuhan Rumah Tangga',
    description:
      'Sampo praktis kemasan sachet, formula lembut untuk rambut bersih dan segar, cocok dijual satuan maupun grosir.',
    price: 1000,
    stock: 50,
    image: 'https://placehold.co/600x600/C4B5FD/312E81/png?text=Sampo%0ASachet',
    createdAt: new Date().toISOString(),
  },
];

// ---- Products CRUD (data domain #2) ----
export async function getProducts() {
  const data = await load(KEYS.PRODUCTS);

  // Pertama kali dibuka (key belum pernah dibuat) -> isi dengan 10 produk dummy
  if (data === null) {
    await save(KEYS.PRODUCTS, DUMMY_PRODUCTS);
    await save(KEYS.PRODUCTS_SEED_V2_APPLIED, true);
    return DUMMY_PRODUCTS;
  }

  // Migrasi sekali-jalan: kalau sebelumnya sudah pernah terisi dari seed lama
  // (5 produk) dan 5 produk baru (seed-6..seed-10) belum pernah ditambahkan,
  // tambahkan sekarang tanpa mengubah/menghapus produk yang sudah diedit
  // pengguna. Ditandai lewat PRODUCTS_SEED_V2_APPLIED supaya hanya jalan sekali.
  const migrated = await load(KEYS.PRODUCTS_SEED_V2_APPLIED);
  if (!migrated) {
    const existingIds = new Set(data.map((p) => p.id));
    const missingSeeds = DUMMY_PRODUCTS.filter((p) => !existingIds.has(p.id));
    await save(KEYS.PRODUCTS_SEED_V2_APPLIED, true);
    if (missingSeeds.length > 0) {
      const updated = [...data, ...missingSeeds];
      await save(KEYS.PRODUCTS, updated);
      return updated;
    }
  }

  return data;
}
export async function saveProducts(products) {
  return save(KEYS.PRODUCTS, products);
}
export async function addProduct(product) {
  const products = await getProducts();
  const updated = [product, ...products];
  await saveProducts(updated);
  return updated;
}
export async function updateProduct(id, updates) {
  const products = await getProducts();
  const updated = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
  await saveProducts(updated);
  return updated;
}
export async function deleteProduct(id) {
  const products = await getProducts();
  const updated = products.filter((p) => p.id !== id);
  await saveProducts(updated);
  return updated;
}

// ---- Transaction history (data domain #3, dipakai dari Keranjang) ----
// Setiap transaksi disimpan lengkap dengan ownerEmail supaya riwayat bisa
// dipisah per akun: pembeli hanya melihat transaksinya sendiri, admin
// melihat semua transaksi dari seluruh pembeli.
export async function getTransactions() {
  const data = await load(KEYS.TRANSACTIONS);
  return data || [];
}
export async function addTransaction(transaction) {
  const transactions = await getTransactions();
  const updated = [transaction, ...transactions];
  await save(KEYS.TRANSACTIONS, updated);
  return updated;
}
// Ambil riwayat sesuai hak akses: admin -> semua transaksi, pembeli -> miliknya saja
export async function getTransactionsForUser(user) {
  const transactions = await getTransactions();
  if (!user) return [];
  if (user.role === 'admin') return transactions;
  return transactions.filter(
    (t) => (t.ownerEmail || '').toLowerCase() === (user.email || '').toLowerCase()
  );
}

// ---- Admin account (data domain #4, bisa diubah lewat halaman Profil) ----
export async function getAdminAccount() {
  const data = await load(KEYS.ADMIN_ACCOUNT);
  if (data === null) {
    await save(KEYS.ADMIN_ACCOUNT, DEFAULT_ADMIN_ACCOUNT);
    return DEFAULT_ADMIN_ACCOUNT;
  }
  return data;
}
export async function saveAdminAccount(account) {
  return save(KEYS.ADMIN_ACCOUNT, account);
}

// ---- Buyer accounts (data domain #5: registrasi, login, dan ubah profil pembeli) ----
export async function getBuyerAccounts() {
  const data = await load(KEYS.BUYER_ACCOUNTS);
  return data || [];
}
export async function saveBuyerAccounts(accounts) {
  return save(KEYS.BUYER_ACCOUNTS, accounts);
}
export async function findBuyerAccount(email) {
  if (!email) return null;
  const accounts = await getBuyerAccounts();
  return accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) || null;
}
// Daftar akun pembeli baru. Menolak jika email sudah terdaftar.
export async function registerBuyerAccount({ namaWarung, email, password }) {
  const accounts = await getBuyerAccounts();
  const exists = accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
  }
  const account = {
    namaWarung: namaWarung.trim(),
    email: email.trim(),
    password,
    photo: null,
    createdAt: new Date().toISOString(),
  };
  await saveBuyerAccounts([account, ...accounts]);
  return { ok: true, account };
}
// Perbarui data akun pembeli dari halaman Profil (nama, email, password, foto).
// `updates` hanya berisi field yang benar-benar berubah (mis. password tidak
// disertakan kalau pengguna tidak mengganti password).
export async function updateBuyerAccount(currentEmail, updates) {
  const accounts = await getBuyerAccounts();
  const idx = accounts.findIndex(
    (a) => a.email.toLowerCase() === (currentEmail || '').toLowerCase()
  );

  if (
    updates.email &&
    updates.email.toLowerCase() !== (currentEmail || '').toLowerCase() &&
    accounts.some((a, i) => i !== idx && a.email.toLowerCase() === updates.email.toLowerCase())
  ) {
    return { ok: false, error: 'Email sudah dipakai akun pembeli lain.' };
  }

  if (idx === -1) {
    // Sesi lama tanpa akun tersimpan -> buat baru (upsert) supaya tetap bisa diubah
    const account = {
      namaWarung: updates.namaWarung || '',
      email: updates.email || currentEmail || '',
      password: updates.password || '',
      photo: updates.photo ?? null,
      createdAt: new Date().toISOString(),
    };
    await saveBuyerAccounts([account, ...accounts]);
    return { ok: true, account };
  }

  const merged = { ...accounts[idx], ...updates };
  const updatedAccounts = [...accounts];
  updatedAccounts[idx] = merged;
  await saveBuyerAccounts(updatedAccounts);
  return { ok: true, account: merged };
}

export default {
  KEYS,
  saveSession,
  getSession,
  clearSession,
  getProducts,
  saveProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getTransactions,
  addTransaction,
  getTransactionsForUser,
  getAdminAccount,
  saveAdminAccount,
  getBuyerAccounts,
  saveBuyerAccounts,
  findBuyerAccount,
  registerBuyerAccount,
  updateBuyerAccount,
};
