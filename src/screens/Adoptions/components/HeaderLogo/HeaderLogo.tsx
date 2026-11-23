import React from 'react';
import { View, Text, Image } from 'react-native';

import styles from './HeaderLogo.style';

/** Üst başlık markası: logo, "Peticim" ve küçük açıklama satırı. */
const HeaderLogo = () => {
  return (
    <View style={styles.container}>
      <Image source={require('@assets/images/logo_icon.png')} style={styles.logo} />
      <View>
        <Text style={styles.title}>Peticim</Text>
        <Text style={styles.tagline}>Sıcak bir yuva, ömürlük bir dostluk</Text>
      </View>
    </View>
  );
};

export default HeaderLogo;
