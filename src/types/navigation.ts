import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ListingItem } from './listing';
import type { User } from './user';

/** Oturum açılmamış kullanıcının ekranları. */
export type AuthStackParamList = {
  AuthMethodChoice: undefined;
  Login: { prefilledEmail?: string } | undefined;
  Register: undefined;
  ForgotPassword: { prefilledEmail?: string } | undefined;
};

/** Alt sekmeler. Sekme içi yığınlar yalnızca kendi liste ekranını taşır. */
export type TabParamList = {
  AdoptionStacks:
    | NavigatorScreenParams<{
        Adoptions: { shouldRefresh?: boolean } | undefined;
      }>
    | undefined;
  MapStack: NavigatorScreenParams<{ NearAdoptions: undefined }> | undefined;
  AddAdoption: undefined;
  FavoritesStack: NavigatorScreenParams<{ Favorites: undefined }> | undefined;
  ProfileStack: NavigatorScreenParams<{ Profile: undefined }> | undefined;
};

/** Giriş yapmış kullanıcının kök yığını: sekmeler + üstlerine açılan detay/alt sayfalar. */
export type AppStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  AdoptionDetails: { data: ListingItem; shouldRefresh?: boolean };
  AdoptionOwnerProfile: { ownerData: User | null };
  Notifications: undefined;
  AccountDetails: undefined;
  Feedback: undefined;
  MyAdoptionListings: undefined;
};

export type AppNavigation = NativeStackNavigationProp<AppStackParamList>;
export type AuthNavigation = NativeStackNavigationProp<AuthStackParamList>;
