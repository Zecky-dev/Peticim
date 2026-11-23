module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      // Katman sınırı: ekranlar, bileşenler, hook'lar ve gezinme veri kaynaklarına doğrudan
      // dokunmaz; tüm API/Firebase/cihaz konumu işleri `src/services` üzerinden yapılır.
      files: [
        'src/screens/**/*.{ts,tsx}',
        'src/components/**/*.{ts,tsx}',
        'src/hooks/**/*.{ts,tsx}',
        'src/navigation/**/*.{ts,tsx}',
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@api/*', '@api'],
                message: 'API çağrıları src/services üzerinden yapılmalı.',
              },
              {
                group: [
                  '@react-native-firebase/*',
                  '@services/firebase',
                  'react-native-geolocation-service',
                ],
                message: 'Firebase ve konum SDK’ları yalnızca src/services içinde kullanılır.',
              },
            ],
          },
        ],
      },
    },
  ],
};
