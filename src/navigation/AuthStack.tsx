import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList } from 'types/navigation';
import {
  AuthMethodChoice,
  ForgotPassword,
  Login,
  Register,
} from '@screens';

const Stack = createNativeStackNavigator<AuthStackParamList>();

/** Oturum açılmamış kullanıcının ekranları. */
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, fullScreenGestureEnabled: true }}>
    <Stack.Screen name="AuthMethodChoice" component={AuthMethodChoice} />
    <Stack.Screen name="Login" component={Login} />
    <Stack.Screen name="Register" component={Register} />
    <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
  </Stack.Navigator>
);

export default AuthStack;
