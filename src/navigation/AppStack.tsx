import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AccountDetails,
  AdoptionDetails,
  AdoptionOwnerProfile,
  MyAdoptionListings,
  Notifications,
} from '@screens';
import AppTabs from './AppTabs';

const Stack = createNativeStackNavigator();

/** Giriş yapmış kullanıcının kök yığını: sekmeler + üstlerine açılan detay/alt sayfalar. */
const AppStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={AppTabs} />
    <Stack.Screen name="AdoptionDetails" component={AdoptionDetails} />
    <Stack.Screen name="AdoptionOwnerProfile" component={AdoptionOwnerProfile} />
    <Stack.Screen name="Notifications" component={Notifications} />
    <Stack.Screen name="AccountDetails" component={AccountDetails} />
    <Stack.Screen name="MyAdoptionListings" component={MyAdoptionListings} />
  </Stack.Navigator>
);

export default AppStack;
