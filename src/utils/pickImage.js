import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Sebelumnya aplikasi langsung memanggil requestMediaLibraryPermissionsAsync()
// begitu tombol foto ditekan. Itu SEBENARNYA memicu dialog izin bawaan OS,
// tapi hanya muncul sekali seumur hidup instalasi (Android/iOS tidak
// menampilkannya lagi setelah pernah ditolak) — jadi kalau user pernah tekan
// "Jangan Izinkan" dulu, kelihatannya seperti "tidak ada notifikasi izin sama
// sekali". Untuk itu kita tampilkan dulu dialog penjelasan versi kita sendiri
// (rationale) sebelum memicu permintaan izin OS, dan kasih jalan pintas ke
// Pengaturan HP kalau izinnya sudah pernah ditolak permanen.

function askRationale(purpose) {
  return new Promise((resolve) => {
    const title = 'Izin Akses Galeri';
    const message =
      purpose === 'profile'
        ? 'Warung Digital butuh akses ke galeri foto HP kamu untuk memilih foto profil.'
        : 'Warung Digital butuh akses ke galeri foto HP kamu untuk memilih foto produk.';

    if (Platform.OS === 'web') {
      resolve(typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : true);
      return;
    }

    Alert.alert(title, message, [
      { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Lanjutkan', onPress: () => resolve(true) },
    ]);
  });
}

/**
 * Menampilkan dialog penjelasan izin, lalu (jika disetujui) meminta izin
 * akses galeri ke OS dan membuka image picker.
 * @param {'profile'|'product'} purpose - dipakai untuk teks penjelasan
 * @returns {Promise<string|null>} uri gambar yang dipilih, atau null jika dibatalkan/ditolak
 */
export async function pickImageWithPermission(purpose = 'product') {
  const agreed = await askRationale(purpose);
  if (!agreed) return null;

  const { status, canAskAgain } = await ImagePicker.getMediaLibraryPermissionsAsync();

  let granted = status === 'granted';
  if (!granted && canAskAgain) {
    const req = await ImagePicker.requestMediaLibraryPermissionsAsync();
    granted = req.granted;
  }

  if (!granted) {
    Alert.alert(
      'Izin Ditolak',
      'Aplikasi tidak bisa membuka galeri karena izin belum diberikan. Aktifkan izin galeri lewat Pengaturan HP > Aplikasi > Warung Digital > Izin.'
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.6,
    allowsEditing: true,
    aspect: [1, 1],
  });

  if (result.canceled) return null;
  return result.assets[0].uri;
}
