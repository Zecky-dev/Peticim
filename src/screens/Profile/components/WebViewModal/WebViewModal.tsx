import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from '@components/Icon';
import { useTopInset } from '@hooks/useTopInset';
import colors from '@utils/colors';
import ModalToast from '@components/ModalToast';

type WebViewModalProps = {
  visible: boolean;
  url: string;
  title?: string;
  onClose: () => void;
};

const Content = ({ url, title, onClose }: Omit<WebViewModalProps, 'visible'>) => {
  const topInset = useTopInset(8);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topInset }]}>
        <TouchableOpacity hitSlop={12} onPress={onClose} style={styles.close}>
          <Icon name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.close} />
      </View>

      {failed ? (
        <View style={styles.center}>
          <Icon name="wifi-off" size={36} color={colors.iconMuted} />
          <Text style={styles.errorText}>Sayfa yüklenemedi. Bağlantını kontrol edip tekrar dene.</Text>
        </View>
      ) : (
        <WebView
          source={{ uri: url }}
          style={styles.web}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => setFailed(true)}
          onHttpError={() => setFailed(true)}
          startInLoadingState={false}
          // Ödeme sayfaları kendi çerezlerini kullanır; uygulama dışına çıkmadan açılır.
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
        />
      )}

      {loading && !failed && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.primaryStrong} />
        </View>
      )}
    </View>
  );
};

/** Bağlantıyı uygulamadan çıkmadan, tam ekran bir web görünümünde açar. */
const WebViewModal = ({ visible, ...rest }: WebViewModalProps) => (
  <Modal
    visible={visible}
    animationType="slide"
    presentationStyle="fullScreen"
    onRequestClose={rest.onClose}
  >
    <SafeAreaProvider>
      <Content {...rest} />
      <ModalToast />
    </SafeAreaProvider>
  </Modal>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBackground },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.screenBackground,
  },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Comfortaa-Bold',
    fontWeight: '700',
    fontSize: 16,
    color: colors.textPrimary,
  },
  web: { flex: 1, backgroundColor: colors.white },
  loader: {
    ...StyleSheet.absoluteFillObject,
    top: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  errorText: {
    textAlign: 'center',
    fontFamily: 'Comfortaa-Medium',
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default WebViewModal;
