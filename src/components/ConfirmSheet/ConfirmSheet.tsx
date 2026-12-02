import React, { useRef } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { useBottomInset } from '@hooks/useBottomInset';
import Icon from '@components/Icon';
import Button from '@components/Button';
import colors from '@utils/colors';
import ModalToast from '@components/ModalToast';
import styles from './ConfirmSheet.style';
import { navigationBarTranslucentProps } from '@utils/modalProps';

type ConfirmSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Sayfa tamamen kapandıktan sonra çağrılır; böylece işlem sırasında loading/başka modal güvenle açılır. */
  onConfirm: () => void;
  title: string;
  message: string;
  /** Üstteki yuvarlak içindeki ikon (material-community adı). */
  icon: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Onay butonunun rengi (varsayılan: kırmızı). */
  tone?: 'danger' | 'success' | 'primary';
  confirmIcon?: string;
};

const TONES = {
  danger: { solid: '#DC2626', soft: colors.errorSoft },
  success: { solid: colors.success, soft: colors.successSoft },
  primary: { solid: colors.primaryLight, soft: colors.primarySoft },
};

/** Ortalanmış ikon, başlık, açıklama ve iki butonlu alt onay sayfası. */
const ConfirmSheet = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  icon,
  confirmLabel,
  cancelLabel = 'Vazgeç',
  tone = 'danger',
  confirmIcon,
}: ConfirmSheetProps) => {
  const bottomInset = useBottomInset(16);
  const { solid, soft } = TONES[tone];
  const confirmPending = useRef(false);

  // İki modal aynı anda geçiş yaparsa sonraki (ör. loading) açılmaz: onay, sayfa tam kapanınca çalıştırılır.
  const handleConfirm = () => {
    if (confirmPending.current) return;
    confirmPending.current = true;
    onClose();
  };

  const runPendingConfirm = () => {
    if (!confirmPending.current) return;
    confirmPending.current = false;
    onConfirm();
  };

  // onModalHide iOS'ta yerel kapanıştan önce tetiklenir; orada onDismiss beklenir.
  const isIos = Platform.OS === 'ios';

  return (
    <Modal
      isVisible={visible}
      onModalHide={isIos ? undefined : runPendingConfirm}
      onDismiss={isIos ? runPendingConfirm : undefined}
      style={styles.modal}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.5}
      // Yerel sürücü: animasyon JS iş parçacığından bağımsız çalışır (Android'de akıcı açılış).
      useNativeDriver
      useNativeDriverForBackdrop
      hideModalContentWhileAnimating
      statusBarTranslucent
      {...navigationBarTranslucentProps}
    >
      <View style={[styles.sheet, { paddingBottom: bottomInset + 8 }]}>
        <View style={styles.grabber} />
        <TouchableOpacity hitSlop={12} onPress={onClose} style={styles.close}>
          <Icon name="close" size={18} color={colors.iconMuted} />
        </TouchableOpacity>
        <View style={[styles.iconCircle, { backgroundColor: soft }]}>
          <Icon name={icon} size={30} color={solid} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        <Button
          label={confirmLabel}
          shape="pill"
          backgroundColor={solid}
          additionalStyles={{ container: styles.confirm }}
          icon={
            confirmIcon ? <Icon name={confirmIcon} size={20} color={colors.white} /> : undefined
          }
          onPress={handleConfirm}
        />
        <Button
          label={cancelLabel}
          backgroundColor={colors.inputBackground}
          labelColor={colors.textPrimary}
          additionalStyles={{ container: styles.cancel }}
          onPress={onClose}
        />
      </View>
      <ModalToast />
    </Modal>
  );
};

export default ConfirmSheet;
