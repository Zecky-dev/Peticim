import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { Button, Icon, Input, Picker } from '@components';
import ModalToast from '@components/ModalToast';
import colors from '@utils/colors';
import { REPORT_REASONS, REPORT_TEXT_MAX } from '../../constants';
import type { useReportListing } from '../../hooks/useReportListing';
import styles from '../../AdoptionDetails.style';
import { navigationBarTranslucentProps } from '@utils/modalProps';

type ReportModalProps = {
  state: ReturnType<typeof useReportListing>;
};

const REASON_ITEMS = REPORT_REASONS.map(reason => ({ label: reason, value: reason }));

/** İlanı raporlama penceresi: neden, açıklama ve isteğe bağlı görsel. */
const ReportModal = ({ state }: ReportModalProps) => (
  <Modal
    isVisible={state.visible}
    style={styles.reportModalContainer}
    avoidKeyboard
    useNativeDriver
    useNativeDriverForBackdrop
    statusBarTranslucent
    {...navigationBarTranslucentProps}
    hideModalContentWhileAnimating
    backdropTransitionOutTiming={0}
    animationOutTiming={220}
    onModalHide={state.handleHidden}
    onBackButtonPress={state.close}
    onBackdropPress={state.close}
  >
    <View style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportHeaderIcon}>
          <Icon name="flag-outline" type="ion" size={24} color={colors.error} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.reportTitle}>İlanı Raporla</Text>
          <Text style={styles.reportSubtitle}>
            Bu ilanda bir kural ihlali veya sorun olduğunu düşünüyorsanız lütfen
            bize bildirin.
          </Text>
        </View>
        <TouchableOpacity hitSlop={12} onPress={state.close}>
          <Icon name="close" size={22} color={colors.iconMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.reportBody}>
        <Text style={styles.reportLabel}>
          Rapor Nedeni <Text style={styles.required}>*</Text>
        </Text>
        <Picker
          variant="pill"
          hideLabel
          label="Neden"
          items={REASON_ITEMS}
          value={state.report.selectedReason || null}
          onSelect={item => state.setReason(item.value)}
        />
        <View style={styles.reportLabelRow}>
          <Text style={styles.reportLabel}>
            Açıklama <Text style={styles.required}>*</Text>
          </Text>
          <Text style={styles.counter}>
            {state.report.reasonText.length}/{REPORT_TEXT_MAX}
          </Text>
        </View>
        <Input
          onChangeText={state.setReasonText}
          value={state.report.reasonText}
          placeholder="Lütfen karşılaştığınız sorunu detaylıca açıklayınız..."
          multiline
          maxLength={REPORT_TEXT_MAX}
          customStyles={{ input: { height: 100, textAlignVertical: 'top' } }}
        />

        <Text style={[styles.reportLabel, { marginTop: 6 }]}>
          Ekran Görüntüsü veya Görsel
        </Text>
        {state.image ? (
          <View style={styles.reportImageWrap}>
            <Image source={{ uri: state.image.uri }} style={styles.reportImage} />
            <TouchableOpacity
              hitSlop={8}
              style={styles.reportImageRemove}
              onPress={state.removeImage}
            >
              <Icon name="close" size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.reportUpload}
            onPress={state.pickImage}
          >
            <View style={styles.reportUploadIcon}>
              <Icon name="image-plus" size={22} color={colors.primaryStrong} />
            </View>
            <Text style={styles.reportUploadText}>
              Fotoğraf veya kanıt yüklemek için dokunun
            </Text>
            <Text style={styles.reportUploadHint}>PNG, JPG</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.reportFooter}>
        <Button
          label="Vazgeç"
          backgroundColor={colors.white}
          labelColor={colors.textPrimary}
          shape="pill"
          disabled={state.sending}
          additionalStyles={{ container: styles.reportCancel }}
          onPress={state.close}
        />
        <Button
          label="Raporu Gönder"
          shape="pill"
          backgroundColor={colors.primaryLight}
          additionalStyles={{ container: styles.reportSend }}
          loading={state.sending}
          icon={<Icon name="send" size={18} color={colors.white} />}
          onPress={state.send}
        />
      </View>
    </View>
    <ModalToast compensate={16} />
  </Modal>
);

export default ReportModal;
