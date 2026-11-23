import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@components';
import colors from '@utils/colors';
import { reportError } from '@utils/errors';
import styles from './UpdateModal.style';

interface UpdateModalProps {
  isRequired: boolean;
  currentVersion: string;
  latestVersion: string;
  onDismiss?: () => void;
}

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.zeckydev.peticim';

export const UpdateModal: React.FC<UpdateModalProps> = ({
  isRequired,
  currentVersion,
  latestVersion,
  onDismiss,
}) => {

  const getDescription = () =>
    isRequired
      ? 'Uygulamayı kullanmaya devam etmek için lütfen güncelleyin. Bu, önemli bir güncelleme ve gereklidir.'
      : 'Uygulamayı geliştirilmiş özellikleriyle daha iyi bir deneyim için güncelleyin.';
  const getInfoText = () => (isRequired ? 'Bu sürüm için güncelleme zorunludur' : 'Yeni özellikleri kullanmak için güncelleyin');

  const handleUpdatePress = async () => {
    await Linking.openURL(PLAY_STORE_URL).catch(error =>
      reportError(error, 'UpdateModal.openStore'),
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Icon
            name={isRequired ? 'alert-circle' : 'download'}
            type="ion"
            size={80}
            color={isRequired ? colors.error : colors.primary}
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>
          {isRequired ? 'Zorunlu Güncelleme' : 'Yeni Güncelleme Mevcut'}
        </Text>

        {/* Description */}
        <Text style={styles.description}>{getDescription()}</Text>

        {/* Version Info */}
        <View style={styles.versionBox}>
          <View style={styles.versionRow}>
            <Text style={styles.versionLabel}>Mevcut Sürüm:</Text>
            <Text style={styles.versionValue}>v{currentVersion}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.versionRow}>
            <Text style={styles.versionLabel}>Yeni Sürüm:</Text>
            <Text style={styles.versionValue}>v{latestVersion}</Text>
          </View>
        </View>

        {/* Info Box */}
        <View style={[styles.infoBox, isRequired ? styles.infoBoxError : styles.infoBoxInfo]}>
          <Icon
            name={isRequired ? 'warning' : 'information-circle'}
            type="ion"
            size={20}
            color={isRequired ? colors.error : colors.primary}
          />
          <Text style={[styles.infoText, { color: isRequired ? colors.error : colors.primary }]}>
            {getInfoText()}
          </Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        {!isRequired && (
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={onDismiss}
            activeOpacity={0.7}
          >
            <Text style={styles.dismissButtonText}>Şimdi Değil</Text>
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
            name="download-outline"
            type="ion"
            size={24}
            color={colors.white}
          />
          <Text style={styles.updateButtonText}>
            Güncellemeleri İndir
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default UpdateModal;
