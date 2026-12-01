import type { OnBoardingSlide } from './types';

// Adım numaraları (`id`) izin akışını belirler: 2 = konum, 3 = bildirim, son adım = bitiş.
// Metinler hem sahiplendirme hem kayıp ilanlarını kapsar.
export const ONBOARDING_SLIDES: OnBoardingSlide[] = [
  {
    id: 1,
    hero: 'welcome',
    title: "Peticim'e Hoş Geldin",
    subTitle:
      'Sahiplendirme ve kayıp ilanlarını tek yerde paylaş; yeni bir yuva bul ya da kayıp dostuna kavuş.',
    buttonText: 'Devam',
  },
  {
    id: 2,
    hero: 'location',
    title: 'Yakındaki İlanları Keşfet',
    subTitle:
      'Konum izni ver, sana en yakın sahiplendirme ve kayıp ilanlarını hemen gör.',
    buttonText: 'Konum İzni Ver',
    secondaryText: 'Şimdi değil',
  },
  {
    id: 3,
    hero: 'notifications',
    title: 'Anında Haberdar Ol',
    subTitle:
      'Bildirimlere izin ver; yeni ilanlardan, kayıp ilanlarından ve ilanındaki gelişmelerden hemen haberin olsun.',
    buttonText: 'Bildirim İzni Ver',
    secondaryText: 'Şimdi değil',
  },
  {
    id: 4,
    hero: 'ready',
    title: 'Hazırsın!',
    subTitle:
      'Hesabını oluştur; ilanlara göz at, sahiplendirme ya da kayıp ilanı paylaş.',
    buttonText: 'Başlayalım',
  },
];
