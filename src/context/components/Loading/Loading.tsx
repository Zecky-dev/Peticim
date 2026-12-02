import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import Modal from 'react-native-modal';
import styles from './Loading.style';
import colors from '@utils/colors';
import { navigationBarTranslucentProps } from '@utils/modalProps';

type LoadingProps = {
  isVisible: boolean;
};

/** İşlem sürerken ortada küçük bir kart gösterir (tüm ekranı kaplayan koyu perde yok). */
const Loading = ({ isVisible }: LoadingProps) => {
  return (
    <Modal
      isVisible={isVisible}
      style={styles.modalContainer}
      backdropOpacity={0.12}
      animationIn="fadeIn"
      animationOut="fadeOut"
      animationInTiming={150}
      animationOutTiming={150}
      useNativeDriver
      useNativeDriverForBackdrop
      statusBarTranslucent
      {...navigationBarTranslucentProps}
    >
      <View style={styles.card}>
        <ActivityIndicator size="small" color={colors.primaryLight} />
      </View>
    </Modal>
  );
};

export default Loading;
