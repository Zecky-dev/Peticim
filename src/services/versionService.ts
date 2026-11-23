import { rc } from './firebase';

const LATEST_VERSION_KEY = 'latest_app_version';
const MINIMUM_VERSION_KEY = 'minimum_app_version';

export type RemoteVersions = {
  latestVersion: string | null;
  minimumVersion: string | null;
};

/** Remote Config'ten en güncel ve en düşük desteklenen sürümü okur. */
export const fetchRemoteVersions = async (): Promise<RemoteVersions> => {
  // Geliştirmede anında; üretimde 15 dk önbellek. Her açılışta fetch(0) Firebase'in saatlik fetch
  // sınırına takılıp sürüm kontrolünü sessizce devre dışı bırakır.
  await rc.fetch(__DEV__ ? 0 : 15 * 60);
  await rc.activate();
  return {
    latestVersion: rc.getString(LATEST_VERSION_KEY) || null,
    minimumVersion: rc.getString(MINIMUM_VERSION_KEY) || null,
  };
};
