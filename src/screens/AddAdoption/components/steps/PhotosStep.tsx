import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@components';
import colors from '@utils/colors';
import PhotoGrid from '../PhotoGrid';
import TipsCard from '../TipsCard';
import { MAX_PHOTOS } from '../../constants';
import type { usePhotos } from '../../hooks/usePhotos';
import type { StepProps } from '../../types';
import styles from '../../AddAdoption.style';

type PhotosStepProps = StepProps & {
  photos: ReturnType<typeof usePhotos>;
};

const PHOTO_TIPS = [
  {
    icon: 'white-balance-sunny',
    text: 'Doğal ışıkta, net ve aydınlık fotoğraflar çekin.',
  },
  { icon: 'emoticon-happy-outline', text: 'Hayvanın yüzü ve tüm vücudu görünsün.' },
  {
    icon: 'image-multiple-outline',
    text: 'Farklı açılardan 2-3 fotoğraf eklemek ilgiyi artırır.',
  },
];

/** 2. adım: fotoğraf ekleme, sıralama ve kapak seçimi. */
const PhotosStep = ({ form, error, photos }: PhotosStepProps) => {
  const count = form.values.photos.length;
  return (
    <>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Icon name="image-multiple-outline" size={22} color={colors.primaryStrong} />
          </View>
          <Text style={styles.cardTitle}>Fotoğraflar</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {count}/{MAX_PHOTOS} Yüklendi
            </Text>
          </View>
        </View>

        {count > 0 ? (
          <PhotoGrid
            photos={form.values.photos}
            onReorder={photos.reorder}
            onRemove={photos.remove}
            onPressPhoto={photos.makeCover}
            onDragStateChange={dragging => photos.setScrollEnabled(!dragging)}
          />
        ) : (
          <TouchableOpacity
            onPress={photos.openSourceSheet}
            style={styles.bigUpload}
            activeOpacity={0.7}
          >
            <View style={styles.bigUploadIcon}>
              <Icon name="image-plus" size={34} color={colors.primaryStrong} />
            </View>
            <Text style={styles.bigUploadTitle}>Fotoğraf Ekle</Text>
            <Text style={styles.bigUploadSub}>
              Kameradan çekin veya galeriden en fazla {MAX_PHOTOS} fotoğraf seçin
            </Text>
          </TouchableOpacity>
        )}

        {count > 0 && count < MAX_PHOTOS && (
          <TouchableOpacity
            onPress={photos.openSourceSheet}
            style={styles.addPhotoButton}
            activeOpacity={0.7}
          >
            <Icon name="image-plus" size={22} color={colors.primaryLight} />
            <Text style={styles.addPhotoText}>Yeni Fotoğraf Ekle</Text>
          </TouchableOpacity>
        )}
        {!!error('photos') && <Text style={styles.errorText}>{error('photos')}</Text>}

        {count > 0 && (
          <View style={styles.infoNote}>
            <Icon name="information-outline" size={22} color={colors.info} />
            <Text style={styles.infoNoteText}>
              İlk fotoğraf vitrinde <Text style={styles.bold}>kapak</Text> olarak
              kullanılır. Sıralamak için fotoğrafı basılı tutup sürükleyin; kapak
              yapmak için dokunun.
            </Text>
          </View>
        )}
      </View>

      {count === 0 && <TipsCard title="İyi Bir İlan İçin" tips={PHOTO_TIPS} />}
    </>
  );
};

export default PhotosStep;
