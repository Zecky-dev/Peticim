import React, { useCallback } from 'react';
import { Animated, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  KeyboardAvoidingScreen,
  KeyboardAwareScrollView,
  OptionSheet,
  ScreenHeader,
} from '@components';
import type { TabParamList } from 'types/navigation';
import ListingPreview from './components/ListingPreview';
import StepFooter from './components/StepFooter';
import StepHeader from './components/StepHeader';
import {
  AnimalProfileStep,
  AnimalStep,
  ContactStep,
  DetailsStep,
  ListingTypeStep,
  LocationStep,
  PhotosStep,
} from './components/steps';
import { initialValues, STEP } from './constants';
import { useAddAdoptionForm } from './hooks/useAddAdoptionForm';
import { useAddressPicker } from './hooks/useAddressPicker';
import { usePhotos } from './hooks/usePhotos';
import { useStepper } from './hooks/useStepper';
import type { AdoptionFormValues } from './types';
import { isLostListing } from './utils';
import styles from './AddAdoption.style';

const AddAdoption = () => {
  const navigation =
    useNavigation<BottomTabNavigationProp<TabParamList, 'AddAdoption'>>();
  const form = useAddAdoptionForm();
  const stepper = useStepper(form);
  const photos = usePhotos(form);
  const addressPicker = useAddressPicker(form, stepper.step === STEP.LOCATION);
  const { resetForm } = form;
  const { reset: resetStepper } = stepper;
  const { reset: resetAddress } = addressPicker;

  // Ekrana her dönüldüğünde temiz bir formla başlanır.
  useFocusEffect(
    useCallback(() => {
      resetForm({ values: initialValues, touched: {}, errors: {} });
      resetStepper();
      resetAddress();
    }, [resetForm, resetStepper, resetAddress]),
  );

  // Dokunulduysa (touched) ve hata varsa alanın hatasını gösterir.
  const error = (field: keyof AdoptionFormValues) =>
    form.touched[field] && form.errors[field] ? String(form.errors[field]) : '';
  const stepProps = { form, error };

  const renderStep = () => {
    switch (stepper.step) {
      case STEP.TYPE:
        return <ListingTypeStep {...stepProps} />;
      case STEP.PHOTOS:
        return <PhotosStep {...stepProps} photos={photos} />;
      case STEP.DETAILS:
        return <DetailsStep {...stepProps} />;
      case STEP.ANIMAL:
        return <AnimalStep {...stepProps} />;
      case STEP.PROFILE:
        return <AnimalProfileStep {...stepProps} />;
      case STEP.CONTACT:
        return <ContactStep {...stepProps} />;
      case STEP.LOCATION:
        return <LocationStep {...stepProps} picker={addressPicker} />;
      default:
        return (
          <ListingPreview
            values={form.values}
            onEdit={stepper.goTo}
          />
        );
    }
  };

  const { slide } = stepper;
  const title =
    stepper.step === STEP.PROFILE && isLostListing(form.values)
      ? 'Cinsiyet'
      : undefined;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="İlan Oluştur"
        onBackPress={() =>
          stepper.step > 1
            ? stepper.previous()
            : navigation.navigate('AdoptionStacks')
        }
      />
      <OptionSheet
        visible={photos.sourceSheetVisible}
        onClose={photos.closeSourceSheet}
        title="Fotoğraf Ekle"
        icon="image-plus"
        options={[
          {
            key: 'camera',
            icon: 'camera-outline',
            label: 'Kamera ile Çek',
            sub: 'Şimdi yeni bir fotoğraf çekin',
            onPress: () => photos.pick('camera'),
          },
          {
            key: 'gallery',
            icon: 'image-multiple-outline',
            label: 'Galeriden Seç',
            sub: 'Cihazınızdaki fotoğraflardan seçin',
            onPress: () => photos.pick('gallery'),
          },
        ]}
      />
      <KeyboardAvoidingScreen>
        <KeyboardAwareScrollView
          ref={stepper.scrollRef}
          style={{ flex: 1 }}
          scrollEnabled={photos.scrollEnabled}
          // Klavye içeriği örtmesin; alt çubuk klavyenin altında kalır, kullanıcı kaydırarak ulaşır.
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <StepHeader step={stepper.step} title={title} />
          <Animated.View
            style={{
              gap: 14,
              opacity: slide.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [0, 1, 0],
              }),
              transform: [
                {
                  translateX: slide.interpolate({
                    inputRange: [-1, 0, 1],
                    outputRange: [-36, 0, 36],
                  }),
                },
              ],
            }}
          >
            {renderStep()}
          </Animated.View>
        </KeyboardAwareScrollView>

        <StepFooter
          step={stepper.step}
          onBack={stepper.previous}
          onNext={stepper.next}
          onSubmit={form.handleSubmit}
        />
      </KeyboardAvoidingScreen>
    </View>
  );
};

export default AddAdoption;
