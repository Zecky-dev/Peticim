import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import { useLoading } from '@context/LoadingContext';
import { showToast } from '@config/toastConfig';
import { reportError } from '@utils/errors';
import {
  describeLocation,
  DeviceLocation,
  getDevicePosition,
  requestIosLocationPermission,
} from '@services/locationService';

const useLocation = () => {
  const { showLoading, hideLoading } = useLoading();

  /** İzin ister, konumu okur ve adrese çevirir. Başarısızsa kullanıcıya bildirip null döner. */
  const getLocationInfo = async (): Promise<DeviceLocation | null> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Konum İzni',
            message:
              'Konumunuzla işlem yapabilmek için konum izni vermeniz gerekmektedir.',
            buttonNegative: 'Reddet',
            buttonPositive: 'İzin Ver',
          },
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'İzin Gerekli',
            'Konumunuzla işlem yapabilmek için konum izni vermeniz gerekmektedir.',
            [
              {
                text: 'Tamam',
                style: 'default',
              },
            ],
          );
          return null;
        }
      }

      if (Platform.OS === 'ios') {
        // iOS'ta konum okumadan önce izin açıkça istenmelidir.
        if (!(await requestIosLocationPermission())) {
          Alert.alert(
            'İzin Gerekli',
            'Konumunuzla işlem yapabilmek için Ayarlar > Peticim bölümünden konum iznini açmanız gerekmektedir.',
            [
              { text: 'Vazgeç', style: 'cancel' },
              { text: 'Ayarlara Git', onPress: () => Linking.openSettings() },
            ],
          );
          return null;
        }
      }

      showLoading();

      const { latitude, longitude } = await getDevicePosition().catch(error => {
        Alert.alert('Hata', 'Konum alınamadı.');
        throw error;
      });
      return await describeLocation(latitude, longitude);
    } catch (err) {
      reportError(err, 'getLocationInfo');
      showToast({
        type: 'error',
        text1: 'Konum Alınamadı',
        text2:
          'Lütfen konum izinlerinizi ve internet bağlantınızı kontrol edin.',
        duration: 'long',
      });
      return null;
    } finally {
      hideLoading();
    }
  };

  return { getLocationInfo };
};

export default useLocation;
