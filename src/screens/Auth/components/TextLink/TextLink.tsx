import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Icon from '@components/Icon';
import colors from '@utils/colors';
import styles from './TextLink.style';

type TextLinkProps = {
  /** Bağlantıdan önceki düz metin. */
  text: string;
  linkLabel: string;
  onPress: () => void;
  /** Bağlantının sonunda ">" işareti göster. */
  chevron?: boolean;
};

/** "Hesabın yok mu? Kayıt Ol" gibi, düz metin + dokunulabilir bağlantı satırı. */
const TextLink = ({ text, linkLabel, onPress, chevron }: TextLinkProps) => (
  <View style={styles.container}>
    <Text style={styles.text}>{text}</Text>
    <TouchableOpacity onPress={onPress} style={styles.linkRow} hitSlop={8}>
      <Text style={styles.link}>{linkLabel}</Text>
      {chevron && (
        <Icon name="chevron-right" type="feather" size={16} color={colors.primaryStrong} />
      )}
    </TouchableOpacity>
  </View>
);

export default TextLink;
