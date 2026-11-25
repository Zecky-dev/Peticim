import React, { useContext, useEffect, useRef } from 'react';
import { View } from 'react-native';
import { ScrollErrorContext, ScrollSectionContext } from './scrollErrorContext';

/**
 * Bir hata mesajını sarar ve içinde bulunduğu `KeyboardAwareScrollView`'a kaydeder; böylece form gönderilirken
 * (ör. "Devam Et") ilk hataya kaydırılabilir. İçinde bulunduğu `ScrollSection` varsa kaydırma o bölümün başına yapılır. Yalnızca hata görünürken bağlanır (koşullu render edilmelidir).
 */
const ErrorAnchor = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<View>(null);
  const registry = useContext(ScrollErrorContext);
  const section = useContext(ScrollSectionContext);

  useEffect(() => registry?.register({ node: ref, section }), [registry, section]);

  // collapsable={false}: Android'de görünümün ölçülebilmesi için düzleştirilmemeli.
  return (
    <View ref={ref} collapsable={false}>
      {children}
    </View>
  );
};

export default ErrorAnchor;
