import React, { useRef } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import AppModal from '@components/AppModal';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import styles from './OptionSheet.style';

export type SheetOption = {
  key: string;
  /** material-community ikon adı */
  icon: string;
  label: string;
  sub: string;
  onPress: () => void;
};

type OptionSheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** Başlığın yanındaki ikon (material-community adı). */
  icon: string;
  options: SheetOption[];
};

/** Başlık ve dokunulabilir seçenek satırlarından oluşan alt sayfa (fotoğraf kaynağı, harita seçimi vb.). */
const OptionSheet = ({
  visible,
  onClose,
  title,
  icon,
  options,
}: OptionSheetProps) => {
  const pending = useRef<(() => void) | null>(null);

  // Seçenek, sayfa tamamen kapandıktan sonra çalışır: kamera/galeri/harita gibi sistem ekranları,
  // kapanmakta olan modalın üstünde açılırsa uygulama kilitlenebilir.
  const handlePress = (option: SheetOption) => {
    if (pending.current) return;
    pending.current = option.onPress;
    onClose();
  };

  const handleHidden = () => {
    const run = pending.current;
    pending.current = null;
    run?.();
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      onHidden={handleHidden}
      title={title}
      icon={icon}
      height="auto"
      scrollable={false}
    >
      <View style={styles.list}>
        {options.map(option => (
          <TouchableOpacity
            key={option.key}
            activeOpacity={0.8}
            style={styles.option}
            onPress={() => handlePress(option)}
          >
            <View style={styles.iconWrap}>
              <Icon name={option.icon} size={26} color={colors.primaryStrong} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.label}>{option.label}</Text>
              <Text style={styles.sub}>{option.sub}</Text>
            </View>
            <Icon name="chevron-right" size={22} color={colors.iconMuted} />
          </TouchableOpacity>
        ))}
      </View>
    </AppModal>
  );
};

export default OptionSheet;
