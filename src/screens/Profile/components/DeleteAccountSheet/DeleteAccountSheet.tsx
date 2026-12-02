import React, { useRef, useState } from 'react';
import { Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { Button, Icon } from '@components';
import ModalToast from '@components/ModalToast';
import { useBottomInset } from '@hooks/useBottomInset';
import type { SignInProvider } from '@services/authService';
import colors from '@utils/colors';
import styles from './DeleteAccountSheet.style';
import { navigationBarTranslucentProps } from '@utils/modalProps';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Sayfa tamamen kapandıktan sonra çağrılır (Google/Apple penceresi iOS'ta açık modalla çakışmasın). */
  onConfirm: (password?: string) => void;
  provider: SignInProvider | null;
};

const ITEMS = [
  'Profiliniz ve tüm kişisel bilgileriniz',
  'Yayınladığınız tüm ilanlar ve fotoğrafları',
  'Yazdığınız ilan raporları',
];

/** Hesabı kalıcı silmeden önce sonuçları gösterir ve kimlik doğrulamayı başlatır. */
const DeleteAccountSheet = ({ visible, onClose, onConfirm, provider }: Props) => {
  const bottomInset = useBottomInset(16);
  const [password, setPassword] = useState('');
  const pending = useRef(false);
  const needsPassword = provider === 'password';
  const canSubmit = !needsPassword || password.length > 0;

  const handleConfirm = () => {
    if (!canSubmit || pending.current) return;
    pending.current = true;
    onClose();
  };

  const runPending = () => {
    if (!pending.current) return;
    pending.current = false;
    const value = password;
    setPassword('');
    onConfirm(needsPassword ? value : undefined);
  };

  const handleClose = () => {
    setPassword('');
    onClose();
  };

  const isIos = Platform.OS === 'ios';

  return (
    <Modal
      isVisible={visible}
      onModalHide={isIos ? undefined : runPending}
      onDismiss={isIos ? runPending : undefined}
      style={styles.modal}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      backdropOpacity={0.5}
      avoidKeyboard
      hideModalContentWhileAnimating
      statusBarTranslucent
      {...navigationBarTranslucentProps}
    >
      <View style={[styles.sheet, { paddingBottom: bottomInset + 8 }]}>
        <View style={styles.grabber} />
        <TouchableOpacity hitSlop={12} onPress={handleClose} style={styles.close}>
          <Icon name="close" size={18} color={colors.iconMuted} />
        </TouchableOpacity>
        <View style={styles.iconCircle}>
          <Icon name="delete-forever-outline" size={32} color="#DC2626" />
        </View>
        <Text style={styles.title}>Hesabınızı Silmek İstiyor Musunuz?</Text>
        <Text style={styles.message}>
          Bu işlem geri alınamaz. Aşağıdakiler kalıcı olarak silinir:
        </Text>
        <View style={styles.list}>
          {ITEMS.map(item => (
            <Text key={item} style={styles.listItem}>
              • {item}
            </Text>
          ))}
        </View>
        {needsPassword ? (
          <TextInput
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            placeholder="Onaylamak için şifrenizi girin"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
          />
        ) : (
          <Text style={styles.message}>
            Devam ettiğinizde kimliğinizi doğrulamanız istenecek.
          </Text>
        )}
        <Button
          label="Hesabımı Kalıcı Olarak Sil"
          shape="pill"
          backgroundColor={canSubmit ? '#DC2626' : '#F1B4B0'}
          additionalStyles={{ container: styles.confirm }}
          icon={<Icon name="delete-forever-outline" size={20} color={colors.white} />}
          onPress={handleConfirm}
        />
        <Button
          label="Vazgeç"
          backgroundColor={colors.inputBackground}
          labelColor={colors.textPrimary}
          additionalStyles={{ container: styles.cancel }}
          onPress={handleClose}
        />
      </View>
      <ModalToast />
    </Modal>
  );
};

export default DeleteAccountSheet;
