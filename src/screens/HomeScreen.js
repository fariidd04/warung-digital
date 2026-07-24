import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../constants/colors';
import { getProducts, addProduct, deleteProduct } from '../services/storage';
import { confirmDialog } from '../utils/confirmDialog';
import { pickImageWithPermission } from '../utils/pickImage';
import { useCart } from '../services/CartContext';
import { useAuth } from '../services/AuthContext';
import { useToast } from '../components/Toast';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function HomeScreen({ navigation }) {
  const { addToCart } = useCart();
  const { isAdmin } = useAuth();
  const toast = useToast();

  // Minimal 3 state berbeda + dipakai untuk conditional rendering
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  // Fitur urutkan katalog: field yang diurutkan + arah urutan
  // sortField null = urutan default (sesuai urutan tersimpan/terbaru ditambah)
  const [sortField, setSortField] = useState(null); // 'name' | 'price' | 'stock'
  const [sortDir, setSortDir] = useState('asc'); // 'asc' | 'desc'

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState(null);
  const [formError, setFormError] = useState('');

  // useEffect dengan dependency array kosong -> load sekali saat screen mount
  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  }

  async function handlePickImage() {
    const uri = await pickImageWithPermission('product');
    if (uri) setImage(uri);
  }

  function resetForm() {
    setName('');
    setPrice('');
    setStock('');
    setImage(null);
    setFormError('');
  }

  function handleSortPress(field) {
    if (sortField === field) {
      // Field sama ditekan lagi -> balik arah (asc <-> desc)
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      // Field baru -> mulai dari ascending
      setSortField(field);
      setSortDir('asc');
    }
  }

  // Daftar produk yang sudah diurutkan sesuai sortField & sortDir.
  // Dihitung ulang setiap kali products/sortField/sortDir berubah (bukan
  // mengubah array asli, supaya urutan default tetap tersimpan di storage).
  const sortedProducts = React.useMemo(() => {
    if (!sortField) return products;
    const dir = sortDir === 'asc' ? 1 : -1;
    const copy = [...products];
    copy.sort((a, b) => {
      if (sortField === 'name') {
        return a.name.localeCompare(b.name, 'id') * dir;
      }
      // price & stock: perbandingan angka
      return (a[sortField] - b[sortField]) * dir;
    });
    return copy;
  }, [products, sortField, sortDir]);

  const SORT_OPTIONS = [
    { key: 'name', label: 'Nama' },
    { key: 'price', label: 'Harga' },
    { key: 'stock', label: 'Stok' },
  ];

  function sortArrow(field) {
    if (sortField !== field) return '';
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  }

  async function handleAddProduct() {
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

    const newProduct = {
      id: Date.now().toString(),
      name: name.trim(),
      price: Number(price),
      stock: Number(stock),
      image,
      createdAt: new Date().toISOString(),
    };

    const updated = await addProduct(newProduct);
    setProducts(updated);
    resetForm();
    setModalVisible(false);
    toast.success('Produk Ditambahkan', `${newProduct.name} berhasil masuk ke katalog.`);
  }

  function handleDeleteProduct(id) {
    confirmDialog({
      title: 'Hapus Produk',
      message: 'Yakin ingin menghapus produk ini?',
      confirmText: 'Hapus',
      destructive: true,
      onConfirm: async () => {
        const updated = await deleteProduct(id);
        setProducts(updated);
      },
    });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Katalog Produk</Text>
        {isAdmin && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addButtonText}>+ Produk</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.sortBar}>
        <Text style={styles.sortLabel}>Urutkan:</Text>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortPill, sortField === opt.key && styles.sortPillActive]}
            onPress={() => handleSortPress(opt.key)}
          >
            <Text
              style={[
                styles.sortPillText,
                sortField === opt.key && styles.sortPillTextActive,
              ]}
            >
              {opt.label}
              {sortArrow(opt.key)}
            </Text>
          </TouchableOpacity>
        ))}
        {sortField && (
          <TouchableOpacity
            style={styles.sortResetBtn}
            onPress={() => setSortField(null)}
          >
            <Text style={styles.sortResetText}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Conditional rendering: loading state */}
      {loading ? (
        <LoadingSpinner label="Memuat katalog produk..." />
      ) : products.length === 0 ? (
        // Conditional rendering: empty state
        <EmptyState
          icon="🛒"
          title="Belum ada produk"
          subtitle="Tambahkan produk pertama warungmu"
        />
      ) : (
        // Conditional rendering: data terisi
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ItemCard
              product={item}
              onPress={() => navigation.navigate('Detail', { product: item })}
              onAddToCart={!isAdmin ? () => addToCart(item) : undefined}
              onDelete={isAdmin ? () => handleDeleteProduct(item.id) : undefined}
            />
          )}
          contentContainerStyle={{ paddingVertical: 12 }}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalCard} contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.modalTitle}>Tambah Produk Baru</Text>

            <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage}>
              {image ? (
                <Image source={{ uri: image }} style={styles.previewImage} />
              ) : (
                <Text style={{ color: colors.textMuted }}>📷 Pilih Foto Produk</Text>
              )}
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Nama produk"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Harga (contoh: 5000)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
            <TextInput
              style={styles.input}
              placeholder="Jumlah stok"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={stock}
              onChangeText={setStock}
            />

            {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  resetForm();
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.saveBtn]}
                onPress={handleAddProduct}
              >
                <Text style={styles.saveBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  sortLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600', marginRight: 2 },
  sortPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  sortPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortPillText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  sortPillTextActive: { color: colors.white },
  sortResetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sortResetText: { fontSize: 12, fontWeight: '600', color: colors.danger },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: colors.text },
  imagePicker: {
    height: 110,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    overflow: 'hidden',
  },
  previewImage: { width: '100%', height: '100%' },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
  },
  errorText: { color: colors.danger, fontSize: 12, marginBottom: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  cancelBtnText: { color: colors.text, fontWeight: '600' },
  saveBtn: { backgroundColor: colors.primary },
  saveBtnText: { color: colors.white, fontWeight: '700' },
});
