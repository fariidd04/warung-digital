import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import colors from '../constants/colors';
import { CartProvider } from '../services/CartContext';
import { useAuth } from '../services/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import CartScreen from '../screens/CartScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import DetailScreen from '../screens/DetailScreen';
import LoadingSpinner from '../components/LoadingSpinner';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Katalog: '🛒',
  Keranjang: '🛍️',
  Riwayat: '🧾',
  Profil: '👤',
};

function MainTabs() {
  const { isAdmin } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ focused }) => (
          <Text
            style={{
              fontSize: focused ? 21 : 18,
              opacity: focused ? 1 : 0.35,
            }}
          >
            {TAB_ICONS[route.name]}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Katalog" component={HomeScreen} />
      {/* Admin warung fokus kelola stok, tab Keranjang hanya untuk pembeli */}
      {!isAdmin && <Tab.Screen name="Keranjang" component={CartScreen} />}
      <Tab.Screen name="Riwayat" component={HistoryScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  // Ambil status login (termasuk role admin/pembeli) dari AuthContext
  const { user, loading } = useAuth();

  // Conditional rendering: loading state saat cek sesi
  if (loading) {
    return <LoadingSpinner label="Menyiapkan Warung Digital..." />;
  }

  return (
    <CartProvider>
      <Stack.Navigator
        initialRouteName={user ? 'MainTabs' : 'Login'}
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={({ route }) => ({ title: route.params?.product?.name || 'Detail Produk' })}
        />
      </Stack.Navigator>
    </CartProvider>
  );
}
