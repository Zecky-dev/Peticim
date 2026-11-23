import type { Asset } from 'react-native-image-picker';

/**
 * Seçilen görselleri multipart isteğine `files` alanı olarak ekler.
 * React Native, FormData'ya `{ uri, type, name }` nesnesi kabul eder; TypeScript'in DOM `Blob` tipi
 * bunu tanımadığı için tek noktada dönüştürülür.
 */
export const appendImageFiles = (form: FormData, images: Asset[]) => {
  images.forEach((image, index) => {
    form.append('files', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name: image.fileName || `photo_${index}.jpg`,
    } as unknown as Blob);
  });
};
