import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import Modal from 'react-native-modal';
import { Icon } from '@components';
import colors from '@utils/colors';
import styles from './UpdateBannerModal.style.ts';

interface UpdateBannerModalProps {
  isVisible: boolean;
  isRequired: boolean;
  currentVersion: string;
  latestVersion: string;
  onDismiss?: () => void;
}

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.zeckydev.peticim';

export const UpdateBannerModal: React.FC<UpdateBannerModalProps> = ({
  isVisible,
  isRequired,
  currentVersion,
  latestVersion,
  onDismiss,
}) => {
  React.useEffect(() => {
    if (isVisible) {
      console.log('🌘 [MODAL] Modal displayed:');
      console.log(`  Current: ${currentVersion}`);
      console.log(`  Latest: ${latestVersion}`);
      console.log(`  Is Required: ${isRequired}`);
    }
  }, [isVisible, currentVersion, latestVersion, isRequired]);

  const handleUpdatePress = async () => {
    try {
      await Linking.openURL(PLAY_STORE_URL);
    } catch (error) {
      console.error('Failed to open Play Store:', error);
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      backdropOpacity={0.7}
      onBackdropPress={!isRequired ? onDismiss : undefined}
      onBackButtonPress={!isRequired ? onDismiss : undefined}
      useNativeDriver={true}
      animationIn="slideInUp"
      animationOut="slideOutDown"
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            {isRequired ? (
              <Icon
                name="alert-circle-outline"
                type="ion"
                size={60}
                color={colors.error}
              />
            ) : (
              <Icon
                name="download-outline"
                type="ion"
                size={60}
                color={colors.primary}
              />
            )}
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isRequired ? 'Güncelleme Gerekli' : 'Yeni Güncelleme Mevcut'}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {isRequired
              ? `Uygulamayı kullanmaya devam etmek için lütfen güncelleyin.\n\nMevcut: v${currentVersion}\nGerekli: v${latestVersion}`
              : `Uygulamanızı en son sürüme güncellemek istiyorsunuz.\n\nMevcut: v${currentVersion}\nYeni: v${latestVersion}`}
          </Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            {!isRequired && (
              <TouchableOpacity
                style={styles.dismissButton}
                onPress={onDismiss}
                activeOpacity={0.7}
              >
                <Text style={styles.dismissButtonText}>Sonra</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.updateButton,
                isRequired && styles.updateButtonFullWidth,
              ]}
              onPress={handleUpdatePress}
              activeOpacity={0.7}
            >
              <Icon
                name="logo-google-play"
                type="ion"
                size={18}
                color={colors.white}
              />
              <Text style={styles.updateButtonText}>
                {isRequired ? 'Güncellemelere Git' : 'Şimdi Güncelle'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default UpdateBannerModal;
