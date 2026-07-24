import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../constants/colors';
import { useAuth } from '../services/AuthContext';
import { getAdminAccount, findBuyerAccount, registerBuyerAccount } from '../services/storage';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [role, setRole] = useState('pembeli'); // 'pembeli' | 'admin'
  // Untuk pembeli: 'login' (email + password saja) atau 'register' (daftar akun baru)
  const [authMode, setAuthMode] = useState('login');

  const [namaWarung, setNamaWarung] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Kredensial admin diambil dari storage (bisa diubah lewat halaman Profil),
  // TIDAK ditampilkan/diisi otomatis di halaman login demi keamanan.
  const [adminAccount, setAdminAccount] = useState(null);

  useEffect(() => {
    (async () => {
      const acc = await getAdminAccount();
      setAdminAccount(acc);
    })();
  }, []);

  const isRegister = role === 'pembeli' && authMode === 'register';

  function resetFields() {
    setNamaWarung('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  }

  function switchRole(nextRole) {
    setRole(nextRole);
    setAuthMode('login');
    resetFields();
  }

  function switchAuthMode(nextMode) {
    setAuthMode(nextMode);
    setErrors({});
  }

  async function handleSubmit() {
    if (role === 'admin') {
      await handleAdminLogin();
    } else if (authMode === 'register') {
      await handleRegister();
    } else {
      await handleBuyerLogin();
    }
  }

  async function handleAdminLogin() {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email tidak boleh kosong';
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Format email tidak valid';
    if (!password) newErrors.password = 'Password tidak boleh kosong';

    if (
      Object.keys(newErrors).length === 0 &&
      (!adminAccount ||
        email.trim().toLowerCase() !== adminAccount.email.toLowerCase() ||
        password !== adminAccount.password)
    ) {
      newErrors.email = 'Email atau password admin salah';
      newErrors.password = 'Email atau password admin salah';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    await login({
      role: 'admin',
      namaWarung: adminAccount.namaWarung,
      email: adminAccount.email,
      photo: adminAccount.photo || null,
      loginAt: new Date().toISOString(),
    });
    setSubmitting(false);
    navigation.replace('MainTabs');
  }

  async function handleBuyerLogin() {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email tidak boleh kosong';
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Format email tidak valid';
    if (!password) newErrors.password = 'Password tidak boleh kosong';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    const account = await findBuyerAccount(email.trim());

    if (!account) {
      setErrors({
        email: 'Akun belum terdaftar. Silakan daftar dulu.',
      });
      setSubmitting(false);
      return;
    }
    if (account.password !== password) {
      setErrors({
        email: 'Email atau password salah',
        password: 'Email atau password salah',
      });
      setSubmitting(false);
      return;
    }

    await login({
      role: 'pembeli',
      namaWarung: account.namaWarung,
      email: account.email,
      photo: account.photo || null,
      loginAt: new Date().toISOString(),
    });
    setSubmitting(false);
    navigation.replace('MainTabs');
  }

  async function handleRegister() {
    const newErrors = {};
    if (!namaWarung.trim()) newErrors.namaWarung = 'Nama tidak boleh kosong';
    if (!email.trim()) newErrors.email = 'Email tidak boleh kosong';
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Format email tidak valid';
    if (!password) newErrors.password = 'Password tidak boleh kosong';
    else if (!PASSWORD_REGEX.test(password)) {
      newErrors.password = 'Password minimal 8 karakter, kombinasi huruf dan angka';
    }
    if (!confirmPassword) newErrors.confirmPassword = 'Konfirmasi password tidak boleh kosong';
    else if (confirmPassword !== password) newErrors.confirmPassword = 'Konfirmasi password tidak sama';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    const result = await registerBuyerAccount({
      namaWarung: namaWarung.trim(),
      email: email.trim(),
      password,
    });

    if (!result.ok) {
      setErrors({ email: result.error });
      setSubmitting(false);
      return;
    }

    // Langsung masuk setelah berhasil daftar
    await login({
      role: 'pembeli',
      namaWarung: result.account.namaWarung,
      email: result.account.email,
      photo: result.account.photo || null,
      loginAt: new Date().toISOString(),
    });
    setSubmitting(false);
    navigation.replace('MainTabs');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Warung Digital</Text>
          <Text style={styles.subtitle}>Kasir & Katalog Produk untuk UMKM</Text>

          {/* Role selector: Pembeli vs Admin Warung */}
          <View style={styles.roleSwitch}>
            <TouchableOpacity
              style={[styles.roleBtn, role === 'pembeli' && styles.roleBtnActive]}
              onPress={() => switchRole('pembeli')}
            >
              <Text style={[styles.roleBtnText, role === 'pembeli' && styles.roleBtnTextActive]}>
                🛍️ Pembeli
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleBtn, role === 'admin' && styles.roleBtnActive]}
              onPress={() => switchRole('admin')}
            >
              <Text style={[styles.roleBtnText, role === 'admin' && styles.roleBtnTextActive]}>
                🔑 Admin Warung
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Masuk / Daftar, hanya untuk akun pembeli */}
          {role === 'pembeli' && (
            <View style={styles.authTabs}>
              <TouchableOpacity
                style={[styles.authTab, authMode === 'login' && styles.authTabActive]}
                onPress={() => switchAuthMode('login')}
              >
                <Text style={[styles.authTabText, authMode === 'login' && styles.authTabTextActive]}>
                  Masuk
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.authTab, authMode === 'register' && styles.authTabActive]}
                onPress={() => switchAuthMode('register')}
              >
                <Text style={[styles.authTabText, authMode === 'register' && styles.authTabTextActive]}>
                  Daftar
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.form}>
            {isRegister && (
              <>
                <Text style={styles.label}>Nama</Text>
                <TextInput
                  style={[styles.input, errors.namaWarung && styles.inputError]}
                  placeholder="Contoh: Farid"
                  placeholderTextColor={colors.textMuted}
                  autoComplete="name"
                  textContentType="name"
                  value={namaWarung}
                  onChangeText={setNamaWarung}
                  returnKeyType="next"
                />
                {errors.namaWarung && <Text style={styles.errorText}>{errors.namaWarung}</Text>}
              </>
            )}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="nama@gmail.com"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              importantForAutofill="yes"
              value={email}
              onChangeText={setEmail}
              returnKeyType="next"
            />
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

            <Text style={styles.label}>Password</Text>
            <View style={[styles.passwordRow, errors.password && styles.inputError]}>
              <TextInput
                style={styles.passwordInput}
                placeholder={isRegister ? 'Min. 8 karakter, huruf & angka' : 'Password'}
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                importantForAutofill="yes"
                value={password}
                onChangeText={setPassword}
                returnKeyType={isRegister ? 'next' : 'done'}
                onSubmitEditing={!isRegister ? handleSubmit : undefined}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

            {isRegister && (
              <>
                <Text style={styles.label}>Konfirmasi Password</Text>
                <View style={[styles.passwordRow, errors.confirmPassword && styles.inputError]}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Ulangi password"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.eyeIcon}>{showConfirmPassword ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
              </>
            )}

            {role === 'admin' && (
              <Text style={styles.hintText}>
                Masuk sebagai pemilik warung menggunakan email &amp; password admin yang terdaftar.
              </Text>
            )}

            <TouchableOpacity
              style={styles.button}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.buttonText}>
                {submitting
                  ? 'Memproses...'
                  : role === 'admin'
                  ? 'Masuk sebagai Admin'
                  : isRegister
                  ? 'Daftar Sekarang'
                  : 'Masuk ke Warung'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  logo: { width: 96, height: 96, alignSelf: 'center', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginBottom: 20 },
  roleSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  roleBtnActive: {
    backgroundColor: colors.primary,
  },
  roleBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  roleBtnTextActive: {
    color: colors.white,
  },
  authTabs: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  authTabActive: {
    borderBottomColor: colors.primary,
  },
  authTabText: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  authTabTextActive: { color: colors.primaryDark },
  form: { width: '100%' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 4, marginTop: 12 },
  input: {
    backgroundColor: colors.white,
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
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  eyeBtn: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  eyeIcon: { fontSize: 18 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
