import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';
import { getMessaging } from '@react-native-firebase/messaging';
import { getRemoteConfig } from '@react-native-firebase/remote-config';
import { getApp } from '@react-native-firebase/app';

const auth = getAuth();
const db = getFirestore();
const app = getApp();
const cm = getMessaging();
const rc = getRemoteConfig();

// Set Remote Config defaults
rc.setDefaults({
  latest_app_version: '1.0.0',
  minimum_required_app_version: '1.0.0',
});

export { app, auth, db, cm, rc };
