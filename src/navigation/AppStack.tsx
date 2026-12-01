import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AccountDetails,
  AdoptionDetails,
  AdoptionOwnerProfile,
  Feedback,
  MyAdoptionListings,
  Notifications,
} from '@screens';
import AppTabs from './AppTabs';

const Stack = createNativeStackNavigator();

/** Giriş yapmış kullanıcının kök yığını: sekmeler + üstlerine açılan detay/alt sayfalar. */
const AppStack = () => (
  // iOS: geri hareketi yalnızca ekran kenarından değil, ekranın her yerinden kaydırarak çalışır.
  <Stack.Navigator screenOptions={{ headerShown: false, fullScreenGestureEnabled: true }}>
    <Stack.Screen name="Tabs" component={AppTabs} />
    {/* Üstteki fotoğraf galerisi yatay kaydırıldığı için burada yalnızca kenardan geri gidilir. */}
    <Stack.Screen
      name="AdoptionDetails"
      component={AdoptionDetails}
      options={{ fullScreenGestureEnabled: false }}
    />
    <Stack.Screen name="AdoptionOwnerProfile" component={AdoptionOwnerProfile} />
    <Stack.Screen name="Notifications" component={Notifications} />
    <Stack.Screen name="AccountDetails" component={AccountDetails} />
    <Stack.Screen name="Feedback" component={Feedback} />
    <Stack.Screen name="MyAdoptionListings" component={MyAdoptionListings} />
  </Stack.Navigator>
);

export default AppStack;
