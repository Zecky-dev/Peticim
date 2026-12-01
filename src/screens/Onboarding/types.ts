export type OnboardingHero = 'welcome' | 'location' | 'notifications' | 'ready';

export interface OnBoardingSlide {
  id: number;
  hero: OnboardingHero;
  title: string;
  subTitle: string;
  /** Ana düğmenin metni (izin isteyen adımlarda eylemi söyler). */
  buttonText: string;
  /** İzin adımlarında "Şimdi değil" gibi ikincil seçenek; verilmezse gösterilmez. */
  secondaryText?: string;
}
