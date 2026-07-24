import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../constants/colors';
import { useAuth } from '../services/AuthContext';
import { getAdminAccount, saveAdminAccount, updateBuyerAccount } from '../services/storage';
import { confirmDialog } from '../utils/confirmDialog';
import { pickImageWithPermission } from '../utils/pickImage';
import { useToast } from '../components/Toast';

function isValidEmail(value) {
  return /^\S+@\S+\.\S+$/.test(value.trim());
}

function isValidPassword(value) {
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value);
}

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateProfile, isAdmin } = useAuth();
  const toast = useToast();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Form fields (diisi ulang setiap kali masuk mode edit)
  const [photo, setPhoto] = useState(user?.photo || null);
  const [namaWarung, setNamaWarung] = useState(user?.namaWarung || '');
  const [email, setEmail] = useState(user?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function startEditing() {
    setPhoto(user?.photo || null);
    setNamaWarung(user?.namaWarung || '');
    setEmail(user?.email || '');
    setNewPassword('');
    setErrors({});
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setErrors({});
  }

  async function handlePickPhoto() {
    const uri = await pickImageWithPermission('profile');
    if (uri) setPhoto(uri);
  }

  async function handleSave() {
    const newErrors = {};

    if (!namaWarung.trim()) {
      newErrors.namaWarung = isAdmin ? 'Nama warung tidak boleh kosong' : 'Nama tidak boleh kosong';
    }
    if (!email.trim()) {
      newErrors.email = 'Email tidak boleh kosong';
    } else if (!isValidEmail(email)) {
      newErrors.email = 'Format email tidak valid';
    }
    // Password baru bersifat opsional, tapi kalau diisi harus memenuhi aturan
    if (newPassword && !isValidPassword(newPassword)) {
      newErrors.newPassword = 'Password minimal 8 karakter, kombinasi huruf dan angka';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      const updates = {
        namaWarung: namaWarung.trim(),
        email: email.trim(),
        photo: photo || null,
      };

      if (isAdmin) {
        // Sinkronkan ke akun admin tersimpan supaya kredensial login ikut berubah
        const currentAdmin = await getAdminAccount();
        await saveAdminAccount({
          ...currentAdmin,
          namaWarung: updates.namaWarung,
          email: updates.email,
          photo: updates.photo,
          password: newPassword ? newPassword : currentAdmin.password,
        });
      } else {
        // Sinkronkan ke akun pembeli tersimpan (dipakai saat login berikutnya)
        const accountUpdates = { ...updates };
        if (newPassword) accountUpdates.password = newPassword;
        const result = await updateBuyerAccount(user.email, accountUpdates);
        if (!result.ok) {
          setErrors({ email: result.error });
          setSaving(false);
          return;
        }
      }

      await updateProfile(updates);
      setNewPassword('');
      setEditing(false);
      toast.success('Berhasil', 'Profil kamu telah diperbarui.');
    } catch (e) {
      toast.error('Gagal', 'Terjadi kesalahan saat menyimpan profil.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    confirmDialog({
      title: 'Keluar',
      message: 'Yakin ingin keluar dari akun?',
      confirmText: 'Keluar',
      destructive: true,
      onConfirm: async () => {
        await logout();
        navigation.replace('Login');
      },
    });
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
        <Text style={styles.email}>Tidak ada sesi aktif</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ---- Header profil ---- */}
          <View style={styles.headerCard}>
            <TouchableOpacity
              style={[styles.avatar, isAdmin && styles.avatarAdmin]}
              onPress={editing ? handlePickPhoto : undefined}
              activeOpacity={editing ? 0.7 : 1}
            >
              {(editing ? photo : user.photo) ? (
                <Image source={{ uri: editing ? photo : user.photo }} style={styles.avatarImage} />
              ) : (
                <Text style={{ fontSize: 36 }}>{isAdmin ? '🔑' : '🛍️'}</Text>
              )}
              {editing && (
                <View style={styles.avatarEditBadge}>
                  <Text style={styles.avatarEditBadgeText}>📷</Text>
                </View>
              )}
            </TouchableOpacity>
            {editing && <Text style={styles.changePhotoText}>Ketuk foto untuk mengganti</Text>}

            <View style={[styles.roleBadge, isAdmin && styles.roleBadgeAdmin]}>
              <Text style={[styles.roleBadgeText, isAdmin && styles.roleBadgeTextAdmin]}>
                {isAdmin ? '👑 Admin Warung' : '🙋 Pembeli'}
              </Text>
            </View>

            <Text style={styles.name}>{user.namaWarung}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Text style={styles.loginInfo}>
              Login sejak {new Date(user.loginAt).toLocaleDateString('id-ID')}
            </Text>
          </View>

          {/* ---- Card edit profil ---- */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>Data Profil</Text>
              {!editing && (
                <TouchableOpacity onPress={startEditing} style={styles.editLink}>
                  <Text style={styles.editLinkText}>✏️ Ubah</Text>
                </TouchableOpacity>
              )}
            </View>

            {!editing ? (
              <>
                <View style={styles.readRow}>
                  <Text style={styles.readLabel}>{isAdmin ? 'Nama Warung' : 'Nama'}</Text>
                  <Text style={styles.readValue}>{user.namaWarung}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.readRow}>
                  <Text style={styles.readLabel}>Email</Text>
                  <Text style={styles.readValue}>{user.email}</Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.label}>{isAdmin ? 'Nama Warung' : 'Nama'}</Text>
                <TextInput
                  style={[styles.input, errors.namaWarung && styles.inputError]}
                  value={namaWarung}
                  onChangeText={setNamaWarung}
                  placeholder={isAdmin ? 'Nama warung' : 'Nama kamu'}
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="next"
                />
                {errors.namaWarung && <Text style={styles.errorText}>{errors.namaWarung}</Text>}

                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="nama@gmail.com"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  returnKeyType="next"
                />
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

                <Text style={styles.label}>Password Baru (opsional)</Text>
                <View style={[styles.passwordRow, errors.newPassword && styles.inputError]}>
                  <TextInput
                    style={styles.passwordInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Kosongkan jika tidak ingin ganti"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((p) => !p)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
                {errors.newPassword && <Text style={styles.errorText}>{errors.newPassword}</Text>}
                <Text style={styles.hintText}>
                  Password minimal 8 karakter, kombinasi huruf dan angka.
                </Text>

                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.cancelBtn]}
                    onPress={cancelEditing}
                    disabled={saving}
                  >
                    <Text style={styles.cancelBtnText}>Batal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.saveBtn]}
                    onPress={handleSave}
                    disabled={saving}
                  >
                    <Text style={styles.saveBtnText}>
                      {saving ? 'Menyimpan...' : 'Simpan'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>🚪 Keluar</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 20, paddingBottom: 40, alignItems: 'center' },

  headerCard: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    overflow: 'hidden',
  },
  avatarAdmin: {
    borderColor: colors.white,
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarEditBadgeText: { fontSize: 13 },
  changePhotoText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  roleBadgeAdmin: {
    backgroundColor: colors.white,
  },
  roleBadgeText: { fontSize: 12, fontWeight: '700', color: colors.white },
  roleBadgeTextAdmin: { color: colors.primaryDark },
  name: { fontSize: 20, fontWeight: '800', color: colors.white },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  loginInfo: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 6 },

  card: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  editLink: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  editLinkText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },

  readRow: { paddingVertical: 10 },
  readLabel: { fontSize: 11, color: colors.textMuted, marginBottom: 2 },
  readValue: { fontSize: 15, fontWeight: '600', color: colors.text },
  divider: { height: 1, backgroundColor: colors.border },

  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 4, marginTop: 12 },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: 12, marginTop: 4 },
  hintText: { color: colors.textMuted, fontSize: 11, marginTop: 6 },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  passwordInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: colors.text },

  editActions: { flexDirection: 'row', marginTop: 20, gap: 10 },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtn: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  cancelBtnText: { color: colors.textMuted, fontWeight: '700', fontSize: 14 },
  saveBtn: { backgroundColor: colors.primary },
  saveBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },

  logoutBtn: {
    width: '100%',
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
