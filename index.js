/**
 * @format
 */

import { AppRegistry, Text, TextInput } from 'react-native';
import { name as appName } from './app.json';
import { registerBackgroundNotificationHandlers } from '@services/notificationService';
import App from './src/App';

// Cihazın büyük yazı ayarı arayüzü bozmasın: yazı ölçeklemesi en fazla %10 ile sınırlı.
Text.defaultProps = { ...(Text.defaultProps || {}), maxFontSizeMultiplier: 1.1 };
TextInput.defaultProps = { ...(TextInput.defaultProps || {}), maxFontSizeMultiplier: 1.1 };

AppRegistry.registerComponent(appName, () => App);
// React ağacı dışında, uygulama başlarken kaydedilmeli (kapalıyken gelen bildirimler için).
registerBackgroundNotificationHandlers();
