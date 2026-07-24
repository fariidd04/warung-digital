import { Platform, Alert } from 'react-native';

// Alert.alert dengan beberapa tombol (mis. "Batal" / "Keluar") berjalan baik
// di Android & iOS, tapi TIDAK bekerja dengan benar di web (termasuk preview
// Expo Snack Web) — tombolnya tampil tapi callback onPress-nya tidak selalu
// terpanggil. Helper ini otomatis memakai window.confirm() di web, dan tetap
// memakai Alert.alert seperti biasa di perangkat native.
export function confirmDialog({
  title,
  message,
  confirmText = 'Ya',
  cancelText = 'Batal',
  destructive = false,
  onConfirm,
}) {
  if (Platform.OS === 'web') {
    const ok =
      typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`);
    if (ok) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
}
