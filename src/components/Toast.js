import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../constants/colors';

// Notifikasi custom (menggantikan Alert.alert bawaan yang tampilannya polos
// abu-abu) supaya warnanya senada dengan tema Warung Digital dan lebih jelas
// terlihat. Dipakai lewat hook useToast() -> toast.success(...) dsb.

const ToastContext = createContext(null);

const VARIANTS = {
  success: { icon: '✅', color: colors.secondary },
  error: { icon: '⚠️', color: colors.danger },
  info: { icon: 'ℹ️', color: colors.primary },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const hide = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.timing(anim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => setToast(null));
  }, [anim]);

  const show = useCallback(
    ({ type = 'success', title, message, action, duration = 3800 }) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ type, title, message, action });
      anim.setValue(0);
      Animated.spring(anim, {
        toValue: 1,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }).start();
      timerRef.current = setTimeout(hide, duration);
    },
    [anim, hide]
  );

  const toastApi = useRef({
    show,
    success: (title, message, opts) => show({ type: 'success', title, message, ...opts }),
    error: (title, message, opts) => show({ type: 'error', title, message, ...opts }),
    info: (title, message, opts) => show({ type: 'info', title, message, ...opts }),
    hide,
  }).current;

  const variant = toast ? VARIANTS[toast.type] || VARIANTS.info : VARIANTS.info;

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      {toast && (
        <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
          <Animated.View
            style={[
              styles.card,
              { borderLeftColor: variant.color },
              {
                opacity: anim,
                transform: [
                  {
                    translateY: anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity activeOpacity={0.85} style={styles.body} onPress={hide}>
              <Text style={styles.icon}>{variant.icon}</Text>
              <View style={{ flex: 1 }}>
                {toast.title ? <Text style={styles.title}>{toast.title}</Text> : null}
                {toast.message ? <Text style={styles.message}>{toast.message}</Text> : null}
              </View>
            </TouchableOpacity>
            {toast.action && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: variant.color }]}
                onPress={() => {
                  hide();
                  toast.action.onPress && toast.action.onPress();
                }}
              >
                <Text style={styles.actionText}>{toast.action.label}</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </SafeAreaView>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  card: {
    marginTop: 8,
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    overflow: 'hidden',
  },
  body: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    gap: 10,
  },
  icon: { fontSize: 20, marginTop: 1 },
  title: { fontSize: 15, fontWeight: '800', color: colors.text },
  message: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  actionBtn: {
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionText: { color: colors.white, fontWeight: '700', fontSize: 13 },
});
