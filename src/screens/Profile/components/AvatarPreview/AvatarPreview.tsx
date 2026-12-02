import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Button, Icon } from '@components';
import colors from '@utils/colors';
import styles from './AvatarPreview.style';

/** Arka plandaki fotoğrafın bulanıklığı (yüksek değer daha bulanık). */
const BLUR_RADIUS = 18;

type AvatarPreviewProps = {
  visible: boolean;
  /** Fotoğraf adresi; yoksa varsayılan avatar gösterilir. */
  uri: string | null;
  name?: string;
  onClose: () => void;
  /** "Fotoğrafı Değiştir"e basılınca, önizleme tamamen kapandıktan sonra çağrılır. */
  onChangePress: () => void;
};

/** Profil fotoğrafının büyütülmüş önizlemesi (Instagram'daki gibi): dairesel, bulanık fotoğraf arka planı, yumuşak açılış. */
const AvatarPreview = ({
  visible,
  uri,
  name,
  onClose,
  onChangePress,
}: AvatarPreviewProps) => {
  const scale = useRef(new Animated.Value(0.7)).current;
  const pendingChange = useRef(false);
  const source = uri ? { uri } : require('@assets/images/avatar_default.png');

  useEffect(() => {
    if (!visible) return;
    scale.setValue(0.7);
    Animated.spring(scale, {
      toValue: 1,
      friction: 7,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [visible, scale]);

  const runPendingChange = () => {
    if (!pendingChange.current) return;
    pendingChange.current = false;
    onChangePress();
  };

  // iOS, kapanmakta olan bir modalın üstünde yenisini açamaz: değiştirme, kapanış bitince (onDismiss) başlar.
  const handleChange = () => {
    pendingChange.current = true;
    onClose();
    if (Platform.OS !== 'ios') runPendingChange();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onDismiss={Platform.OS === 'ios' ? runPendingChange : undefined}
    >
      <View style={styles.root}>
        <Image
          source={source}
          style={styles.blurredImage}
          resizeMode="cover"
          blurRadius={BLUR_RADIUS}
        />
        <View style={styles.scrim} />
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel="Önizlemeyi kapat"
        >
          <Animated.View style={[styles.ring, { transform: [{ scale }] }]}>
            <Image source={source} style={styles.image} resizeMode="cover" />
          </Animated.View>
          {!!name && <Text style={styles.name}>{name}</Text>}
          <View style={styles.actions}>
            <Button
              label="Fotoğrafı Değiştir"
              shape="pill"
              additionalStyles={{ container: styles.change }}
              icon={
                <Icon name="camera-outline" size={20} color={colors.white} />
              }
              onPress={handleChange}
            />
            <Text style={styles.closeText} onPress={onClose}>
              Kapat
            </Text>
          </View>
        </Pressable>
      </View>
    </Modal>
  );
};

export default AvatarPreview;
