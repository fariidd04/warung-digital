import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import colors from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../services/CartContext';
import { useAuth } from '../services/AuthContext';
import { addTransaction, getProducts, saveProducts } from '../services/storage';
import { useToast } from '../components/Toast';
import EmptyState from '../components/EmptyState';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function CartScreen({ navigation }) {
  const { cartItems, removeFromCart, updateQty, clearCart, total } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const [checkingOut, setCheckingOut] = useState(false);

  async function handleCheckout() {
    if (cartItems.length === 0) return;

    setCheckingOut(true);

    // Kurangi stok produk sesuai qty yang dibeli
    const products = await getProducts();
    const updatedProducts = products.map((p) => {
      const cartItem = cartItems.find((c) => c.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.qty) };
      }
      return p;
    });
    await saveProducts(updatedProducts);

    // Simpan transaksi ke riwayat (AsyncStorage), disertai pemilik transaksi
    // supaya tiap akun pembeli hanya melihat riwayatnya sendiri.
    const transaction = {
      id: Date.now().toString(),
      items: cartItems,
      total,
      date: new Date().toISOString(),
      ownerEmail: user?.email || '',
      ownerName: user?.namaWarung || '',
    };
    await addTransaction(transaction);

    clearCart();
    setCheckingOut(false);

    toast.success('Transaksi Berhasil', `Total ${formatRupiah(total)} telah dicatat.`, {
      action: {
        label: 'Lihat Riwayat',
        onPress: () => navigation.navigate('Riwayat'),
      },
    });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <Text style={styles.headerTitle}>Keranjang Belanja</Text>

      {cartItems.length === 0 ? (
        <EmptyState
          icon="🛍️"
          title="Keranjang masih kosong"
          subtitle="Tambahkan produk dari Katalog"
        />
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 8 }}
          renderItem={({ item }) => (
            <View style={styles.cartRow}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]}>
                  <Text>🛒</Text>
                </View>
              )}
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.itemPrice}>{formatRupiah(item.price)}</Text>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.id, item.qty - 1)}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.qty}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.id, item.qty + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                <Text style={styles.removeText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {cartItems.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatRupiah(total)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={handleCheckout}
            disabled={checkingOut}
          >
            <Text style={styles.checkoutBtnText}>
              {checkingOut ? 'Memproses...' : 'Checkout Sekarang'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text, padding: 16, paddingBottom: 4 },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 10,
    borderRadius: 12,
  },
  thumb: { width: 50, height: 50, borderRadius: 8 },
  thumbPlaceholder: { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 14, fontWeight: '600', color: colors.text },
  itemPrice: { fontSize: 13, color: colors.secondary, marginTop: 2 },
  qtyControls: { flexDirection: 'row', alignItems: 'center', marginRight: 10 },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 16, color: colors.text, fontWeight: '700' },
  qtyText: { marginHorizontal: 8, fontSize: 14, fontWeight: '600' },
  removeText: { color: colors.danger, fontSize: 12, fontWeight: '600' },
  footer: {
    backgroundColor: colors.card,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 15, color: colors.textMuted },
  totalValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  checkoutBtn: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
