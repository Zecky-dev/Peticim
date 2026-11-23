import React from 'react';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getActiveToast, toastConfig } from '@config/toastConfig';

type ModalToastProps = {
  /** Modal kapsayıcısının kenar boşluğu kadar telafi (px); tam ekran kapsayıcıda 0. */
  compensate?: number;
};

/**
 * Açık bir Modal'ın İÇİNE konur. iOS'ta Modal ayrı bir ekran katmanıdır; kökteki toast onun altında
 * kalır. `react-native-toast-message` en son bağlanan <Toast> örneğini kullanır ve o kapanınca
 * (bileşen sökülünce) önceki örneğe döner; bu yüzden modal açıkken toast modalın önünde görünür.
 */
const ModalToast = ({ compensate = 0 }: ModalToastProps) => {
  const insets = useSafeAreaInsets();
  // Modal kapanınca içindeki <Toast> da sökülür; hâlâ gösterilmesi gereken toast kök toast'ta sürer
  // (ör. rapor gönderilince modal kapanırken çıkan "Başarılı" mesajı kaybolmasın).
  React.useEffect(
    () => () => {
      const active = getActiveToast();
      if (!active) return;
      const remaining = active.duration - (Date.now() - active.at);
      if (remaining > 400) {
        Toast.show({ ...active.params, visibilityTime: remaining });
      }
    },
    [],
  );
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: -compensate,
        left: -compensate,
        right: -compensate,
        zIndex: 9999,
      }}
    >
      <Toast config={toastConfig} topOffset={insets.top + 8 + compensate} />
    </View>
  );
};

export default ModalToast;
