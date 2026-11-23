import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon } from '@components';
import colors from '@utils/colors';
import styles from '../../AdoptionDetails.style';

type ActionBarProps = {
  isOwner: boolean;
  whatsappEnabled: boolean;
  onDelete: () => void;
  onCall: () => void;
  onWhatsapp: () => void;
};

/** Sabit alt eylem çubuğu: sahibi için "İlanı Kaldır", diğerleri için ara / WhatsApp. */
const ActionBar = ({
  isOwner,
  whatsappEnabled,
  onDelete,
  onCall,
  onWhatsapp,
}: ActionBarProps) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {isOwner ? (
        <Button
          label="İlanı Kaldır"
          shape="pill"
          backgroundColor={colors.error}
          icon={<Icon name="trash-can-outline" size={22} color={colors.white} />}
          onPress={onDelete}
        />
      ) : (
        <View style={styles.bottomButtons}>
          <Button
            label="Hemen Ara"
            backgroundColor={colors.primarySoft}
            labelColor={colors.primaryStrong}
            shape="pill"
            additionalStyles={{ container: styles.callButton }}
            icon={<Icon name="phone" size={22} color={colors.primaryStrong} />}
            onPress={onCall}
          />
          {whatsappEnabled && (
            <Button
              label="WhatsApp"
              backgroundColor={colors.success}
              shape="pill"
              additionalStyles={{ container: styles.whatsappButton }}
              icon={<Icon name="logo-whatsapp" type="ion" size={22} color={colors.white} />}
              onPress={onWhatsapp}
            />
          )}
        </View>
      )}
    </View>
  );
};

export default ActionBar;
