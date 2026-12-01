import { ImageSourcePropType } from 'react-native';
import type { AnimalCategory } from 'types/animal';

/** Hayvan türü -> kategori fotoğrafı (hızlı filtre, ilan oluşturma). */
export const ANIMAL_IMAGES: Record<string, ImageSourcePropType> = {
  all: require('@assets/images/animal_all.jpg'),
  Kedi: require('@assets/images/animal_cat.jpg'),
  Köpek: require('@assets/images/animal_dog.jpg'),
  Kuş: require('@assets/images/animal_bird.jpg'),
  Balık: require('@assets/images/animal_fish.jpg'),
  Kemirgen: require('@assets/images/animal_rodent.jpg'),
  Sürüngen: require('@assets/images/animal_reptile.jpg'),
  Diğer: require('@assets/images/animal_other.jpg'),
};

/** Kategori görseli: panelde görsel adresi girildiyse o, yoksa türün varsayılan görseli, o da yoksa "Diğer". */
export const getAnimalImage = (
  category: Pick<AnimalCategory, 'name' | 'imageUrl'>,
): ImageSourcePropType =>
  category.imageUrl
    ? { uri: category.imageUrl }
    : ANIMAL_IMAGES[category.name] ?? ANIMAL_IMAGES.Diğer;
