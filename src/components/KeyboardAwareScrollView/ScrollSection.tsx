import React, { useContext, useRef } from 'react';
import { View, ViewProps } from 'react-native';
import { ScrollSectionContext } from './scrollErrorContext';

/**
 * Bir "bölüm" (kart, form alanı) işaretler. İçindeki bir hata gösterildiğinde ve form gönderildiğinde kaydırma,
 * hatanın kendisine değil bölümün başına yapılır; böylece başlık ve alan da görünür. İç içe bölümlerde en dıştaki
 * (kart) geçerlidir.
 */
const ScrollSection = ({ children, ...props }: ViewProps) => {
  const ownRef = useRef<View>(null);
  const parent = useContext(ScrollSectionContext);

  return (
    <ScrollSectionContext.Provider value={parent ?? ownRef}>
      {/* collapsable={false}: Android'de görünümün ölçülebilmesi için düzleştirilmemeli. */}
      <View ref={ownRef} collapsable={false} {...props}>
        {children}
      </View>
    </ScrollSectionContext.Provider>
  );
};

export default ScrollSection;
