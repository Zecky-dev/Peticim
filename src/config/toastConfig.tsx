import Toast, {
  ToastConfig,
  ToastConfigParams,
  ToastProps,
  ToastShowParams,
} from 'react-native-toast-message';
import { ToastCard } from '@components';
import { ToastCardType } from '@components/ToastCard';

type ToastDuration = 'short' | 'medium' | 'long';
const DURATION_MAP: Record<ToastDuration, number> = {
  short: 1500,
  medium: 2000,
  long: 3000,
};

const renderCard =
  (type: ToastCardType) =>
  ({ text1, text2, hide }: ToastConfigParams<ToastProps>) =>
    <ToastCard type={type} title={text1} message={text2} onPress={hide} />;

export const toastConfig: ToastConfig = {
  success: renderCard('success'),
  error: renderCard('error'),
  warning: renderCard('warning'),
  info: renderCard('info'),
};

export const showToast = (
  params: Omit<ToastShowParams, 'topOffset' | 'visibilityTime'> & {
    duration?: ToastDuration;
  },
) => {
  const { duration = 'medium', ...rest } = params;

  Toast.show({
    visibilityTime: DURATION_MAP[duration],
    ...rest,
  });
};
