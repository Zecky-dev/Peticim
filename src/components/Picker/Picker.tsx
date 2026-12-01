import React, { useState, useMemo } from 'react';
import {
  Text,
  Pressable,
  FlatList,
  TouchableOpacity,
  View,
  TextInput,
  ViewStyle,
  TextStyle,
} from 'react-native';
import AppModal from '@components/AppModal';
import type { PickerItem } from 'types/common';
import styles from './Picker.style';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import Alert from '@components/Alert';
import ScrollSection from '@components/KeyboardAwareScrollView/ScrollSection';


type PickerProps = {
  label: string;
  /** 'pill': açık zeminli, yuvarlak ve ikonlu görünüm. */
  variant?: 'default' | 'pill';
  /** Solda gösterilen ikon (material-community adı); yalnızca 'pill' görünümünde. */
  leftIcon?: string;
  /** Etiketi gizler (alanın üstünde başka bir başlık varsa). */
  hideLabel?: boolean;
  items: PickerItem[];
  value?: string | null;
  error?: string;
  /** Etkin değilken dokunulamaz ve soluk görünür. */
  disabled?: boolean;
  onSelect: (item: PickerItem) => void;
  /** Verilirse seçili öğeye tekrar dokunmak seçimi kaldırır (onSelect yerine bu çağrılır). */
  onDeselect?: () => void;
  additionalStyles?: {
    pickerContainer?: ViewStyle;
    pickerButton?: ViewStyle;
    pickerButtonText?: TextStyle;
    pickerLabel?: TextStyle;
    iconSize?: number;
  };
};

const Picker = ({
  label,
  variant = 'default',
  leftIcon,
  hideLabel = false,
  items,
  value,
  error,
  disabled = false,
  onSelect,
  onDeselect,
  additionalStyles,
}: PickerProps) => {
  const isPill = variant === 'pill';
  const [pickerModalVisible, setPickerModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const selectedItem = items.find(item => item.value === value);

  // Arama metnine göre filtreleme
  const filteredItems = useMemo(() => {
    const lower = searchText.toLowerCase();
    return items.filter(i => i.label.toLowerCase().includes(lower));
  }, [searchText, items]);

  return (
    <>
      <ScrollSection style={styles.pickerButtonContainer}>
        <View style={[styles.pickerContainer, additionalStyles?.pickerContainer]}>
          {!hideLabel && (
            <Text style={[styles.pickerLabel, additionalStyles?.pickerLabel]}>{label}</Text>
          )}
          <Pressable
            disabled={disabled}
            onPress={() => setPickerModalVisible(true)}
            style={[
              disabled && { opacity: 0.45 },
              styles.pickerButton,
              isPill && styles.pillButton,
              additionalStyles?.pickerButton,
            ]}
          >
            {isPill && !!leftIcon && (
              <Icon name={leftIcon} size={22} color={colors.primaryStrong} />
            )}
            <Text
              style={[
                styles.pickerButtonText,
                isPill && styles.pillButtonText,
                additionalStyles?.pickerButtonText,
                !value && { color: colors.black_50 },
              ]}
            >
              {selectedItem
                ? selectedItem.label
                : isPill && !hideLabel
                ? 'Seçiniz'
                : `Lütfen ${label.toLowerCase()} seçiniz..`}
            </Text>
            <Icon
              name="caret-down"
              type="ion"
              color={colors.black_50}
              size={additionalStyles?.iconSize || 18}
            />
          </Pressable>
        </View>
        {error && <Alert withIcon={false} message={error} />}
      </ScrollSection>

      <AppModal
        visible={pickerModalVisible}
        onClose={() => {
          setPickerModalVisible(false);
          setSearchText('');
        }}
        title={label}
        scrollable={false}
        height="72%"
        centerTitle
      >
        <View style={styles.searchContainer}>
          <Icon name="magnify" size={20} color={colors.primaryStrong} />
          <TextInput
            placeholder={`${label} ara...`}
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
            placeholderTextColor={colors.placeholder}
          />
        </View>

        <FlatList
          data={filteredItems}
          keyExtractor={(_, i) => i.toString()}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Sonuç bulunamadı.</Text>
          }
          renderItem={({ item }) => {
            const selected = item.value === value;
            return (
              <TouchableOpacity
                activeOpacity={0.7}
                style={[styles.pickerModalItem, selected && styles.pickerModalItemSelected]}
                onPress={() => {
                  if (selected && onDeselect) onDeselect();
                  else onSelect(item);
                  setPickerModalVisible(false);
                  setSearchText('');
                }}
              >
                <Text
                  style={[
                    styles.pickerModalItemText,
                    selected && styles.pickerModalItemTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
                {selected && (
                  <Icon name="check-circle" size={20} color={colors.primaryLight} />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </AppModal>
    </>
  );
};

export default Picker;
