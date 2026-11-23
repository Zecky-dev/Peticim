import Toast, {
  ToastConfig,
  ToastConfigParams,
  ToastProps,
  ToastShowParams,
} from 'react-native-toast-message';
import ToastCard from './ToastCard';
import { ToastCardType } from './ToastCard';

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

// Son gösterilen toast: bir Modal'ın içindeki toast, modal kapanınca onunla birlikte yok olur;
// ModalToast sökülürken kalan süresi olan toast'ı kök toast'ta yeniden gösterir.
let lastToast: { params: ToastShowParams; at: number; duration: number } | null =
  null;
export const getActiveToast = () => lastToast;

export const showToast = (
  params: Omit<ToastShowParams, 'topOffset' | 'visibilityTime'> & {
    duration?: ToastDuration;
  },
) => {
  const { duration = 'medium', ...rest } = params;
  const visibilityTime = DURATION_MAP[duration];

  lastToast = { params: rest, at: Date.now(), duration: visibilityTime };
  Toast.show({ visibilityTime, ...rest });
};
