import React from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@components/Icon';
import EdgeFade from './components/EdgeFade';
import colors from '@utils/colors';
import {
  emitTabReselect,
  getTabBarScrollHidden,
  subscribeTabBarScrollHidden,
} from '@utils/tabBarEvents';
import styles from './AppTabBar.style';

type TabConfig = {
  label: string;
  icon: string;
  activeIcon: string;
};

// Sekme adı -> görünüm. 'AddAdoption' ortadaki yükselen düğmedir.
const TABS: Record<string, TabConfig> = {
  AdoptionStacks: { label: 'İlanlar', icon: 'paw-outline', activeIcon: 'paw' },
  MapStack: {
    label: 'Harita',
    icon: 'navigation-variant-outline',
    activeIcon: 'navigation-variant',
  },
  AddAdoption: { label: 'İlan Ver', icon: 'plus', activeIcon: 'plus' },
  FavoritesStack: {
    label: 'Favoriler',
    icon: 'heart-outline',
    activeIcon: 'heart',
  },
  ProfileStack: {
    label: 'Profil',
    icon: 'account-outline',
    activeIcon: 'account',
  },
};

type TabItemProps = {
  config: TabConfig;
  focused: boolean;
  onPress: () => void;
};

/** Sekme: seçilince ikon yaylanarak büyür, yukarı zıplar ve arkasında yumuşak bir hap belirir. */
const TabItem = ({ config, focused, onPress }: TabItemProps) => {
  const anim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;
  const bounce = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      friction: 6,
      tension: 140,
      useNativeDriver: true,
    }).start();
    if (focused) {
      bounce.setValue(0.7);
      Animated.spring(bounce, {
        toValue: 1,
        friction: 3,
        tension: 160,
        useNativeDriver: true,
      }).start();
    }
  }, [focused, anim, bounce]);

  const iconScale = Animated.multiply(
    bounce,
    anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }),
  );

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.item}>
      <View style={styles.iconWrap}>
        <Animated.View
          style={{
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -1],
                }),
              },
              { scale: iconScale },
            ],
          }}
        >
          <Icon
            name={focused ? config.activeIcon : config.icon}
            size={23}
            color={focused ? colors.primaryStrong : colors.iconMuted}
          />
        </Animated.View>
      </View>
      <Text style={[styles.label, focused && styles.labelActive]}>
        {config.label}
      </Text>
    </TouchableOpacity>
  );
};

/** Ortadaki yükselen düğme: basılınca küçülür, bırakınca yaylanıp döner. */
const CenterItem = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => {
  const scale = React.useRef(new Animated.Value(1)).current;
  const spin = React.useRef(new Animated.Value(0)).current;
  const press = (to: number) =>
    Animated.spring(scale, {
      toValue: to,
      friction: 4,
      tension: 180,
      useNativeDriver: true,
    }).start();
  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={() => press(0.9)}
      onPressOut={() => press(1)}
      onPress={() => {
        spin.setValue(0);
        Animated.timing(spin, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }).start();
        onPress();
      }}
      style={styles.centerItem}
    >
      <Animated.View
        style={[
          styles.centerButton,
          {
            transform: [
              { scale },
              {
                rotate: spin.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '180deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Icon name="plus" size={28} color={colors.white} />
      </Animated.View>
      <Text style={styles.centerLabel}>{label}</Text>
    </TouchableOpacity>
  );
};

/** Beyaz, yuvarlak köşeli alt menü; ortada yükselen "İlan Ver" düğmesi. */
const AppTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = React.useState(false);
  // Liste kaydırılırken menü gizlenir, kaydırma durunca geri gelir.
  const [scrollHidden, setScrollHidden] = React.useState(getTabBarScrollHidden());
  React.useEffect(() => subscribeTabBarScrollHidden(setScrollHidden), []);

  React.useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const focusedOptions = descriptors[state.routes[state.index].key].options;
  const tabBarStyle = StyleSheet.flatten(focusedOptions.tabBarStyle) as
    | ViewStyle
    | undefined;
  const hidden = tabBarStyle?.display === 'none';
  const shouldHide = hidden || keyboardVisible || scrollHidden;

  // Gizlenirken aşağı kayar, görünürken yukarı çıkar (ani belirme/kaybolma olmaz).
  const slide = React.useRef(new Animated.Value(shouldHide ? 1 : 0)).current;
  React.useEffect(() => {
    Animated.timing(slide, {
      toValue: shouldHide ? 1 : 0,
      duration: shouldHide ? 140 : 240,
      easing: shouldHide ? Easing.in(Easing.cubic) : Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [shouldHide, slide]);

  const bottomGap = Math.max(insets.bottom, 12);
  const onMap = state.routes[state.index].name === 'MapStack';

  return (
    <Animated.View
      pointerEvents={shouldHide ? 'none' : 'box-none'}
      style={[
        styles.wrapper,
        {
          transform: [
            {
              translateY: slide.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 240],
              }),
            },
          ],
        },
      ]}
    >
      {/* Liste elemanları menünün arkasında silinsin diye alt kenarda yumuşak bir örtü (harita hariç). */}
      {!onMap && <EdgeFade position="bottom" height={bottomGap + 120} />}
      <View
        pointerEvents="auto"
        style={[styles.container, { bottom: bottomGap }]}
      >
        {state.routes.map((route, index) => {
          const config = TABS[route.name];
          if (!config) return null;
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            } else if (focused) {
              // Açık sekmeye tekrar dokunma: ekran listeyi başa alıp yenileyebilir.
              emitTabReselect(route.name);
            }
          };

          if (route.name === 'AddAdoption') {
            return (
              <CenterItem
                key={route.key}
                label={config.label}
                onPress={onPress}
              />
            );
          }

          return (
            <TabItem
              key={route.key}
              config={config}
              focused={focused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </Animated.View>
  );
};

export default AppTabBar;
