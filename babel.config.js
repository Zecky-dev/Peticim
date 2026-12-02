module.exports = (api) => {
  // APP_ENV değişince babel önbelleği geçersiz olsun (aksi halde .env değerleri eski ortamdan kalır).
  api.cache.using(() => process.env.APP_ENV || 'dev');
  return {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@screens': './src/screens',
          '@screens/*': './src/screens/*',
          '@assets': './src/assets',
          '@assets/*': './src/assets/*',
          '@utils': './src/utils',
          '@utils/*': './src/utils/*',
          '@components': './src/components',
          '@components/*': './src/components/*',
          '@types': './src/types',
          '@types/*': './src/types/*',
          '@services': './src/services',
          '@services/*': './src/services/*',
          '@navigation': './src/navigation',
          '@navigation/*': './src/navigation/*',
          '@config': './src/config',
          '@config/*': './src/config/*',
          '@context': './src/context',
          '@context/*': './src/context/*',
          '@api': './src/api',
          '@api/*': './src/api/*',
          '@hooks': './src/hooks',
          '@hooks/*': './src/hooks/*',
          '@constants': './src/constants',
          '@constants/*': './src/constants/*',
        },
      },
    ],
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: `./src/.env.${process.env.APP_ENV || 'dev'}`,
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
};
