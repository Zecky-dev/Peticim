import React from 'react';
import { Alert, Linking } from 'react-native';
import MarkdownDisplay, { MarkdownIt } from 'react-native-markdown-display';
import styles from './Markdown.style';

type MarkdownProps = {
  source: string;
  /** İlk seviye başlığı (# ...) gizler; başlık başka bir yerde gösteriliyorsa kullanılır. */
  hideTitle?: boolean;
  /** Dış adres olmayan (ör. "baska-belge.md") bağlantılara dokunulduğunda çağrılır. */
  onInternalLink?: (href: string) => void;
};

// linkify: metin içindeki çıplak e-posta ve adresler de bağlantıya dönüşür.
const markdownIt = MarkdownIt({ linkify: true, typographer: false });

const EXTERNAL = /^(https?:|mailto:|tel:)/i;

/** Markdown içeriğini uygulamanın tipografisiyle gösterir; bağlantılar, e-posta ve telefonlar tıklanabilir. */
const Markdown = ({ source, hideTitle, onInternalLink }: MarkdownProps) => {
  const handleLinkPress = (url: string) => {
    if (EXTERNAL.test(url)) {
      Linking.openURL(url).catch(() => {
        const target = url.replace(/^(mailto:|tel:)/i, '');
        Alert.alert('Açılamadı', `Bu bağlantı açılamadı: ${target}`);
      });
    } else {
      onInternalLink?.(url);
    }
    // false: paketin kendi varsayılan açma davranışını devre dışı bırakır.
    return false;
  };

  return (
    <MarkdownDisplay
      style={styles}
      markdownit={markdownIt}
      onLinkPress={handleLinkPress}
      rules={hideTitle ? { heading1: () => null } : undefined}
    >
      {source}
    </MarkdownDisplay>
  );
};

export default Markdown;
