import React from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Button,
  Icon,
  KeyboardAvoidingScreen,
  KeyboardAwareScrollView,
  OptionSheet,
  ScreenHeader,
  ScrollSection,
} from '@components';
import { useBottomInset } from '@hooks/useBottomInset';
import colors from '@utils/colors';
import type { FeedbackCategory } from '@services/feedbackService';
import { MAX_FEEDBACK_PHOTOS, MAX_MESSAGE_LENGTH, useFeedback } from './hooks/useFeedback';
import styles from './Feedback.style';

// Her tür kendi renginde: hata kırmızı, öneri amber, diğer mavi.
const CATEGORIES: {
  key: FeedbackCategory;
  label: string;
  icon: string;
  solid: string;
  soft: string;
}[] = [
  { key: 'bug', label: 'Hata', icon: 'bug-outline', solid: '#DC2626', soft: colors.errorSoft },
  { key: 'suggestion', label: 'Öneri', icon: 'lightbulb-on-outline', solid: '#B45309', soft: colors.warningSoft },
  { key: 'other', label: 'Diğer', icon: 'message-text-outline', solid: colors.info, soft: colors.infoSoft },
];

/** Kullanıcının geri bildirim gönderdiği ekran: tür, mesaj ve fotoğraf. Cihaz bilgisi otomatik eklenir. */
const Feedback = () => {
  const bottomInset = useBottomInset(16);
  const f = useFeedback();

  return (
    <View style={styles.container}>
      <ScreenHeader title="Geri Bildirim" />
      <KeyboardAvoidingScreen>
        <KeyboardAwareScrollView
          style={styles.flex}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <ScrollSection style={styles.card}>
            <Text style={styles.label}>Geri bildirim türü</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map(c => {
                const active = f.category === c.key;
                return (
                  <TouchableOpacity
                    key={c.key}
                    activeOpacity={0.8}
                    style={[
                      styles.chip,
                      active && { backgroundColor: c.soft, borderColor: c.solid },
                    ]}
                    onPress={() => f.setCategory(c.key)}
                  >
                    <Icon name={c.icon} size={18} color={c.solid} />
                    <Text style={[styles.chipText, active && { color: c.solid }]}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollSection>

          <ScrollSection style={styles.card}>
            <Text style={styles.label}>Mesajınız</Text>
            <TextInput
              style={styles.messageInput}
              value={f.message}
              onChangeText={f.setMessage}
              placeholder="Yaşadığınız sorunu veya önerinizi yazın..."
              placeholderTextColor={colors.placeholder}
              multiline
              maxLength={MAX_MESSAGE_LENGTH}
            />
            <Text style={styles.counter}>
              {f.message.length}/{MAX_MESSAGE_LENGTH}
            </Text>
          </ScrollSection>

          <ScrollSection style={styles.card}>
            <Text style={styles.label}>Fotoğraf (isteğe bağlı)</Text>
            <View style={styles.photoRow}>
              {f.photos.map((photo, index) => (
                <View key={photo.uri ?? index} style={styles.photoBox}>
                  <Image source={{ uri: photo.uri }} style={styles.photo} />
                  <TouchableOpacity
                    hitSlop={8}
                    style={styles.removeBadge}
                    onPress={() => f.removePhoto(index)}
                    accessibilityLabel="Fotoğrafı kaldır"
                  >
                    <Icon name="close" size={14} color={colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
              {f.remaining > 0 && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.addPhoto}
                  onPress={f.openSourceSheet}
                >
                  <Icon name="camera-plus-outline" size={24} color={colors.primaryStrong} />
                  <Text style={styles.addPhotoText}>
                    Ekle ({f.photos.length}/{MAX_FEEDBACK_PHOTOS})
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.hint}>
              Sorunun ekran görüntüsünü eklemek, çözmemizi kolaylaştırır. Cihaz modeli, işletim sistemi ve uygulama
              sürümü sorunu bulabilmemiz için otomatik olarak iletilir.
            </Text>
          </ScrollSection>
        </KeyboardAwareScrollView>

        <View style={[styles.footer, { paddingBottom: bottomInset }]}>
          <Button
            label="Gönder"
            shape="pill"
            disabled={!f.canSend}
            icon={<Icon name="send" size={20} color={colors.white} />}
            onPress={f.send}
          />
        </View>
      </KeyboardAvoidingScreen>

      <OptionSheet
        visible={f.sourceSheetVisible}
        onClose={f.closeSourceSheet}
        title="Fotoğraf Ekle"
        icon="camera-outline"
        options={[
          {
            key: 'camera',
            icon: 'camera-outline',
            label: 'Fotoğraf Çek',
            sub: 'Kamera ile yeni fotoğraf çek',
            onPress: () => f.pick('camera'),
          },
          {
            key: 'gallery',
            icon: 'image-multiple-outline',
            label: 'Galeriden Seç',
            sub: 'Cihazınızdaki fotoğraflardan seçin',
            onPress: () => f.pick('gallery'),
          },
        ]}
      />
    </View>
  );
};

export default Feedback;
