import type { IconProps } from '@components/Icon/Icon';

export interface OnBoardingSlide {
  id: number;
  title: string;
  subTitle: string;
  buttonText: string;
  icon: Required<IconProps>;
}
