import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { TabParamList } from 'types/navigation';
import {
  AddAdoption,
  Adoptions,
  Favorites,
  NearAdoptions,
  Profile,
} from '@screens';
import AppTabBar from './components/AppTabBar';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator();

// Sekme içindeki yığınlar yalnızca kendi liste ekranını taşır. Detay ve alt sayfalar kök yığındadır:
// böylece açılınca alt menü doğal olarak altta kalır, geri dönünce anında yerinde olur.
const singleScreenStack = (name: string, component: React.ComponentType) => () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={name} component={component} />
  </Stack.Navigator>
);

const AdoptionStacks = singleScreenStack('Adoptions', Adoptions);
const MapStack = singleScreenStack('NearAdoptions', NearAdoptions);
const FavoritesStack = singleScreenStack('Favorites', Favorites);
const ProfileStack = singleScreenStack('Profile', Profile);

const AppTabs = () => (
  <Tab.Navigator
    tabBar={props => <AppTabBar {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen
      name="AdoptionStacks"
      component={AdoptionStacks}
      options={{ title: 'İlanlar', popToTopOnBlur: true }}
    />
    <Tab.Screen
      name="MapStack"
      component={MapStack}
      options={{ title: 'Harita', popToTopOnBlur: true }}
    />
    <Tab.Screen
      name="AddAdoption"
      component={AddAdoption}
      options={{ title: 'İlan Ver', tabBarStyle: { display: 'none' } }}
    />
    <Tab.Screen
      name="FavoritesStack"
      component={FavoritesStack}
      options={{ title: 'Favoriler', popToTopOnBlur: true }}
    />
    <Tab.Screen
      name="ProfileStack"
      component={ProfileStack}
      options={{ title: 'Profil' }}
      listeners={({ navigation }) => ({
        tabPress: event => {
          event.preventDefault();
          navigation.navigate('ProfileStack', { screen: 'Profile' });
        },
      })}
    />
  </Tab.Navigator>
);

export default AppTabs;
