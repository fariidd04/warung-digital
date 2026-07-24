import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../constants/colors';
import { getTransactionsForUser } from '../services/storage';
import { useAuth } from '../services/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function HistoryScreen() {
  const { user, isAdmin } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin -> lihat semua riwayat transaksi seluruh pembeli.
  // Pembeli -> hanya lihat riwayat transaksinya sendiri (dipisah per akun/email).
  const loadHistory = useCallback(async () => {
    setLoading(true);
    const data = await getTransactionsForUser(user);
    setTransactions(data);
    setLoading(false);
  }, [user]);

  // Reload setiap kali tab Riwayat difokuskan, supaya transaksi baru muncul
  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <Text style={styles.headerTitle}>
        {isAdmin ? 'Riwayat Transaksi Semua Pembeli' : 'Riwayat Transaksi Saya'}
      </Text>

      {loading ? (
        <LoadingSpinner label="Memuat riwayat..." />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="Belum ada transaksi"
          subtitle={
            isAdmin ? 'Transaksi dari pembeli akan muncul di sini' : 'Transaksi checkout kamu akan muncul di sini'
          }
        />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 8 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.date}>
                  {new Date(item.date).toLocaleString('id-ID')}
                </Text>
                <Text style={styles.total}>{formatRupiah(item.total)}</Text>
              </View>
              {isAdmin && !!item.ownerName && (
                <Text style={styles.buyerName}>🛍️ {item.ownerName}</Text>
              )}
              {item.items.map((p, idx) => (
                <Text key={idx} style={styles.itemLine}>
                  {p.qty}x {p.name}
                </Text>
              ))}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text, padding: 16, paddingBottom: 4 },
  card: {
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  date: { fontSize: 12, color: colors.textMuted },
  total: { fontSize: 15, fontWeight: '800', color: colors.secondary },
  buyerName: { fontSize: 12, fontWeight: '700', color: colors.primaryDark, marginBottom: 4 },
  itemLine: { fontSize: 13, color: colors.text, marginTop: 2 },
});
