import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Icon } from '@components';
import { isPrivateRelayEmail } from '@utils/basicValidations';
import colors from '@utils/colors';
import styles from './ProfileEmail.style';

type ProfileEmailProps = {
  email?: string | null;
};

/**
 * Profildeki e-posta satırı. Apple "E-postamı gizle" adresi ise "Gizli e-posta"
 * olarak gösterilir; dokununca asıl (yönlendirme) adresi açılır/kapanır.
 */
const ProfileEmail = ({ email }: ProfileEmailProps) => {
  const [revealed, setRevealed] = useState(false);

  if (!email) return null;

  if (!isPrivateRelayEmail(email)) {
    return <Text style={styles.email}>{email}</Text>;
  }

  return (
    <TouchableOpacity
      style={styles.hiddenRow}
      activeOpacity={0.7}
      onPress={() => setRevealed(prev => !prev)}
      accessibilityRole="button"
      accessibilityLabel={
        revealed ? 'Gizli e-postayı gizle' : 'Gizli e-postayı göster'
      }
    >
      <Icon
        name={revealed ? 'eye' : 'eye-off'}
        type="feather"
        size={16}
        color={colors.black_50}
      />
      <Text style={styles.email}>
        {revealed ? email : 'Gizli e-posta'}
      </Text>
    </TouchableOpacity>
  );
};

export default ProfileEmail;
