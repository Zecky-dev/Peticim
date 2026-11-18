import React, { useEffect, useState } from 'react';
import AppModal from '@components/AppModal';
import Button from '@components/Button';
import colors from '@utils/colors';
import { privacyMarkdown, termsMarkdown } from '@constants/legalDocuments';
import Markdown from '@components/Markdown';

export type LegalDocType = 'terms' | 'privacy';

const DOCS = {
  terms: {
    title: 'Kullanım Koşulları',
    icon: 'file-document-outline',
    source: termsMarkdown,
  },
  privacy: {
    title: 'Gizlilik Politikası',
    icon: 'shield-lock-outline',
    source: privacyMarkdown,
  },
} as const;

type Props = {
  visible: boolean;
  type: LegalDocType;
  onClose: () => void;
};

const LegalModal = ({ visible, type, onClose }: Props) => {
  const [current, setCurrent] = useState<LegalDocType>(type);
  useEffect(() => setCurrent(type), [type]);

  const doc = DOCS[current];
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={doc.title}
      icon={doc.icon}
      scrollResetKey={current}
      footer={
        <Button
          label="Okudum, Kapat"
          shape="pill"
          backgroundColor={colors.primaryStrong}
          onPress={onClose}
        />
      }
    >
      <Markdown
        source={doc.source}
        hideTitle
        onInternalLink={href => {
          if (href.includes('gizlilik-politikasi')) setCurrent('privacy');
          else if (href.includes('kullanim-kosullari')) setCurrent('terms');
        }}
      />
    </AppModal>
  );
};

export default LegalModal;
