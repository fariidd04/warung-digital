# Warung Digital — [Domain: Warung Digital]

![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK_54-000020?style=flat&logo=expo&logoColor=white)
![React Navigation](https://img.shields.io/badge/React_Navigation-v7-6E56CF?style=flat)
![AsyncStorage](https://img.shields.io/badge/AsyncStorage-Local_Persistence-00b894)
![Download APK](https://img.shields.io/badge/Download-APK-success?style=flat&logo=android)

> Warung Digital adalah aplikasi kasir & katalog produk sederhana untuk pemilik warung/UMKM. Pemilik warung dapat mengelola katalog produk lengkap dengan foto, kategori, dan deskripsi, mencatat penjualan lewat keranjang belanja, dan melihat riwayat transaksi — semua tersimpan secara lokal di perangkat.

---

## 🎨 Branding

Seluruh identitas visual aplikasi memakai satu logo yang sama:

- **App icon** (`assets/icon.png`) — muncul di home screen HP, dengan latar cream sesuai warna tema aplikasi.
- **Android adaptive icon** (`assets/adaptive-icon.png`) — versi transparan logo yang aman dari potongan mask ikon Android (bulat/kotak/persegi).
- **Splash screen** (`assets/splash.png`) — logo tampil di tengah layar saat aplikasi dibuka.
- **Halaman Login** (`assets/logo.png`) — logo transparan yang sama ditampilkan di atas judul "Warung Digital".

---

## 📸 Screenshots

| Login Screen | Profil | Katalog | Keranjang |
|:---:|:---:|:---:|:---:|
| ![Login](assets/screenshots/loginawal.jpeg) | ![Profil](assets/screenshots/profil.jpeg) | ![Katalog](assets/screenshots/katalogawal.jpeg) | ![Keranjang](assets/screenshots/keranjang.jpeg)


| Riwayat Pembeli | ADD Produk | Hasil ADD | Riwayat Admin 
|:---:|:---:|:---:|:---:|
| ![Riwayat Pembeli](assets/screenshots/riwayatpembeli.jpeg) | ![ADD](assets/screenshots/addproduk.jpeg) | ![Hasil ADD](assets/screenshots/hasiladdproduk.jpeg) | ![Riwayat Admin](assets/screenshots/riwayatadmin.jpeg) |


---

## ✨ Fitur Utama

- [x] Login dengan 2 role: **Admin Warung** (kelola stok) dan **Pembeli** (belanja) — validasi form
- [x] Toggle lihat/sembunyikan password + dukungan autofill email & password
- [x] Daftar produk dengan FlatList (tambah & hapus produk — khusus Admin Warung)
- [x] Katalog awal berisi **10 produk contoh** siap pakai — sudah dilengkapi kategori, deskripsi singkat, dan foto placeholder berwarna cerah agar tampilan langsung menarik sejak pertama dibuka
- [x] Detail produk dengan navigasi Stack + parameter (nama, harga, stok, kategori, deskripsi, tanggal ditambahkan)
- [x] Keranjang belanja dengan kontrol jumlah & total harga otomatis (khusus Pembeli)
- [x] Checkout → riwayat transaksi tersimpan + stok otomatis berkurang
- [x] Foto produk via expo-image-picker (dengan handling permission)
- [x] Data persisten dengan AsyncStorage (sesi login + role, produk, transaksi, akun admin & pembeli)
- [x] Bottom Tab Navigation (menyesuaikan role: Admin tidak punya tab Keranjang) — ikon tab yang sedang aktif tampil lebih terang & sedikit lebih besar, tab lain tampil redup, jadi jelas terlihat sedang berada di halaman mana
- [x] Urutkan katalog produk berdasarkan **Nama (A-Z/Z-A)**, **Harga (termurah/termahal)**, atau **Stok (paling sedikit/banyak)** — tap pill yang sama untuk membalik arah urutan, tombol "Reset" untuk kembali ke urutan default

### 🛍️ Katalog Produk Contoh

Saat aplikasi pertama kali dijalankan, katalog otomatis terisi 10 produk contoh berikut (didefinisikan di `src/services/storage.js`):

| Produk | Kategori | Harga | Stok |
|--------|----------|------:|-----:|
| Indomie Goreng Spesial | Makanan Instan | Rp3.500 | 40 |
| Aqua Botol 600ml | Minuman | Rp4.000 | 25 |
| Kopi Kapal Api Sachet | Minuman | Rp1.500 | 60 |
| Teh Pucuk Harum 350ml | Minuman | Rp5.000 | 18 |
| Gula Pasir Premium 1kg | Sembako | Rp15.000 | 12 |
| Minyak Goreng 1L | Sembako | Rp17.000 | 20 |
| Sabun Mandi Batang | Kebutuhan Rumah Tangga | Rp3.000 | 35 |
| Telur Ayam 1kg | Bahan Pokok | Rp28.000 | 15 |
| Biskuit Roma Kelapa | Makanan Ringan | Rp9.000 | 22 |
| Sampo Sachet | Kebutuhan Rumah Tangga | Rp1.000 | 50 |

Masing-masing produk sudah punya kategori, deskripsi singkat, dan foto placeholder berwarna **cerah** (via placehold.co) yang tampil di kartu produk (Home) maupun halaman Detail — karena keduanya memakai URL gambar yang sama, foto otomatis terlihat konsisten terang & jelas di dua tempat, sehingga katalog terasa lebih hidup sebelum admin mengganti foto dengan foto asli lewat expo-image-picker.

### 🧭 Bottom Tab yang Menyorot Halaman Aktif

Ikon di Bottom Tab Navigation (`Katalog`, `Keranjang`, `Riwayat`, `Profil`) kini bereaksi terhadap tab yang sedang dibuka: ikon tab aktif tampil **terang penuh dan sedikit lebih besar**, sementara ikon tab lain dibuat **redup**, jadi pengguna langsung tahu sedang berada di halaman mana tanpa perlu melihat label teks.

### 🔀 Urutkan Katalog

Di halaman Katalog tersedia baris pill **"Urutkan: Nama · Harga · Stok"** tepat di bawah judul:

- Tap salah satu pill untuk mengurutkan produk berdasarkan field tersebut (ascending).
- Tap pill yang sama sekali lagi untuk membalik arah urutan (ascending ⇄ descending), ditandai ikon ▲/▼.
- Tombol **"Reset"** muncul saat urutan aktif, untuk kembali ke urutan default (sesuai urutan tersimpan).
- Pengurutan dilakukan di memori (tidak mengubah data tersimpan di AsyncStorage), sehingga aman dan bisa diubah kapan saja tanpa memengaruhi data produk.

### 🔑 Akun Admin Warung

Login sebagai admin menggunakan tombol toggle role **"Admin Warung"** di halaman login (form akan otomatis terisi):

```
Email    : admin@warungdigital.com
Password : Admin1234
```

Akun ini satu-satunya yang bisa menambah/menghapus produk (mengatur stok). Akun **Pembeli** dibuat bebas lewat form (nama, email, password) dan hanya bisa melihat katalog + berbelanja, tanpa akses kelola stok.

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | React Native 0.81 + Expo SDK 54 |
| Navigation | React Navigation v7 (Native Stack + Bottom Tab) |
| Storage | @react-native-async-storage/async-storage |
| Device | expo-image-picker |
| State Management | React Context (AuthContext, CartContext) + useState |
| Build | EAS Build (Expo Application Services) |

---

## 🚀 Cara Menjalankan

```bash
git clone https://github.com/fariidd04/warung-digital.git
cd warung-digital
npm install
npx expo start
```
Scan QR Code dengan Expo Go di HP.

---

## 📁 Struktur Folder

```
WarungDigital/
├── App.js                          (root komponen: SafeAreaProvider, AuthProvider, NavigationContainer)
├── app.json                        (konfigurasi Expo: nama app, ikon, splash, package Android)
├── eas.json                        (konfigurasi profil EAS Build)
├── package.json
├── assets/
│   ├── icon.png                    (app icon 1024x1024 — logo WarungDigital)
│   ├── adaptive-icon.png           (foreground adaptive icon Android, transparan)
│   ├── logo.png                    (logo transparan dipakai inline di halaman Login)
│   ├── splash.png                  (splash screen — logo WarungDigital di atas background cream)
│   └── screenshots/                (simpan screenshot Login/Home/Feature di sini)
└── src/
    ├── navigation/
    │   └── AppNavigator.js         (Stack: Login, MainTabs, Detail; Tab: Katalog, Keranjang*, Riwayat, Profil — ikon tab aktif tampil lebih terang)
    ├── screens/
    │   ├── LoginScreen.js          (form login + toggle role Admin/Pembeli)
    │   ├── HomeScreen.js           (Katalog — tambah/hapus produk khusus Admin)
    │   ├── CartScreen.js           (Keranjang — khusus Pembeli)
    │   ├── HistoryScreen.js        (Riwayat transaksi, sesuai hak akses role)
    │   ├── ProfileScreen.js        (profil akun, ubah data, logout)
    │   └── DetailScreen.js         (detail produk: kategori, deskripsi, edit khusus Admin)
    ├── components/
    │   ├── ItemCard.js             (kartu produk: gambar, kategori, nama, harga, stok)
    │   ├── LoadingSpinner.js
    │   └── EmptyState.js
    ├── services/
    │   ├── storage.js              (wrapper AsyncStorage CRUD: produk, transaksi, akun, data dummy 10 produk)
    │   ├── AuthContext.js          (state login & role admin/pembeli)
    │   └── CartContext.js          (state keranjang global)
    ├── utils/
    │   └── confirmDialog.js        (dialog konfirmasi ya/tidak yang konsisten di native & web)
    └── constants/
        ├── colors.js               (palet warna aplikasi)
        └── adminAccount.js         (kredensial default akun admin warung)
```
*Tab **Keranjang** hanya muncul untuk role Pembeli.*

### 🖥️ Kompatibilitas Web (Expo Snack Web / `npx expo start --web`)

`Alert.alert` dengan banyak tombol (mis. dialog "Yakin ingin keluar?") tidak selalu bisa ditekan di web — tombolnya tampil tapi `onPress`-nya tidak terpanggil, ini keterbatasan `react-native-web`, bukan bug logika aplikasi. Dialog konfirmasi **Keluar** (Profil) dan **Hapus Produk** (Katalog) sudah memakai helper `src/utils/confirmDialog.js`, yang otomatis memakai `window.confirm()` saat berjalan di web dan tetap memakai `Alert.alert` biasa di Android/iOS.

---

## 📦 Download APK

[Download APK terbaru](https://github.com/fariidd04/warung-digital/releases/latest)

Build dengan:
```bash
eas build --platform android --profile preview
```

---

## 🌐 Expo Snack

[Buka di Expo Snack](https://snack.expo.dev/@fariid.dd/warung-digitall)

---

## 👤 Developer

**Muhammad Faried Permana**  
NIM: 243303621239  
Kelas: 4 Pagi A  

Universitas Prima Indonesia  
Prodi Sistem Informasi  

Mata Kuliah: Pemrograman Mobile (TI-MOBILE-01)