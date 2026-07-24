import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import colors from '../constants/colors';
import { useCart } from '../services/CartContext';
import { useAuth } from '../services/AuthContext';
import { updateProduct } from '../services/storage';
import { pickImageWithPermission } from '../utils/pickImage';
import { useToast } from '../components/Toast';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function DetailScreen({ route, navigation }) {
  // Parameter dikirim dari HomeScreen lewat navigation.navigate('Detail', { product })
  const { addToCart } = useCart();
  const { isAdmin } = useAuth();
  const toast = useToast();

  // Disimpan sebagai state lokal supaya tampilan langsung ter-update setelah admin mengedit
  const [product, setProduct] = useState(route.params.product);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(product.image);
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [formError, setFormError] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: product.name });
  }, [product.name]);

  function handleAdd() {
    addToCart(product);
    toast.success('Ditambahkan ke Keranjang', product.name, {
      action: {
        label: 'Lihat Keranjang',
        onPress: () => navigation.navigate('MainTabs', { screen: 'Keranjang' }),
      },
    });
  }

  function startEditing() {
    setImage(product.image);
    setName(product.name);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setFormError('');
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setFormError('');
  }

  async function handlePickImage() {
    const uri = await pickImageWithPermission('product');
    if (uri) setImage(uri);
  }

  async function handleSave() {
    if (!name.trim() || !price.trim() || !stock.trim()) {
      setFormError('Semua field wajib diisi');
      return;
    }
    if (isNaN(Number(price)) || Number(price) <= 0) {
      setFormError('Harga harus berupa angka lebih dari 0');
      return;
    }
    if (isNaN(Number(stock)) || Number(stock) < 0) {
      setFormError('Stok harus berupa angka valid');
      return;
    }

    setSaving(true);
    const updates = {
      name: name.trim(),
      price: Number(price),
      stock: Number(stock),
      image,
    };
    await updateProduct(product.id, updates);
    setProduct((prev) => ({ ...prev, ...updates }));
    setSaving(false);
    setEditing(false);
    toast.success('Berhasil', 'Produk telah diperbarui.');
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <TouchableOpacity
          activeOpacity={editing && isAdmin ? 0.8 : 1}
          onPress={editing && isAdmin ? handlePickImage : undefined}
        >
          {(editing ? image : product.image) ? (
            <Image source={{ uri: editing ? image : product.image }} style={styles.image} />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}>
              <Text style={{ fontSize: 64 }}>🛒</Text>
            </View>
          )}
          {editing && isAdmin && (
            <View style={styles.imageEditBadge}>
              <Text style={styles.imageEditBadgeText}>📷 Ganti Foto</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.body}>
          {!editing ? (
            <>
              {product.category ? (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{product.category}</Text>
                </View>
              ) : null}
              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.price}>{formatRupiah(product.price)}</Text>
              <Text style={styles.stock}>Stok tersedia: {product.stock}</Text>

              <View style={styles.divider} />

              {product.description ? (
                <>
                  <Text style={styles.sectionTitle}>Deskripsi</Text>
                  <Text style={styles.descriptionText}>{product.description}</Text>
                  <View style={styles.divider} />
                </>
              ) : null}

              <Text style={styles.sectionTitle}>Informasi Produk</Text>
              <Text style={styles.infoText}>
                Ditambahkan pada {new Date(product.createdAt).toLocaleDateString('id-ID')}
              </Text>

              {isAdmin ? (
                <TouchableOpacity style={styles.editBtn} onPress={startEditing}>
                  <Text style={styles.editBtnText}>✏️ Ubah Produk</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.addBtn, product.stock <= 0 && styles.addBtnDisabled]}
                  onPress={handleAdd}
                  disabled={product.stock <= 0}
                >
                  <Text style={styles.addBtnText}>
                    {product.stock <= 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Ubah Data Produk</Text>

              <Text style={styles.label}>Nama Produk</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Nama produk"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.label}>Harga</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                placeholder="Contoh: 5000"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.label}>Jumlah Stok</Text>
              <TextInput
                style={styles.input}
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
                placeholder="Contoh: 20"
                placeholderTextColor={colors.textMuted}
              />

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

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
                  <Text style={styles.saveBtnText}>{saving ? 'Menyimpan...' : 'Simpan'}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  image: { width: '100%', height: 260 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  imageEditBadge: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    left: 0,
    right: 0,
    marginHorizontal: '30%',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    paddingVertical: 6,
    alignItems: 'center',
  },
  imageEditBadgeText: { color: colors.white, fontSize: 12, fontWeight: '600' },
  body: { padding: 20 },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.secondary, marginTop: 6 },
  stock: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 8,
  },
  categoryBadgeText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 4 },
  infoText: { fontSize: 13, color: colors.textMuted },
  descriptionText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  addBtnDisabled: { backgroundColor: colors.textMuted },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  editBtn: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  editBtnText: { color: colors.primaryDark, fontWeight: '700', fontSize: 15 },

  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 4, marginTop: 12 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  errorText: { color: colors.danger, fontSize: 12, marginTop: 8 },
  editActions: { flexDirection: 'row', gap: 10, marginTop: 24 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  cancelBtnText: { color: colors.textMuted, fontWeight: '700' },
  saveBtn: { backgroundColor: colors.primary },
  saveBtnText: { color: colors.white, fontWeight: '700' },
});
