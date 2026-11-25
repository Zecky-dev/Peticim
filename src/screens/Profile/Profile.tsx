import React, { useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useTopInset } from '@hooks/useTopInset';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import 'moment/locale/tr';
import { ConfirmSheet, Icon, OptionSheet } from '@components';
import { useAuth } from '@context/AuthContext';
import { sendEmail } from '@services/contactService';
import { requestReviewFromSettings } from '@utils/appReview';
import { getAppVersion } from '@utils/appVersion';
import colors from '@utils/colors';
import type { AppNavigation } from 'types/navigation';
import AvatarPreview from './components/AvatarPreview';
import MenuItem from './components/MenuItem';
import ProfileEmail from './components/ProfileEmail';
import WebViewModal from './components/WebViewModal';
import { useProfilePhoto } from './hooks/useProfilePhoto';
import styles from './Profile.style';

const CONTACT_MAIL = 'peticimapp@gmail.com';
const DONATE_URL = 'https://buymeacoffee.com/zeckydev';

const Profile = () => {
  const { userDetails, logout } = useAuth();
  const topInset = useTopInset();
  const navigation = useNavigation<AppNavigation>();
  const photo = useProfilePhoto();
  const [previewVisible, setPreviewVisible] = useState(false);
  const [donateVisible, setDonateVisible] = useState(false);
  const [donateWebVisible, setDonateWebVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const joined = userDetails?.createdAt?.toDate
    ? moment(userDetails.createdAt.toDate()).format('MMMM YYYY')
    : null;

  return (
    <View style={styles.container}>
      <View style={{ height: topInset, backgroundColor: colors.screenBackground }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.avatarWrap}
          onPress={photo.openSheet}
          // Basılı tutunca (yaklaşık 0,4 sn) büyütülmüş önizleme açılır.
          onLongPress={() => setPreviewVisible(true)}
          delayLongPress={400}
          accessibilityLabel="Profil fotoğrafı"
          accessibilityHint="Değiştirmek için dokunun, büyütmek için basılı tutun"
        >
          <View style={styles.avatarRing}>
            <Image
              source={
                photo.avatarUri
                  ? { uri: photo.avatarUri }
                  : require('@assets/images/avatar_default.png')
              }
              style={styles.avatar}
            />
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            hitSlop={8}
            style={styles.cameraBadge}
            onPress={photo.openSheet}
            accessibilityLabel="Profil fotoğrafını değiştir"
          >
            <Icon name="camera-outline" size={17} color={colors.white} />
          </TouchableOpacity>
        </TouchableOpacity>

        <Text style={styles.nameSurname}>
          {userDetails?.name} {userDetails?.surname}
        </Text>
        <ProfileEmail email={userDetails?.email} />
        {!!joined && (
          <View style={styles.joinPill}>
            <Icon name="paw" size={14} color={colors.primaryStrong} />
            <Text style={styles.joinText}>Kayıt: {joined}</Text>
          </View>
        )}

        <View style={styles.menu}>
          <MenuItem
            icon="format-list-bulleted"
            iconColor={colors.primaryStrong}
            iconBg={colors.primarySoft}
            title="İlanlarım"
            subtitle="Aktif ilanlarınızı görüntüleyin ve yönetin"
            onPress={() => navigation.navigate('MyAdoptionListings')}
          />
          <MenuItem
            icon="account-outline"
            iconColor={colors.primaryStrong}
            iconBg={colors.primarySoft}
            title="Hesap Detaylarım"
            subtitle="Ad, telefon ve konum bilgilerinizi düzenleyin"
            onPress={() => navigation.navigate('AccountDetails')}
          />
          <MenuItem
            icon="email-outline"
            iconColor={colors.info}
            iconBg={colors.infoSoft}
            title="Bize Ulaş"
            subtitle="Görüş ve önerilerinizi iletin"
            onPress={() => sendEmail(CONTACT_MAIL)}
          />
          <MenuItem
            icon="information-outline"
            iconColor={colors.info}
            iconBg={colors.infoSoft}
            title="Uygulama Sürümü"
            subtitle="En güncel kararlı sürüm"
            right={
              <View style={styles.versionBadge}>
                <Text style={styles.versionText}>v{getAppVersion()}</Text>
              </View>
            }
          />
          <MenuItem
            icon="star-outline"
            iconColor="#B45309"
            iconBg={colors.warningSoft}
            title="Uygulamayı Değerlendir"
            subtitle="Görüşün bizim için çok değerli"
            onPress={requestReviewFromSettings}
          />
          <MenuItem
            icon="hand-heart-outline"
            iconColor={colors.female}
            iconBg={colors.femaleSoft}
            title="Destek Ol"
            subtitle="Projeyi ve sahipsiz hayvanları destekleyin"
            onPress={() => setDonateVisible(true)}
          />
          <MenuItem
            icon="logout"
            iconColor="#DC2626"
            iconBg={colors.errorSoft}
            title="Çıkış Yap"
            subtitle="Hesabınızdan güvenle ayrılın"
            titleColor="#B42318"
            chevronColor="#DC2626"
            onPress={() => setLogoutVisible(true)}
          />
        </View>
      </ScrollView>

      <AvatarPreview
        visible={previewVisible}
        uri={photo.avatarUri}
        name={`${userDetails?.name ?? ''} ${userDetails?.surname ?? ''}`.trim()}
        onClose={() => setPreviewVisible(false)}
        onChangePress={photo.openSheet}
      />

      <OptionSheet
        visible={photo.sheetVisible}
        onClose={photo.closeSheet}
        title="Profil Fotoğrafını Değiştir"
        icon="camera-outline"
        options={[
          {
            key: 'camera',
            icon: 'camera-outline',
            label: 'Fotoğraf Çek',
            sub: 'Kamera ile yeni fotoğraf çek',
            onPress: () => photo.pick('camera'),
          },
          {
            key: 'gallery',
            icon: 'image-multiple-outline',
            label: 'Galeriden Seç',
            sub: 'Cihazınızdaki fotoğraflardan seçin',
            onPress: () => photo.pick('gallery'),
          },
        ]}
      />

      <ConfirmSheet
        visible={logoutVisible}
        onClose={() => setLogoutVisible(false)}
        onConfirm={async () => {
          setLogoutVisible(false);
          await logout();
        }}
        icon="logout"
        title="Çıkış Yapmak İstediğinize Emin Misiniz?"
        message="Hesabınızdan çıkış yaptığınızda ilan ekleme ve favorilere erişim gibi özellikleri kullanmak için tekrar giriş yapmanız gerekecektir."
        confirmLabel="Çıkış Yap"
        confirmIcon="logout"
      />

      <ConfirmSheet
        visible={donateVisible}
        onClose={() => setDonateVisible(false)}
        onConfirm={() => {
          // Bağış sayfası uygulamadan çıkmadan, uygulama içi web görünümünde açılır.
          setDonateVisible(false);
          // iOS, bir modal kapanırken ikincisini açamaz: kapanış bitince web görünümünü aç.
          setTimeout(() => setDonateWebVisible(true), 500);
        }}
        icon="heart-outline"
        title="Projeye Destek Ol"
        message="Projeye veya geliştiriciye destek olmak isterseniz mesajınızla birlikte küçük bir bağış yapabilirsiniz."
        confirmLabel="Bağış Yap"
        confirmIcon="heart"
        tone="success"
      />

      <WebViewModal
        visible={donateWebVisible}
        url={DONATE_URL}
        title="Projeye Destek Ol"
        onClose={() => setDonateWebVisible(false)}
      />
    </View>
  );
};

export default Profile;
