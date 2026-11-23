const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withSentryConfig } = require('@sentry/react-native/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  server: {
    // iOS uygulaması paketi bazen `platform` parametresi olmadan (`/index.bundle`) istiyor; Metro bu durumda
    // `Platform.OS` değerini null'a çevirip "Property value expected type of string but got null"
    // ile derlemeyi düşürüyor. Parametre yoksa iOS varsayılır (Android her zaman `platform` gönderir).
    rewriteRequestUrl: url => {
      const [path, query = ''] = url.split('?');
      if (!path.endsWith('.bundle') || /(^|&)platform=/.test(query)) {
        return url;
      }
      return `${path}?${query ? `${query}&` : ''}platform=ios`;
    },
  },
};

module.exports = withSentryConfig(
  mergeConfig(getDefaultConfig(__dirname), config),
);
